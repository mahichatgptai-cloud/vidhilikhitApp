package com.vidhilikhit

import android.app.DownloadManager
import android.content.ClipData
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.media.MediaScannerConnection
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.CancellationSignal
import android.os.Environment
import android.os.Handler
import android.os.Looper
import android.os.ParcelFileDescriptor
import android.print.PageRange
import android.print.PdfPrint
import android.print.PrintAttributes
import android.print.PrintDocumentAdapter
import android.print.PrintDocumentInfo
import android.print.PrintManager
import android.provider.MediaStore
import android.view.View
import android.view.ViewGroup
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import androidx.core.content.FileProvider
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream
import java.util.concurrent.atomic.AtomicBoolean

class KundaliPdfModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "KundaliPdfModule"

    private val mainHandler = Handler(Looper.getMainLooper())

    companion object {
        private const val RENDER_TIMEOUT_MS = 30_000L
        private const val POST_LOAD_SETTLE_MS = 220L
        private const val A4_VIEWPORT_WIDTH_PX = 794
        private const val A4_VIEWPORT_HEIGHT_PX = 1123
    }

    private fun sanitizeFileName(rawName: String?): String {
        val clean = (rawName ?: "vidhilikhit_kundaliReport")
            .trim()
            .replace("\\s+".toRegex(), "_")
            .replace("[^a-zA-Z0-9_-]".toRegex(), "")
        val base = if (clean.endsWith(".pdf", ignoreCase = true)) {
            clean.substring(0, clean.length - 4)
        } else {
            clean
        }
        val trimmed = base.trim('_')
        return if (trimmed.isBlank() || trimmed.equals("kundaliReport", ignoreCase = true)) {
            "vidhilikhit_kundaliReport"
        } else {
            trimmed
        }
    }

    private fun getReportsCacheDir(): File {
        val dir = File(reactContext.cacheDir, "reports")
        if (!dir.exists()) {
            dir.mkdirs()
        }
        return dir
    }

    /**
     * Download PDF directly to device's Downloads directory and open it.
     */
    @ReactMethod
    fun downloadPdf(html: String, rawFileName: String, promise: Promise) {
        val safeName = sanitizeFileName(rawFileName)
        val fullFileName = "$safeName.pdf"

        loadHtmlIntoPdf(html, safeName) { generatedFile, error ->
            if (error != null || generatedFile == null || !generatedFile.exists() || generatedFile.length() == 0L) {
                promise.reject("E_PDF_GEN", error ?: "Failed to generate PDF")
                return@loadHtmlIntoPdf
            }

            try {
                val savedResult = savePdfToPublicDownloads(generatedFile, fullFileName)
                openPdfTarget(savedResult.openUri, generatedFile)

                val map = Arguments.createMap().apply {
                    putBoolean("success", true)
                    putString("filePath", savedResult.displayPath)
                    putString("fileName", fullFileName)
                }
                promise.resolve(map)
            } catch (e: Exception) {
                promise.reject("E_SAVE_DOWNLOAD", e.message ?: "Failed to save PDF", e)
            }
        }
    }

    /**
     * Share PDF file via Android native ACTION_SEND Intent.
     */
    @ReactMethod
    fun sharePdf(html: String, rawFileName: String, promise: Promise) {
        val safeName = sanitizeFileName(rawFileName)
        val fullFileName = "$safeName.pdf"

        loadHtmlIntoPdf(html, safeName) { generatedFile, error ->
            if (error != null || generatedFile == null || !generatedFile.exists() || generatedFile.length() == 0L) {
                promise.reject("E_PDF_SHARE", error ?: "Failed to generate PDF for sharing")
                return@loadHtmlIntoPdf
            }

            try {
                val contentUri: Uri = FileProvider.getUriForFile(
                    reactContext,
                    "${reactContext.packageName}.provider",
                    generatedFile
                )

                val shareIntent = Intent(Intent.ACTION_SEND).apply {
                    type = "application/pdf"
                    putExtra(Intent.EXTRA_STREAM, contentUri)
                    putExtra(Intent.EXTRA_SUBJECT, fullFileName)
                    putExtra(Intent.EXTRA_TEXT, "Vidhilikhit Vedic Kundali Report ($fullFileName)")
                    clipData = ClipData.newRawUri(fullFileName, contentUri)
                    addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                }

                val chooser = Intent.createChooser(shareIntent, "Share Kundali Report PDF").apply {
                    addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                }

                val currentActivity = reactContext.currentActivity
                if (currentActivity != null) {
                    currentActivity.startActivity(chooser)
                } else {
                    chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    reactContext.startActivity(chooser)
                }

                val map = Arguments.createMap().apply {
                    putBoolean("success", true)
                    putBoolean("shared", true)
                    putString("fileName", fullFileName)
                }
                promise.resolve(map)
            } catch (e: Exception) {
                promise.reject("E_SHARE_INTENT", e.message ?: "Unable to open share sheet", e)
            }
        }
    }

    /**
     * Print PDF using Android system PrintManager dialog ("Save as PDF").
     */
    @ReactMethod
    fun printPdf(html: String, rawJobName: String, promise: Promise) {
        val safeName = sanitizeFileName(rawJobName)

        mainHandler.post {
            val currentActivity = reactContext.currentActivity
            if (currentActivity == null) {
                promise.reject("E_NO_ACTIVITY", "Current Activity is not available")
                return@post
            }

            val printManager = currentActivity.getSystemService(Context.PRINT_SERVICE) as? PrintManager
            if (printManager == null) {
                promise.reject("E_NO_PRINT_SERVICE", "PrintManager service is unavailable")
                return@post
            }

            val settled = AtomicBoolean(false)
            val holder = createAttachedOffscreenWebView(currentActivity)
            val tempHtmlFile = writeHtmlCacheFile(html, "${safeName}_print.html")

            fun cleanupWebView() {
                detachAndDestroyWebView(holder)
                tempHtmlFile?.delete()
            }

            val timeoutRunnable = Runnable {
                if (settled.compareAndSet(false, true)) {
                    cleanupWebView()
                    promise.reject("E_PRINT_TIMEOUT", "Timed out preparing print preview")
                }
            }
            mainHandler.postDelayed(timeoutRunnable, RENDER_TIMEOUT_MS)

            holder.webView.webViewClient = object : WebViewClient() {
                override fun onPageFinished(view: WebView?, url: String?) {
                    if (!settled.compareAndSet(false, true)) return
                    mainHandler.removeCallbacks(timeoutRunnable)

                    scheduleAfterVisualPaint(holder.webView) {
                        try {
                            val baseAdapter = holder.webView.createPrintDocumentAdapter(safeName)
                            val lifecycleAdapter = object : PrintDocumentAdapter() {
                                override fun onStart() = baseAdapter.onStart()
                                override fun onLayout(
                                    oldAttributes: PrintAttributes?,
                                    newAttributes: PrintAttributes?,
                                    cancellationSignal: CancellationSignal?,
                                    callback: LayoutResultCallback?,
                                    extras: Bundle?
                                ) = baseAdapter.onLayout(oldAttributes, newAttributes, cancellationSignal, callback, extras)

                                override fun onWrite(
                                    pages: Array<out PageRange>?,
                                    destination: ParcelFileDescriptor?,
                                    cancellationSignal: CancellationSignal?,
                                    callback: WriteResultCallback?
                                ) = baseAdapter.onWrite(pages, destination, cancellationSignal, callback)

                                override fun onFinish() {
                                    try {
                                        baseAdapter.onFinish()
                                    } finally {
                                        mainHandler.post { cleanupWebView() }
                                    }
                                }
                            }
                            printManager.print(safeName, lifecycleAdapter, PrintAttributes.Builder().build())
                            promise.resolve(true)
                        } catch (e: Exception) {
                            cleanupWebView()
                            promise.reject("E_PRINT_ERROR", e.message ?: "Print failed", e)
                        }
                    }
                }

                override fun onReceivedError(
                    view: WebView?,
                    request: WebResourceRequest?,
                    error: WebResourceError?
                ) {
                    if (request?.isForMainFrame == true && settled.compareAndSet(false, true)) {
                        mainHandler.removeCallbacks(timeoutRunnable)
                        cleanupWebView()
                        val msg = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                            error?.description?.toString()
                        } else {
                            null
                        }
                        promise.reject("E_PRINT_WEBVIEW", msg ?: "Failed loading report HTML")
                    }
                }
            }

            loadHtmlIntoWebView(holder.webView, html, tempHtmlFile)
        }
    }

    private data class OffscreenWebViewHolder(
        val webView: WebView,
        val container: ViewGroup?,
        val parentDecor: ViewGroup?
    )

    private fun createAttachedOffscreenWebView(context: Context): OffscreenWebViewHolder {
        val webView = WebView(context).apply {
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.allowFileAccess = true
            settings.allowContentAccess = true
            settings.loadWithOverviewMode = true
            settings.useWideViewPort = true
            isClickable = false
            isFocusable = false
        }

        val widthSpec = View.MeasureSpec.makeMeasureSpec(A4_VIEWPORT_WIDTH_PX, View.MeasureSpec.EXACTLY)
        val heightSpec = View.MeasureSpec.makeMeasureSpec(A4_VIEWPORT_HEIGHT_PX, View.MeasureSpec.EXACTLY)

        val decorView = reactContext.currentActivity?.window?.decorView as? ViewGroup
        return if (decorView != null) {
            val container = FrameLayout(context).apply {
                alpha = 0f
                visibility = View.INVISIBLE
                isClickable = false
                isFocusable = false
                addView(webView, FrameLayout.LayoutParams(A4_VIEWPORT_WIDTH_PX, A4_VIEWPORT_HEIGHT_PX))
            }
            decorView.addView(container, ViewGroup.LayoutParams(A4_VIEWPORT_WIDTH_PX, A4_VIEWPORT_HEIGHT_PX))
            container.measure(widthSpec, heightSpec)
            container.layout(0, 0, A4_VIEWPORT_WIDTH_PX, A4_VIEWPORT_HEIGHT_PX)
            webView.measure(widthSpec, heightSpec)
            webView.layout(0, 0, A4_VIEWPORT_WIDTH_PX, A4_VIEWPORT_HEIGHT_PX)
            OffscreenWebViewHolder(webView, container, decorView)
        } else {
            webView.measure(widthSpec, heightSpec)
            webView.layout(0, 0, A4_VIEWPORT_WIDTH_PX, A4_VIEWPORT_HEIGHT_PX)
            OffscreenWebViewHolder(webView, null, null)
        }
    }

    private fun detachAndDestroyWebView(holder: OffscreenWebViewHolder) {
        try {
            holder.container?.let { container ->
                holder.parentDecor?.removeView(container)
            }
        } catch (_: Exception) {}
        try {
            holder.webView.stopLoading()
            holder.webView.destroy()
        } catch (_: Exception) {}
    }

    private fun writeHtmlCacheFile(html: String, fileName: String): File? {
        return try {
            val htmlFile = File(getReportsCacheDir(), fileName)
            htmlFile.writeText(html, Charsets.UTF_8)
            htmlFile
        } catch (_: Exception) {
            null
        }
    }

    private fun loadHtmlIntoWebView(webView: WebView, html: String, tempHtmlFile: File?) {
        if (tempHtmlFile != null && tempHtmlFile.exists()) {
            webView.loadUrl(Uri.fromFile(tempHtmlFile).toString())
        } else {
            webView.loadDataWithBaseURL("https://www.vidhilikhit.net", html, "text/html", "UTF-8", null)
        }
    }

    private fun scheduleAfterVisualPaint(webView: WebView, action: () -> Unit) {
        val trigger = {
            mainHandler.postDelayed({ action() }, POST_LOAD_SETTLE_MS)
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            try {
                webView.postVisualStateCallback(1L, object : WebView.VisualStateCallback() {
                    override fun onComplete(requestId: Long) {
                        trigger()
                    }
                })
                return
            } catch (_: Exception) {}
        }
        trigger()
    }

    /**
     * Loads HTML into an offscreen attached WebView and renders it into a PDF file in cache.
     */
    private fun loadHtmlIntoPdf(
        html: String,
        safeName: String,
        callback: (File?, String?) -> Unit
    ) {
        mainHandler.post {
            val hostContext: Context = reactContext.currentActivity ?: reactContext
            val holder = createAttachedOffscreenWebView(hostContext)
            val tempHtmlFile = writeHtmlCacheFile(html, "${safeName}_render.html")
            val startedRender = AtomicBoolean(false)
            val completed = AtomicBoolean(false)

            fun finish(file: File?, error: String?) {
                if (!completed.compareAndSet(false, true)) return
                detachAndDestroyWebView(holder)
                tempHtmlFile?.delete()
                callback(file, error)
            }

            val timeoutRunnable = Runnable {
                finish(null, "Timed out generating PDF report")
            }
            mainHandler.postDelayed(timeoutRunnable, RENDER_TIMEOUT_MS)

            try {
                holder.webView.webViewClient = object : WebViewClient() {
                    override fun onPageFinished(view: WebView?, url: String?) {
                        if (!startedRender.compareAndSet(false, true)) return
                        scheduleAfterVisualPaint(holder.webView) {
                            if (completed.get()) return@scheduleAfterVisualPaint
                            renderHtmlToPdfFile(holder.webView, safeName) { generatedFile, error ->
                                mainHandler.removeCallbacks(timeoutRunnable)
                                finish(generatedFile, error)
                            }
                        }
                    }

                    override fun onReceivedError(
                        view: WebView?,
                        request: WebResourceRequest?,
                        error: WebResourceError?
                    ) {
                        if (request?.isForMainFrame == true) {
                            mainHandler.removeCallbacks(timeoutRunnable)
                            val msg = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                                error?.description?.toString()
                            } else {
                                null
                            }
                            finish(null, msg ?: "Failed loading report HTML")
                        }
                    }
                }

                loadHtmlIntoWebView(holder.webView, html, tempHtmlFile)
            } catch (e: Exception) {
                mainHandler.removeCallbacks(timeoutRunnable)
                finish(null, e.message ?: "Failed to initialize PDF renderer")
            }
        }
    }

    private fun renderHtmlToPdfFile(
        webView: WebView,
        fileName: String,
        callback: (File?, String?) -> Unit
    ) {
        try {
            val adapter = webView.createPrintDocumentAdapter(fileName)
            val printAttributes = PrintAttributes.Builder()
                .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                .setResolution(PrintAttributes.Resolution("pdf", "pdf", 300, 300))
                .setMinMargins(PrintAttributes.Margins.NO_MARGINS)
                .build()

            val pdfFile = File(getReportsCacheDir(), "$fileName.pdf")

            PdfPrint.print(adapter, printAttributes, pdfFile, object : PdfPrint.Callback {
                override fun onSuccess(file: File) {
                    callback(file, null)
                }

                override fun onError(message: String) {
                    callback(null, message)
                }
            })
        } catch (e: Exception) {
            callback(null, e.message ?: "PDF render failed")
        }
    }

    private data class SavedPdfResult(
        val displayPath: String,
        val openUri: Uri?
    )

    /**
     * Copies generated PDF into user-accessible Downloads directory and notifies Android system.
     */
    private fun savePdfToPublicDownloads(sourceFile: File, fullFileName: String): SavedPdfResult {
        val context = reactContext

        // Android 10+ (API 29+) MediaStore scoped storage
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            val resolver = context.contentResolver
            val values = ContentValues().apply {
                put(MediaStore.MediaColumns.DISPLAY_NAME, fullFileName)
                put(MediaStore.MediaColumns.MIME_TYPE, "application/pdf")
                put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS)
                put(MediaStore.MediaColumns.IS_PENDING, 1)
            }

            val uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)
            if (uri != null) {
                try {
                    val outStream = resolver.openOutputStream(uri)
                        ?: throw IllegalStateException("Unable to open Downloads output stream")
                    outStream.use { out ->
                        FileInputStream(sourceFile).use { inp -> inp.copyTo(out) }
                    }
                    values.clear()
                    values.put(MediaStore.MediaColumns.IS_PENDING, 0)
                    resolver.update(uri, values, null, null)
                    return SavedPdfResult("${Environment.DIRECTORY_DOWNLOADS}/$fullFileName", uri)
                } catch (e: Exception) {
                    try {
                        resolver.delete(uri, null, null)
                    } catch (_: Exception) {}
                }
            }

            // Fallback on API 29+ to app-specific external Downloads (never throws EACCES)
            val extDownloads = context.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS)
                ?: getReportsCacheDir()
            if (!extDownloads.exists()) extDownloads.mkdirs()
            val target = File(extDownloads, fullFileName)
            FileInputStream(sourceFile).use { inp ->
                FileOutputStream(target).use { out -> inp.copyTo(out) }
            }
            return SavedPdfResult(target.absolutePath, null)
        }

        // Legacy Android 7-9 (API 24-28): try public Downloads, else app external Downloads
        try {
            val downloadsDir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS)
            if (downloadsDir.exists() || downloadsDir.mkdirs()) {
                val destFile = File(downloadsDir, fullFileName)
                FileInputStream(sourceFile).use { inp ->
                    FileOutputStream(destFile).use { out -> inp.copyTo(out) }
                }

                MediaScannerConnection.scanFile(
                    context,
                    arrayOf(destFile.absolutePath),
                    arrayOf("application/pdf"),
                    null
                )

                try {
                    @Suppress("DEPRECATION")
                    val downloadManager = context.getSystemService(Context.DOWNLOAD_SERVICE) as? DownloadManager
                    @Suppress("DEPRECATION")
                    downloadManager?.addCompletedDownload(
                        fullFileName,
                        "Vidhilikhit Vedic Kundali Report",
                        true,
                        "application/pdf",
                        destFile.absolutePath,
                        destFile.length(),
                        true
                    )
                } catch (_: Exception) {}

                return SavedPdfResult(destFile.absolutePath, null)
            }
        } catch (_: Exception) {}

        val extDownloads = context.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS)
            ?: getReportsCacheDir()
        if (!extDownloads.exists()) extDownloads.mkdirs()
        val target = File(extDownloads, fullFileName)
        FileInputStream(sourceFile).use { inp ->
            FileOutputStream(target).use { out -> inp.copyTo(out) }
        }
        return SavedPdfResult(target.absolutePath, null)
    }

    private fun openPdfTarget(savedUri: Uri?, fallbackCacheFile: File) {
        try {
            val viewUri: Uri = savedUri ?: FileProvider.getUriForFile(
                reactContext,
                "${reactContext.packageName}.provider",
                fallbackCacheFile
            )

            val viewIntent = Intent(Intent.ACTION_VIEW).apply {
                setDataAndType(viewUri, "application/pdf")
                clipData = ClipData.newRawUri(fallbackCacheFile.name, viewUri)
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }

            val chooser = Intent.createChooser(viewIntent, "Open Kundali Report PDF").apply {
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }

            val currentActivity = reactContext.currentActivity
            if (currentActivity != null) {
                currentActivity.startActivity(chooser)
            } else {
                chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                reactContext.startActivity(chooser)
            }
        } catch (_: Exception) {
            // Non-fatal if device has no PDF viewer installed
        }
    }
}
