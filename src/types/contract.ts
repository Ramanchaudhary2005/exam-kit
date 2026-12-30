// [LOCKED CONTRACT] Shared types for the exam-kit data layer and engine.
// Mirrors src/data/exams.json (schemaVersion 2.0.0). Do not change shapes without coordinating with the UI owner.

export type ExamCategory =
  | 'central'
  | 'banking'
  | 'defence'
  | 'nta_engineering_teaching'
  | 'police'
  | 'state_patwari_clerk'
  | 'state_psc';

export type FileType = 'image' | 'pdf' | 'image_or_pdf' | 'none';

export type CaptureMode = 'upload' | 'live_camera' | 'upload_and_live' | 'digilocker_or_upload';

export type PageSize = 'A4' | null;

export type SpecialTool =
  | 'triple_signature'
  | 'dual_script_sign'
  | 'name_date_strip'
  | 'mpesb_combined_template';

/** Every KB key that appears in exams.json. `min`/`max` are the enforced range; the rest are notice/portal variants. */
export interface SizeKBRange {
  min?: number;
  max?: number;
  otrMax?: number;
  safeMin?: number;
  safeMax?: number;
  jpgMax?: number;
  portalMax?: number;
  noticeMin?: number;
  noticeMax?: number;
  primaryLabel?: string;
  alternateLabel?: string;
  altMin?: number;
  altMax?: number;
  petMax?: number;
  extendedMax?: number;
}

export interface DimensionsPx {
  width: number;
  height: number;
  minWidth?: number;
  minHeight?: number;
  maxWidth?: number;
  maxHeight?: number;
  strict?: boolean;
}

export interface DocumentSpec {
  label: string;
  fileType: FileType;
  acceptedFormats: string[];
  captureMode: CaptureMode;
  required: boolean;
  sizeKB: SizeKBRange | null;
  dimensionsPx: DimensionsPx | null;
  physicalSize: string | null;
  pageSize: PageSize;
  dpi: number | null;
  specialTool: SpecialTool | null;
  /** Require the user to confirm the actual date the photograph was taken. */
  actualCaptureDateRequired?: boolean;
  /** Convert certificate PDFs to actual grayscale before export. */
  grayscale?: boolean;
  rules: string[];
}

export interface ExamPreset {
  id: string;
  slug: string;
  name: string;
  category: ExamCategory;
  aliases: string[];
  documents: Record<string, DocumentSpec>;
}

export interface ImageDefaults {
  mimeType: string;
  extension: string;
  backgroundColor: string;
}

export interface PdfDefaults {
  mimeType: string;
  extension: string;
  pageSize: 'A4';
  recommendedDpi: number;
}

export interface ExamsDataset {
  schemaVersion: string;
  lastUpdated: string;
  defaults: {
    image: ImageDefaults;
    pdf: PdfDefaults;
  };
  pdfGlobalRules: string[];
  exams: ExamPreset[];
}

/** Source-pixel crop rectangle (top-left origin). */
export interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ProcessedFileResult {
  blob: Blob;
  url: string;
  fileName: string;
  sizeKB: number;
  width?: number;
  height?: number;
  dpi?: number;
  mimeType: string;
  warnings: string[];
}

export interface ImageProcessOptions {
  fileName?: string;
  widthPx?: number;
  heightPx?: number;
  /** Minimum output size in KB (1 KB = 1024 bytes). */
  minKB?: number;
  /** Maximum output size in KB (1 KB = 1024 bytes). */
  maxKB?: number;
  /** Writes exact density into the JFIF APP0 header. */
  dpi?: number;
  /** Fixed JPEG quality used when no KB range is given. Default 0.92. */
  quality?: number;
  crop?: CropArea;
  /** User-confirmed capture date, rendered as a small legible strip. */
  actualCaptureDate?: string;
  /** Default #FFFFFF. */
  backgroundColor?: string;
}

export interface PdfToImageOptions {
  dpi?: number;
  password?: string;
  /** 1-based page numbers. Omit for all pages. */
  pages?: number[];
  quality?: number;
  minKB?: number;
  maxKB?: number;
}

export interface ImagesToPdfOptions {
  /** Total PDF target range in KB. */
  minKB?: number;
  maxKB?: number;
  /** Raster DPI for the A4 page canvas. Default 150. */
  dpi?: number;
  fileName?: string;
}

export interface PdfCompressOptions {
  /** Target maximum size in KB. */
  maxKB?: number;
  /** Target minimum size in KB; output is padded (PDF metadata) if it falls below. */
  minKB?: number;
  fileName?: string;
  /** Password for an encrypted input PDF. */
  password?: string;
  /** Fit each rendered page inside the requested physical page size. */
  pageSize?: 'A4';
  /** Force grayscale pages; never return the original colour PDF. */
  grayscale?: boolean;
}

/** Output choice for `image_or_pdf` document slots. */
export type SlotOutputFormat = 'jpg' | 'pdf';

export interface PdfSlotOptions {
  /** Choose JPG or PDF output for an image_or_pdf slot. Ignored for pure pdf / image slots. */
  output?: SlotOutputFormat;
  password?: string;
  fileName?: string;
}

export interface NameDateStripOptions {
  name: string;
  date: string;
  widthPx?: number;
  heightPx?: number;
  fontPx?: number;
  minKB?: number;
  maxKB?: number;
  fileName?: string;
}

export interface UpscTripleSignOptions {
  widthPx?: number;
  heightPx?: number;
  minKB?: number;
  maxKB?: number;
  fileName?: string;
}

export interface DualScriptSignOptions {
  widthPx?: number;
  heightPx?: number;
  minKB?: number;
  maxKB?: number;
  fileName?: string;
}

export interface MpeshbBox {
  file: Blob;
  widthPx: number;
  heightPx: number;
  label?: string;
}

export interface MpeshbThreeBoxOptions {
  gapPx?: number;
  labelPx?: number;
  minKB?: number;
  maxKB?: number;
  fileName?: string;
}

export interface ZipExportOptions {
  zipName?: string;
}

// ---- Engine function signatures ----
export type ProcessImageFn = (file: Blob, opts?: ImageProcessOptions) => Promise<ProcessedFileResult>;
export type ConvertToJpgFn = (file: Blob, opts?: ImageProcessOptions) => Promise<ProcessedFileResult>;
export type ImagesToPdfFn = (files: Blob[], opts?: ImagesToPdfOptions) => Promise<ProcessedFileResult>;
export type PdfToImagesFn = (file: Blob, opts?: PdfToImageOptions) => Promise<ProcessedFileResult[]>;
export type MergePdfsFn = (files: Blob[], fileName?: string) => Promise<ProcessedFileResult>;
export type CompressPdfFn = (file: Blob, opts?: PdfCompressOptions) => Promise<ProcessedFileResult>;
export type ProcessPdfSlotFn = (file: Blob, spec: DocumentSpec, opts?: PdfSlotOptions) => Promise<ProcessedFileResult>;
export type NameDateStripFn = (opts: NameDateStripOptions) => Promise<ProcessedFileResult>;
export type UpscTripleSignFn = (files: Blob[], opts?: UpscTripleSignOptions) => Promise<ProcessedFileResult>;
export type DualScriptSignFn = (files: Blob[], opts?: DualScriptSignOptions) => Promise<ProcessedFileResult>;
export type MpeshbThreeBoxFn = (boxes: MpeshbBox[], opts?: MpeshbThreeBoxOptions) => Promise<ProcessedFileResult>;
export type ExportZipFn = (results: ProcessedFileResult[], opts?: ZipExportOptions) => Promise<ProcessedFileResult>;
