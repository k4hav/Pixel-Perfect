<div align="center">

<img src="https://img.shields.io/badge/⚡-PixelPerfect-7c3aed?style=for-the-badge&labelColor=0a0a1a" alt="PixelPerfect" />

# PixelPerfect — Image Editor

**A private, browser-based image editor with a polished liquid-glass interface.**
Crop · Resize · Compress · Convert · Filter · Adjust · Transform — all locally, zero uploads.

<br/>

[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38BDF8?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-11-ff0055?style=flat-square&logo=framer&logoColor=white)](https://www.framer.com/motion)
[![License](https://img.shields.io/badge/License-MIT-a78bfa?style=flat-square)](LICENSE)

</div>

---

## 🌟 Overview

**PixelPerfect** is a fully client-side image editor that runs entirely in your browser. Crop to common aspect ratios, resize to exact pixel/cm/mm/inch dimensions, compress, convert between formats, apply photo filters, fine-tune brightness/contrast/saturation/sharpness, or rotate and flip — then download the result in one click.

No servers. No file uploads. No API keys. Your images never leave your device.

---

## ✨ Features

### 🗜️ Compress
- Adjustable quality slider (1–100%)
- Quick presets: **Web**, **Print**, **Max Quality**, **Tiny**
- Target file size input (KB / MB) with smart presets (`<20KB`, `<50KB`, `<100KB`…)
- File-size savings and processing progress

### 📐 Resize
- Input dimensions in **Pixels, Centimeters, Millimeters, or Inches**
- Live unit conversion powered by DPI (dots per inch)
- DPI presets: 72 · 96 · 150 · 300 · 600 + custom DPI input
- Aspect ratio lock with a single click

### ✂️ Crop
- Center crop with original, square, portrait, landscape, and widescreen aspect presets
- Crop ratio stays locked while resizing

### 🔄 Convert
- Output formats: **JPEG · PNG · WEBP · PDF**
- Visual format selector with format guide
- Lossless PNG, high-efficiency WEBP, print-ready PDF

### 🎨 Adjust
- **Brightness** (0–200%)
- **Contrast** (0–200%)
- **Saturation** (0–200%)
- **Sharpness** (0–100%)
- **Blur** (0–12px)
- One-click reset to defaults

### ✨ Filters
- Original, monochrome, sepia, vintage, and invert presets
- Filters and blur are included in the exported image

### 🔁 Transform
- **Rotate**: 0° · 90° · 180° · 270°
- **Flip**: Horizontal & Vertical
- Non-destructive transforms applied at export

### 📦 Batch Processing
- Upload and process multiple images at once
- Individual progress tracking per file
- Bulk download all results

### 🔒 Privacy-First
- Zero network requests for image data
- All processing happens via the Canvas API in-browser
- No accounts, no tracking, no ads

---

## 🖥️ UI & Design

- **Apple-inspired liquid glass** aesthetic — frosted panels, depth, and soft light
- **Static ambient backdrop** — locally rendered gradients and subtle grid texture
- **Framer Motion** — restrained transitions and interaction feedback
- **Dark mode only** — deep `#04040f` base with purple/violet accent system
- **Reduced-motion support** and system-font stack

---

## 🚀 Getting Started

### Prerequisites
- Node.js `v18+`
- npm `v9+`

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/YOUR_USERNAME/image-optimizer.git

# 2. Navigate into the project
cd image-optimizer

# 3. Install dependencies
npm install

# 4. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📁 Project Structure

```
image-optimizer/
├── public/                    # Static assets
├── src/
│   ├── app/
│   │   ├── globals.css        # Design system — CSS tokens, glass UI, backdrop
│   │   ├── layout.js          # Root layout and metadata
│   │   └── page.js            # Main page — orchestrates all components
│   ├── components/
│   │   ├── Navbar.jsx         # Fixed top navbar with logo + CTA
│   │   ├── Hero.jsx           # Hero section with stats
│   │   ├── ImageUploader.jsx  # Drag-and-drop file upload zone
│   │   ├── ToolPanel.jsx      # 7-tab editor controls
│   │   ├── ResultPanel.jsx    # Preview, stats, download button
│   │   ├── BatchProcessor.jsx # Multi-file processing queue
│   │   ├── HowItWorks.jsx     # Feature explainer section
│   │   └── Footer.jsx         # Footer with copyright
│   └── lib/
│       └── imageProcessor.js  # Core Canvas API image processing logic
├── .gitignore
├── package.json
├── next.config.mjs
└── README.md
```

---

## 🏗️ Tech Stack

| Category | Technology |
|---|---|
| **Framework** | Next.js 16 (App Router) |
| **UI Library** | React 19 |
| **Styling** | Tailwind CSS v4 + Vanilla CSS |
| **Animations** | Framer Motion 12 |
| **Image Processing** | browser-image-compression + Canvas API |
| **Icons** | Lucide React |
| **Font** | Native system font stack |

---

## 📦 Build for Production

```bash
npm run build   # Build optimized production bundle
npm start       # Serve the production build
```

---

## 🌐 Deploy on Vercel

The fastest way to deploy — zero configuration needed:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

Or deploy manually:
```bash
npm install -g vercel
vercel --prod
```

---

## 🤝 Contributing

Contributions are welcome!

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

---

## 📄 License

```
Copyright 2026 ƘҽՏհɑѵ. All Rights Reserved.
```

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

Made with 💜 by **k4հɑѵ**

⭐ Star this repo if you found it useful!

</div>
