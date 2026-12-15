package android.print;

import android.os.CancellationSignal;
import android.os.ParcelFileDescriptor;
import java.io.File;
import java.util.concurrent.atomic.AtomicBoolean;

public class PdfPrint {

    public interface Callback {
        void onSuccess(File file);
        void onError(String message);
    }

    public static void print(
        final PrintDocumentAdapter adapter,
        final PrintAttributes attributes,
        final File outputFile,
        final Callback callback
    ) {
        final AtomicBoolean completed = new AtomicBoolean(false);
        ParcelFileDescriptor openedPfd = null;
        try {
            File parent = outputFile.getParentFile();
            if (parent != null && !parent.exists()) {
                parent.mkdirs();
            }
            if (outputFile.exists()) {
                outputFile.delete();
            }

            final ParcelFileDescriptor pfd = ParcelFileDescriptor.open(
                outputFile,
                ParcelFileDescriptor.MODE_CREATE | ParcelFileDescriptor.MODE_READ_WRITE | ParcelFileDescriptor.MODE_TRUNCATE
            );
            openedPfd = pfd;

            adapter.onStart();
            adapter.onLayout(
                null,
                attributes,
                new CancellationSignal(),
                new PrintDocumentAdapter.LayoutResultCallback() {
                    @Override
                    public void onLayoutFinished(PrintDocumentInfo info, boolean changed) {
                        try {
                            adapter.onWrite(
                                new PageRange[]{PageRange.ALL_PAGES},
                                pfd,
                                new CancellationSignal(),
                                new PrintDocumentAdapter.WriteResultCallback() {
                                    @Override
                                    public void onWriteFinished(PageRange[] pages) {
                                        closeQuietly(pfd);
                                        finishAdapterQuietly(adapter);
                                        if (completed.compareAndSet(false, true)) {
                                            if (outputFile.exists() && outputFile.length() > 0) {
                                                callback.onSuccess(outputFile);
                                            } else {
                                                callback.onError("Generated PDF file is empty");
                                            }
                                        }
                                    }

                                    @Override
                                    public void onWriteFailed(CharSequence error) {
                                        closeQuietly(pfd);
                                        finishAdapterQuietly(adapter);
                                        if (completed.compareAndSet(false, true)) {
                                            callback.onError(error != null ? error.toString() : "Failed writing PDF stream");
                                        }
                                    }

                                    @Override
                                    public void onWriteCancelled() {
                                        closeQuietly(pfd);
                                        finishAdapterQuietly(adapter);
                                        if (completed.compareAndSet(false, true)) {
                                            callback.onError("PDF write cancelled");
                                        }
                                    }
                                }
                            );
                        } catch (Exception e) {
                            closeQuietly(pfd);
                            finishAdapterQuietly(adapter);
                            if (completed.compareAndSet(false, true)) {
                                callback.onError(e.getMessage() != null ? e.getMessage() : "Failed starting PDF write");
                            }
                        }
                    }

                    @Override
                    public void onLayoutFailed(CharSequence error) {
                        closeQuietly(pfd);
                        finishAdapterQuietly(adapter);
                        if (completed.compareAndSet(false, true)) {
                            callback.onError(error != null ? error.toString() : "Failed layout for PDF");
                        }
                    }

                    @Override
                    public void onLayoutCancelled() {
                        closeQuietly(pfd);
                        finishAdapterQuietly(adapter);
                        if (completed.compareAndSet(false, true)) {
                            callback.onError("PDF layout cancelled");
                        }
                    }
                },
                null
            );
        } catch (Exception e) {
            closeQuietly(openedPfd);
            finishAdapterQuietly(adapter);
            if (completed.compareAndSet(false, true)) {
                callback.onError(e.getMessage() != null ? e.getMessage() : "Unknown error during PDF rendering");
            }
        }
    }

    private static void closeQuietly(ParcelFileDescriptor pfd) {
        if (pfd != null) {
            try {
                pfd.close();
            } catch (Exception ignored) {}
        }
    }

    private static void finishAdapterQuietly(PrintDocumentAdapter adapter) {
        if (adapter != null) {
            try {
                adapter.onFinish();
            } catch (Exception ignored) {}
        }
    }
}

