import "./globals.css";

export const metadata = {
  title: "PixelPerfect — Private Image Editor",
  description: "Resize, crop, adjust, filter and export images in your browser. Free, private and easy to use.",
  keywords: "image resize, compress image, convert image, passport photo, aadhaar photo resize, pan card photo, image optimizer, photo compressor",
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    shortcut: '/icon.svg',
    apple: '/icon.svg',
  },
  openGraph: {
    title: "PixelPerfect — Private Image Editor",
    description: "Make any image upload-ready in seconds. No signup required.",
    type: "website",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
