package com.vidhilikhit

import android.Manifest
import android.app.Activity
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Matrix
import android.media.ExifInterface
import android.net.Uri
import android.provider.MediaStore
import androidx.core.content.ContextCompat
import androidx.core.content.FileProvider
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.BaseActivityEventListener
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.modules.core.PermissionAwareActivity
import com.facebook.react.modules.core.PermissionListener
import java.io.ByteArrayInputStream
import java.io.File
import java.io.FileOutputStream

class ProfilePhotoModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "ProfilePhotoModule"

    companion object {
        private const val REQ_GALLERY = 9101
        private const val REQ_CAMERA = 9102
        private const val REQ_CAMERA_PERMISSION = 9103
        private const val MAX_DIM = 720
    }

    private var pendingPromise: Promise? = null
    private var pendingCameraFile: File? = null

    private val activityEventListener = object : BaseActivityEventListener() {
        override fun onActivityResult(
            activity: Activity,
            requestCode: Int,
            resultCode: Int,
            data: Intent?
        ) {
            if (requestCode != REQ_GALLERY && requestCode != REQ_CAMERA) return

            val promise = pendingPromise ?: return
            pendingPromise = null

            if (resultCode != Activity.RESULT_OK) {
                pendingCameraFile?.delete()
                pendingCameraFile = null
                promise.reject("E_CANCELLED", "Photo selection cancelled")
                return
            }

            try {
                val savedFile = if (requestCode == REQ_GALLERY) {
                    val uri = data?.data
                        ?: throw IllegalStateException("No image returned from gallery")
                    val bytes = reactContext.contentResolver.openInputStream(uri)?.use {
                        it.readBytes()
                    } ?: throw IllegalStateException("Unable to read selected image")
                    saveResizedJpeg(bytes)
                } else {
                    val camFile = pendingCameraFile
                    pendingCameraFile = null
                    if (camFile == null || !camFile.exists()) {
                        throw IllegalStateException("Captured image file missing")
                    }
                    val bytes = camFile.readBytes()
                    camFile.delete()
                    saveResizedJpeg(bytes)
                }

                val result = Arguments.createMap().apply {
                    putString("uri", Uri.fromFile(savedFile).toString())
                    putString("fileName", savedFile.name)
                }
                promise.resolve(result)
            } catch (e: Exception) {
                pendingCameraFile?.delete()
                pendingCameraFile = null
                promise.reject("E_PHOTO_PROCESS", e.message ?: "Failed to process photo", e)
            }
        }
    }

    private val permissionListener = PermissionListener { requestCode, _, grantResults ->
        if (requestCode != REQ_CAMERA_PERMISSION) return@PermissionListener false

        val promise = pendingPromise
        val granted = grantResults.isNotEmpty() &&
            grantResults[0] == PackageManager.PERMISSION_GRANTED
        val activity = reactContext.currentActivity

        if (granted && activity != null && promise != null) {
            launchCameraIntent(activity, promise)
        } else {
            pendingPromise = null
            promise?.reject("E_PERMISSION_DENIED", "Camera permission is required to take a photo")
        }
        true
    }

    init {
        reactContext.addActivityEventListener(activityEventListener)
    }

    @ReactMethod
    fun pickFromGallery(promise: Promise) {
        val activity = reactContext.currentActivity
        if (activity == null) {
            promise.reject("E_NO_ACTIVITY", "Active screen unavailable")
            return
        }

        clearPending()
        pendingPromise = promise

        try {
            val pickIntent = Intent(Intent.ACTION_PICK, MediaStore.Images.Media.EXTERNAL_CONTENT_URI).apply {
                type = "image/*"
            }
            val chooser = if (pickIntent.resolveActivity(activity.packageManager) != null) {
                pickIntent
            } else {
                Intent(Intent.ACTION_GET_CONTENT).apply {
                    type = "image/*"
                    addCategory(Intent.CATEGORY_OPENABLE)
                }
            }
            activity.startActivityForResult(chooser, REQ_GALLERY)
        } catch (e: Exception) {
            pendingPromise = null
            promise.reject("E_GALLERY_LAUNCH", e.message ?: "Unable to open gallery", e)
        }
    }

    @ReactMethod
    fun captureFromCamera(promise: Promise) {
        val activity = reactContext.currentActivity
        if (activity == null) {
            promise.reject("E_NO_ACTIVITY", "Active screen unavailable")
            return
        }

        clearPending()
        pendingPromise = promise

        val hasPermission = ContextCompat.checkSelfPermission(
            reactContext,
            Manifest.permission.CAMERA
        ) == PackageManager.PERMISSION_GRANTED

        if (hasPermission) {
            launchCameraIntent(activity, promise)
            return
        }

        if (activity is PermissionAwareActivity) {
            activity.requestPermissions(
                arrayOf(Manifest.permission.CAMERA),
                REQ_CAMERA_PERMISSION,
                permissionListener
            )
        } else {
            pendingPromise = null
            promise.reject("E_PERMISSION_HANDLER", "Cannot request camera permission")
        }
    }

    private fun launchCameraIntent(activity: Activity, promise: Promise) {
        try {
            val cacheDir = File(reactContext.cacheDir, "profile_photos").apply { mkdirs() }
            val tempFile = File(cacheDir, "cam_${System.currentTimeMillis()}.jpg")
            pendingCameraFile = tempFile

            val contentUri = FileProvider.getUriForFile(
                reactContext,
                "${reactContext.packageName}.provider",
                tempFile
            )

            val cameraIntent = Intent(MediaStore.ACTION_IMAGE_CAPTURE).apply {
                putExtra(MediaStore.EXTRA_OUTPUT, contentUri)
                addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION or Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            activity.startActivityForResult(cameraIntent, REQ_CAMERA)
        } catch (e: Exception) {
            pendingCameraFile?.delete()
            pendingCameraFile = null
            pendingPromise = null
            promise.reject("E_CAMERA_LAUNCH", e.message ?: "Unable to open camera", e)
        }
    }

    private fun saveResizedJpeg(imageBytes: ByteArray): File {
        val boundsOpts = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        BitmapFactory.decodeByteArray(imageBytes, 0, imageBytes.size, boundsOpts)

        var sampleSize = 1
        val maxSide = maxOf(boundsOpts.outWidth, boundsOpts.outHeight)
        while (maxSide / sampleSize > MAX_DIM * 2) {
            sampleSize *= 2
        }

        val decodeOpts = BitmapFactory.Options().apply { inSampleSize = sampleSize }
        val decoded = BitmapFactory.decodeByteArray(imageBytes, 0, imageBytes.size, decodeOpts)
            ?: throw IllegalStateException("Invalid image format")

        val oriented = applyExifOrientation(decoded, imageBytes)
        val scaled = scaleBitmapIfNeeded(oriented, MAX_DIM)

        val outDir = File(reactContext.filesDir, "profile_photos").apply { mkdirs() }
        val outFile = File(outDir, "avatar_${System.currentTimeMillis()}.jpg")
        FileOutputStream(outFile).use { fos ->
            scaled.compress(Bitmap.CompressFormat.JPEG, 88, fos)
        }

        if (scaled != oriented) scaled.recycle()
        if (oriented != decoded) oriented.recycle()
        decoded.recycle()

        return outFile
    }

    private fun applyExifOrientation(bitmap: Bitmap, imageBytes: ByteArray): Bitmap {
        return try {
            val exif = ExifInterface(ByteArrayInputStream(imageBytes))
            val orientation = exif.getAttributeInt(
                ExifInterface.TAG_ORIENTATION,
                ExifInterface.ORIENTATION_NORMAL
            )
            val matrix = Matrix()
            when (orientation) {
                ExifInterface.ORIENTATION_ROTATE_90 -> matrix.postRotate(90f)
                ExifInterface.ORIENTATION_ROTATE_180 -> matrix.postRotate(180f)
                ExifInterface.ORIENTATION_ROTATE_270 -> matrix.postRotate(270f)
                ExifInterface.ORIENTATION_FLIP_HORIZONTAL -> matrix.preScale(-1f, 1f)
                ExifInterface.ORIENTATION_FLIP_VERTICAL -> matrix.preScale(1f, -1f)
                else -> return bitmap
            }
            Bitmap.createBitmap(bitmap, 0, 0, bitmap.width, bitmap.height, matrix, true)
        } catch (_: Exception) {
            bitmap
        }
    }

    private fun scaleBitmapIfNeeded(bitmap: Bitmap, maxDim: Int): Bitmap {
        val w = bitmap.width
        val h = bitmap.height
        if (w <= maxDim && h <= maxDim) return bitmap
        val ratio = maxDim.toFloat() / maxOf(w, h).toFloat()
        val newW = maxOf(1, (w * ratio).toInt())
        val newH = maxOf(1, (h * ratio).toInt())
        return Bitmap.createScaledBitmap(bitmap, newW, newH, true)
    }

    private fun clearPending() {
        pendingCameraFile?.delete()
        pendingCameraFile = null
        pendingPromise?.reject("E_CANCELLED", "Superseded by another photo request")
        pendingPromise = null
    }
}
