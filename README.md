# ExamResizer (`exam-kit`)

100% browser-local photo, signature, thumb impression, declaration, and PDF resizer built for Indian government exam portals (**https://examresizer.online**).

All image cropping, JPEG binary-search KB fitting, JFIF DPI header patching, HEIC conversion, PDF rendering/compression, and ZIP bundling run locally inside the user's browser—no files are ever uploaded to a server.

---

## Key Features

- **49 Indian Exam Presets** (`src/data/exams.json`, schema `v2.0.0`) across 7 categories:
  - **Central:** UPSC (CSE, NDA, CDS, CAPF), SSC (CGL, CHSL, MTS, GD, CPO, Steno), Railway RRB, India Post GDS
  - **Banking:** IBPS / SBI / RBI / LIC / NIACL
  - **Defence:** AFCAT (01/2027), Army/Navy Agniveer, CRPF
  - **NTA & Teaching:** NEET UG, JEE Main / CUET / UGC NET, GATE (2027 IIT Madras), CTET, DSSSB
  - **Police:** UP Police (UPPRPB), Delhi Police, Punjab Police, Bihar Police (CSBC & BPSSC)
  - **State Patwari & Clerk:** PSSSB Punjab, RSSB Rajasthan, UPSSSC, HSSC Haryana, BSSC Bihar, MPESB (Vyapam)
  - **State PSC:** UPPSC, BPSC, PPSC, HPSC, RPSC, MPPSC, MPSC, TNPSC, JPSC, WBCS, GPSC, KPSC
- **Exact KB Range Guarantee (`1 KB = 1024 bytes`):**
  - Binary search on JPEG quality (`0.05`–`0.98`, up to 12 iterations) via `fitJpegToKB`.
  - Lossless JPEG `COM` (`0xFF 0xFE`) padding when highest-quality output falls below `minKB` (e.g., AFCAT 80–150 KB signatures, IBPS 50–100 KB declarations).
  - Exact JFIF `APP0` density patching for `200 DPI` / `300 DPI` portal validators.
  - Pure `#FFFFFF` canvas background flattening so transparent PNG signatures never turn black.
- **Smart Portal Handling:**
  - `live_camera` guidance cards (no uploader shown for SSC / Police live-webcam photos).
  - Portal vs. Notice / Form vs. OTR KB toggles (e.g., UP Police `5–20 KB` vs `30–50 KB`, UPSC `20–200 KB` vs `300 KB` OTR).
  - Hybrid `image_or_pdf` format toggle (`Output as PDF` vs `Output as JPG`).
  - Password-protected PDF detection (`EncryptedPdfError`) with inline unlock support for e-Aadhaar / DigiLocker PDFs.
  - Guided special tools: UPSC 3-Signature Stack (`upscTripleSign`), UPSSSC English + Hindi Dual-Script Sign (`dualScriptSign`), Name + Date Strip (`nameDateStrip`), and MPESB 3-Box Sheet (`mpeshbThreeBox`).
- **Standalone Utilities:**
  - `/tools/image-to-pdf` — Multi-image to A4 PDF (`595.28 × 841.89 pt`) with page reordering and target KB cap
  - `/tools/pdf-to-image` — PDF pages to JPG (with password unlock + ZIP download)
  - `/tools/pdf-compress` — PDF compression with target KB presets & multi-PDF merge
  - `/tools/image-converter` — PNG / WebP / HEIC (`heic2any`) / JPG to white-background JPG with optional pixel, KB, and DPI targets

---

## Tech Stack

- **Framework:** Next.js 15 (App Router, Static Site Generation)
- **Language:** TypeScript (`strict: true`)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/postcss`), `lucide-react`
- **Image Cropping:** `react-easy-crop`
- **Browser Processing:** HTML5 Canvas, `pdf-lib`, `pdfjs-dist` (local worker at `public/pdf.worker.min.mjs`), `heic2any`, `jszip`

---

## Project Structure

```text
exam-kit/
├── public/
│   └── pdf.worker.min.mjs           # Offline pdfjs-dist worker
├── src/
│   ├── types/
│   │   └── contract.ts              # Shared locked TypeScript contract
│   ├── data/
│   │   ├── exams.json               # 49 exam presets + pdfGlobalRules (v2.0.0)
│   │   └── searchIndex.ts           # Fuzzy search, alias resolver & category grouping
│   ├── engine/
│   │   ├── index.ts                 # Barrel export for all engine functions
│   │   ├── core.ts                  # Canvas helpers, HEIC decoding, EncryptedPdfError
│   │   ├── jpegBytes.ts             # JFIF APP0 DPI patching & COM byte padding
│   │   ├── imageEngine.ts           # Resize, crop & binary-search KB loop
│   │   ├── convertEngine.ts         # PNG/WebP/HEIC -> white-bg JPG
│   │   ├── pdfEngine.ts             # A4 PDF generation, PDF->JPG, merge & compress
│   │   ├── specialTools.ts          # UPSC 3-sign, dual-script, name+date, MPESB 3-box
│   │   ├── zipExport.ts             # 1-click ZIP bundle via JSZip
│   │   └── verify.ts                # Lightweight pure-logic self-checks
│   ├── config/
│   │   ├── site.ts                  # Canonical SITE_URL (NEXT_PUBLIC_SITE_URL)
│   │   └── seoPages.ts              # 18 dedicated root SEO landing page definitions
│   ├── components/
│   │   ├── layout/                  # BrandLogo, Navbar, Footer
│   │   ├── home/                    # ExamSearchBar, PopularExamChips, ToolModeTabs, AllExamsDirectory
│   │   ├── workspace/               # ExamWorkspace, DualExamWorkspace, ExamRuleBanner, DocumentSlotCard, CropModal, SpecialToolModal
│   │   ├── standalone/              # ImageToPdfTool, PdfToImageTool, PdfCompressTool, ImageConvertTool
│   │   └── seo/                     # SeoBelowFold (Spec table, rejection reasons, FAQ + JSON-LD)
│   └── app/
│       ├── layout.tsx               # Root layout, fonts, metadata & WebSite JSON-LD
│       ├── globals.css              # Tailwind CSS base
│       ├── icon.svg                 # Favicon
│       ├── page.tsx                 # Search-first homepage
│       ├── [slug]/page.tsx          # 18 dedicated root SEO landing pages
│       ├── exam/[slug]/page.tsx     # Dynamic exam workspace pages (with canonical redirects)
│       ├── tools/                   # Standalone utility routes
│       ├── sitemap.ts               # Dynamic sitemap.xml generator
│       └── robots.ts                # robots.txt generator
├── next.config.ts
├── tsconfig.json
└── package.json
```

---

## Getting Started

There is **no separate backend server**—all processing runs in the browser inside the Next.js app.

### 1. Install dependencies

```bash
npm install
```

### 2. Run in development mode

```bash
npm run dev
```

Open `http://localhost:3000`.

### 3. Build and run for production

```bash
npm run build
npm run start
```

### Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://examresizer.online` | Base URL used for `metadataBase`, canonicals, OpenGraph, JSON-LD, `sitemap.xml`, and `robots.txt`. |

---

## Verification & Scripts

- `npm run typecheck` — Run `tsc --noEmit`
- `npm run build` — Build production bundle and pre-render all 57 static routes (`/`, `/[slug]`, `/exam/[slug]`, `/tools/*`, `/sitemap.xml`, `/robots.txt`, `/icon.svg`)
- `npm run lint` — Run Next.js ESLint checks

### Public reviews
Reviews use a separate Supabase Postgres database. Apply `supabase/reviews.sql`, then set server-only `REVIEWS_SUPABASE_URL` and `REVIEWS_SUPABASE_KEY` (a secret API key) on the production deployment. Never use a NEXT_PUBLIC_ prefix. Preview builds without credentials must not accept submissions. The public reviews page displays real ratings only; rich-result markup is absent before the first rating. The API limits submissions per daily pseudonymous network hash. In the Supabase Table Editor, set `visible=false` for spam, abuse or personal data regardless of rating; do not remove reviews simply for being negative. For a requested deletion, identify the corresponding review, then remove it. The document processing engine does not transmit selected files or filenames with reviews. No review count is seeded.
