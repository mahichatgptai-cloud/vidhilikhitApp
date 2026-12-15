using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Collections.Generic;
using System.IO;

namespace Vidhilikhit {
    public class IconGenerator {
        private static void TryEnqueue(int x, int y, int w, int h, bool[] visited, Queue<int> q, byte[] buffer) {
            if (x < 0 || x >= w || y < 0 || y >= h) return;
            int idx = y * w + x;
            if (visited[idx]) return;
            int off = idx * 4;
            byte b = buffer[off];
            byte g = buffer[off + 1];
            byte r = buffer[off + 2];
            // Black/dark background outside the gold frame
            if (r < 50 && g < 50 && b < 50) {
                visited[idx] = true;
                q.Enqueue(idx);
            }
        }

        public static void GenerateAll(string sourceImagePath, string projectRoot) {
            Console.WriteLine("Loading source image: " + sourceImagePath);
            using (Bitmap src = new Bitmap(sourceImagePath)) {
                int w = src.Width;
                int h = src.Height;

                // 1. Create transparent-corner squircle emblem
                Bitmap squircle = new Bitmap(w, h, PixelFormat.Format32bppArgb);
                Rectangle rect = new Rectangle(0, 0, w, h);
                BitmapData srcData = src.LockBits(rect, ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
                BitmapData sqData = squircle.LockBits(rect, ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb);

                int bytes = w * h * 4;
                byte[] buffer = new byte[bytes];
                System.Runtime.InteropServices.Marshal.Copy(srcData.Scan0, buffer, 0, bytes);
                src.UnlockBits(srcData);

                bool[] visited = new bool[w * h];
                Queue<int> q = new Queue<int>();

                // Flood fill from corners
                TryEnqueue(0, 0, w, h, visited, q, buffer);
                TryEnqueue(w - 1, 0, w, h, visited, q, buffer);
                TryEnqueue(0, h - 1, w, h, visited, q, buffer);
                TryEnqueue(w - 1, h - 1, w, h, visited, q, buffer);

                while (q.Count > 0) {
                    int cur = q.Dequeue();
                    int cy = cur / w;
                    int cx = cur % w;
                    TryEnqueue(cx + 1, cy, w, h, visited, q, buffer);
                    TryEnqueue(cx - 1, cy, w, h, visited, q, buffer);
                    TryEnqueue(cx, cy + 1, w, h, visited, q, buffer);
                    TryEnqueue(cx, cy - 1, w, h, visited, q, buffer);
                }

                // Set visited corner pixels to transparent
                for (int i = 0; i < w * h; i++) {
                    if (visited[i]) {
                        buffer[i * 4 + 3] = 0; // Alpha = 0
                    }
                }

                System.Runtime.InteropServices.Marshal.Copy(buffer, 0, sqData.Scan0, bytes);
                squircle.UnlockBits(sqData);

                // Save app_logo.png and vidhilikhit_logo.png
                string imagesDir = Path.Combine(projectRoot, "src", "assets", "images");
                Directory.CreateDirectory(imagesDir);
                string appLogoPath = Path.Combine(imagesDir, "app_logo.png");
                string vidhiLogoPath = Path.Combine(imagesDir, "vidhilikhit_logo.png");
                squircle.Save(appLogoPath, ImageFormat.Png);
                squircle.Save(vidhiLogoPath, ImageFormat.Png);
                Console.WriteLine("Saved: " + appLogoPath);
                Console.WriteLine("Saved: " + vidhiLogoPath);

                // 2. Create pristine circular icon
                Bitmap round = new Bitmap(w, h, PixelFormat.Format32bppArgb);
                using (Graphics g = Graphics.FromImage(round)) {
                    g.SmoothingMode = SmoothingMode.AntiAlias;
                    g.InterpolationMode = InterpolationMode.HighQualityBicubic;
                    g.PixelOffsetMode = PixelOffsetMode.HighQuality;
                    g.Clear(Color.Transparent);

                    // Diameter 990 centered at (w/2, h/2)
                    int d = 990;
                    int x = (w - d) / 2;
                    int y = (h - d) / 2;
                    using (GraphicsPath path = new GraphicsPath()) {
                        path.AddEllipse(x, y, d, d);
                        g.SetClip(path);
                        g.DrawImage(src, 0, 0, w, h);
                    }

                    // Gold bezel rim around circle
                    using (Pen goldPen = new Pen(Color.FromArgb(255, 218, 165, 32), 10f)) {
                        goldPen.Alignment = PenAlignment.Inset;
                        g.ResetClip();
                        g.DrawEllipse(goldPen, x, y, d, d);
                    }
                }
                string roundPreviewPath = Path.Combine(imagesDir, "app_logo_round.png");
                round.Save(roundPreviewPath, ImageFormat.Png);
                Console.WriteLine("Saved: " + roundPreviewPath);

                // 3. Android Mipmaps
                var densities = new Dictionary<string, int> {
                    { "mipmap-mdpi", 48 },
                    { "mipmap-hdpi", 72 },
                    { "mipmap-xhdpi", 96 },
                    { "mipmap-xxhdpi", 144 },
                    { "mipmap-xxxhdpi", 192 }
                };

                string resDir = Path.Combine(projectRoot, "android", "app", "src", "main", "res");
                foreach (var kvp in densities) {
                    string targetDir = Path.Combine(resDir, kvp.Key);
                    Directory.CreateDirectory(targetDir);
                    int size = kvp.Value;

                    // Resize squircle for ic_launcher.png
                    using (Bitmap icon = new Bitmap(size, size, PixelFormat.Format32bppArgb)) {
                        using (Graphics g = Graphics.FromImage(icon)) {
                            g.SmoothingMode = SmoothingMode.AntiAlias;
                            g.InterpolationMode = InterpolationMode.HighQualityBicubic;
                            g.PixelOffsetMode = PixelOffsetMode.HighQuality;
                            g.Clear(Color.Transparent);
                            g.DrawImage(squircle, 0, 0, size, size);
                        }
                        string iconPath = Path.Combine(targetDir, "ic_launcher.png");
                        icon.Save(iconPath, ImageFormat.Png);
                        Console.WriteLine("Generated: " + iconPath + " (" + size + "x" + size + ")");
                    }

                    // Resize round for ic_launcher_round.png
                    using (Bitmap iconRound = new Bitmap(size, size, PixelFormat.Format32bppArgb)) {
                        using (Graphics g = Graphics.FromImage(iconRound)) {
                            g.SmoothingMode = SmoothingMode.AntiAlias;
                            g.InterpolationMode = InterpolationMode.HighQualityBicubic;
                            g.PixelOffsetMode = PixelOffsetMode.HighQuality;
                            g.Clear(Color.Transparent);
                            g.DrawImage(round, 0, 0, size, size);
                        }
                        string iconRoundPath = Path.Combine(targetDir, "ic_launcher_round.png");
                        iconRound.Save(iconRoundPath, ImageFormat.Png);
                        Console.WriteLine("Generated: " + iconRoundPath + " (" + size + "x" + size + ")");
                    }
                }

                // 4. iOS App Icons
                string iosAppIconDir = Path.Combine(projectRoot, "ios", "vidhilikhit", "Images.xcassets", "AppIcon.appiconset");
                if (Directory.Exists(iosAppIconDir)) {
                    var iosSizes = new Dictionary<string, int> {
                        { "icon-20@2x.png", 40 },
                        { "icon-20@3x.png", 60 },
                        { "icon-29@2x.png", 58 },
                        { "icon-29@3x.png", 87 },
                        { "icon-40@2x.png", 80 },
                        { "icon-40@3x.png", 120 },
                        { "icon-60@2x.png", 120 },
                        { "icon-60@3x.png", 180 },
                        { "icon-1024.png", 1024 }
                    };

                    foreach (var kvp in iosSizes) {
                        int size = kvp.Value;
                        using (Bitmap icon = new Bitmap(size, size, PixelFormat.Format32bppArgb)) {
                            using (Graphics g = Graphics.FromImage(icon)) {
                                g.SmoothingMode = SmoothingMode.AntiAlias;
                                g.InterpolationMode = InterpolationMode.HighQualityBicubic;
                                g.PixelOffsetMode = PixelOffsetMode.HighQuality;
                                g.Clear(Color.Transparent);
                                g.DrawImage(src, 0, 0, size, size);
                            }
                            string p = Path.Combine(iosAppIconDir, kvp.Key);
                            icon.Save(p, ImageFormat.Png);
                            Console.WriteLine("Generated iOS: " + p);
                        }
                    }
                }

                round.Dispose();
                squircle.Dispose();
                Console.WriteLine("All launcher logos and app logos generated successfully!");
            }
        }

        public static void Main(string[] args) {
            string srcPath = @"C:\Users\Innosystech_Pc_53\.gemini\antigravity\brain\84126a4e-0857-4e10-b67c-5d8a11f3f25d\.user_uploaded\media_1793944411729_02e7558e.jpg";
            string projectRoot = @"C:\VIDHILIKHIT\vidhilikhit-reactNative";
            GenerateAll(srcPath, projectRoot);
        }
    }
}

