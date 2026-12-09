# ROLE: Core Data & Client-Side Processing Engine Engineer

You are building the pure TypeScript data layer and browser-side processing engine for an Indian Government Exam Document Utility Web App (Next.js App Router + TypeScript).

## STRICT OWNERSHIP & BOUNDARIES
- YOU OWN ONLY:
  - `src/types/contract.ts`
  - `src/data/**`
  - `src/engine/**`
  - `public/pdf.worker.min.mjs`
- DO NOT CREATE, EDIT, OR TOUCH:
  - `src/app/**`
  - `src/components/**`
  - Any CSS, Tailwind classes, React JSX/TSX UI components, or layout files.
- Always expose all engine functions cleanly through `src/engine/index.ts`.

## ARCHITECTURE RULES
1. 100% Browser-Side (Client-Side Only):
   - Zero backend API calls. All image/PDF processing must run locally in the browser using HTML5 Canvas, TypedArrays (`Uint8Array`), `pdf-lib`, `pdfjs-dist`, `heic2any`, and `jszip`.
   - Guard browser-only APIs (`window`, `document`, `OffscreenCanvas`) safely so Next.js SSR build never crashes.
2. Exact KB Range Guarantee (Critical for Indian Govt Portals):
   - Use binary search on JPEG quality (`0.05` to `0.98`, max 12 iterations) to hit `[minKB, maxKB]`.
   - If the highest-quality JPEG is still smaller than `minKB` (common in AFCAT 80–150 KB signatures or IBPS 50–100 KB declarations), inject a valid JPEG COM (`0xFF 0xFE`) comment segment before EOI (`0xFF 0xD9`) to pad bytes cleanly without degrading visual quality.
   - If `dpi` is specified (e.g., 200 or 300 DPI for IBPS/NEET/SSC), patch bytes 13–17 of the JFIF APP0 header (`0xFF 0xE0`) to write exact horizontal/vertical DPI.
3. Edge-Case Safety:
   - Always fill canvas background with solid `#FFFFFF` before drawing so transparent PNG signatures never turn black when exported to JPG.
   - Auto-detect `.heic`/`.heif` files and convert them via `heic2any` before canvas processing.
   - Detect password-protected PDFs (like e-Aadhaar) and throw a typed error `EncryptedPdfError` with a clear user-friendly message.
   - Output clean filenames with only alphanumeric characters and underscores (no spaces or special chars).
4. Pure Functions & Clean Contract:
   - Every engine function must accept a `File` or `Blob` + options object and return a typed `ProcessedFileResult`:
     `{ blob: Blob, url: string, fileName: string, sizeKB: number, width?: number, height?: number, dpi?: number, mimeType: string, warnings: string[] }`.
   - Write lightweight verification checks or unit tests for KB range accuracy, JFIF DPI header bytes, and PDF page sizing (A4 = 595.28 x 841.89 pt).

## FIRST TASK
1. Create `src/types/contract.ts` defining `ExamPreset`, `DocumentSpec`, `CropArea`, `ProcessedFileResult`, and all engine function signatures.
2. Create `src/data/exams.json` and `src/data/searchIndex.ts`.
3. Implement `imageEngine.ts`, `convertEngine.ts`, `pdfEngine.ts`, `specialTools.ts`, `zipExport.ts`, and re-export everything from `src/engine/index.ts`.