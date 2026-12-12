'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Download, Image as ImageIcon, Loader2, Lock, Unlock, UploadCloud } from 'lucide-react';
import { decodeImage, ensureDecodable, resizeImage } from '@/engine';
import { CropModal } from '@/components/workspace/CropModal';
import type { CropArea, DocumentSpec, ProcessedFileResult } from '@/types/contract';
import { trackEvent } from '@/lib/analytics';

const PRESETS = [
  { label: 'Passport (350×450 px)', width: 350, height: 450 },
  { label: 'Signature (140×60 px)', width: 140, height: 60 },
  { label: 'Square (300×300 px)', width: 300, height: 300 },
  { label: 'Under 20 KB', max: 20 },
  { label: 'Under 50 KB', max: 50 },
  { label: 'Under 100 KB', max: 100 },
];
const PHYSICAL_SCALE: Record<string, number> = { cm: 1 / 2.54, mm: 1 / 25.4, inch: 1 };

export function ImageResizerTool() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);
  const [crop, setCrop] = useState<CropArea | undefined>();
  const [rotation, setRotation] = useState(0);
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [locked, setLocked] = useState(true);
  const [unit, setUnit] = useState('px');
  const [dpi, setDpi] = useState('auto');
  const [maxKB, setMaxKB] = useState('');
  const [minKB, setMinKB] = useState('');
  const [showMin, setShowMin] = useState(false);
  const [format, setFormat] = useState<'jpg' | 'png' | 'webp'>('jpg');
  const [background, setBackground] = useState(true);
  const [advanced, setAdvanced] = useState(false);
  const [cropOpen, setCropOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ProcessedFileResult | null>(null);
  const resultRef = useRef(result);
  resultRef.current = result;
  const sourceUrl = useMemo(() => file ? URL.createObjectURL(file) : null, [file]);

  useEffect(() => () => {
    if (resultRef.current?.url) URL.revokeObjectURL(resultRef.current.url);
  }, []);
  useEffect(() => () => { if (sourceUrl) URL.revokeObjectURL(sourceUrl); }, [sourceUrl]);

  function replaceResult(next: ProcessedFileResult | null) {
    setResult((previous) => {
      if (previous?.url) URL.revokeObjectURL(previous.url);
      return next;
    });
  }

  async function chooseFile(next: File | undefined) {
    if (!next) return;
    setError(null);
    replaceResult(null);
    setCrop(undefined);
    setFile(next);
    try {
      const { blob } = await ensureDecodable(next);
      const decoded = await decodeImage(blob);
      setDimensions({ width: decoded.width, height: decoded.height });
      decoded.dispose();
    } catch (err) {
      setDimensions(null);
      setError(err instanceof Error ? err.message : 'Unable to read this image.');
    }
  }

  function setPreset(preset: (typeof PRESETS)[number]) {
    if (preset.width) {
      setUnit('px'); setWidth(String(preset.width)); setHeight(String(preset.height)); setLocked(true);
    }
    if (preset.max) setMaxKB(String(preset.max));
    replaceResult(null);
  }

  function px(value: string): number | undefined {
    const n = Number(value);
    if (!Number.isFinite(n) || n <= 0) return undefined;
    return Math.round(unit === 'px' ? n : n * PHYSICAL_SCALE[unit] * Number(dpi === 'auto' ? 200 : dpi || 200));
  }

  async function runResize() {
    if (!file) return;
    const widthPx = px(width);
    const heightPx = px(height);
    const max = maxKB.trim() ? Number(maxKB) : undefined;
    const min = minKB.trim() ? Number(minKB) : undefined;
    if ((max != null && (!Number.isFinite(max) || max <= 0)) || (min != null && (!Number.isFinite(min) || min <= 0))) {
      setError('Enter a valid file size in KB.'); return;
    }
    if (min != null && max != null && min > max) { setError('Min KB must be less than or equal to Max KB.'); return; }
    setLoading(true); setError(null);
    try {
      const ext = format === 'jpg' ? '.jpg' : `.${format}`;
      const output = await resizeImage(file, {
        widthPx, heightPx, crop, rotation, format,
        minKB: format === 'jpg' ? min : undefined,
        maxKB: format === 'jpg' ? max : undefined,
        dpi: format === 'jpg' && dpi !== 'auto' ? Number(dpi) : undefined,
        backgroundColor: background ? '#FFFFFF' : undefined,
        fileName: `resized_${widthPx ?? 'auto'}x${heightPx ?? 'auto'}${ext}`,
      });
      trackEvent('file_resized', { tool_name: 'image-resizer', exam_id: 'standalone' });
      replaceResult(output);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image resizing failed.');
    } finally { setLoading(false); }
  }

  const spec: DocumentSpec = {
    label: 'Image', fileType: 'image', acceptedFormats: ['JPG', 'PNG', 'WebP', 'HEIC'], captureMode: 'upload', required: true,
    sizeKB: null,
    dimensionsPx: width && height ? { width: px(width) ?? 350, height: px(height) ?? 450 } : null,
    physicalSize: null, pageSize: null, dpi: null, specialTool: null, rules: [],
  };
  const originalKB = file ? file.size / 1024 : 0;

  return (
    <div className="w-full max-w-3xl mx-auto space-y-5">
      <section className="rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:p-6 space-y-5">
        <header className="flex items-start gap-3">
          <span className="w-10 h-10 rounded-xl bg-[#E8F0FE] text-[#1A73E8] inline-flex items-center justify-center shrink-0"><ImageIcon className="w-5 h-5" /></span>
          <div><h1 className="font-display text-lg sm:text-xl font-semibold text-[#1F2937]">Image Resizer</h1><p className="text-sm text-[#6B7280] mt-0.5">Resize photos and signatures to exact pixels and portal file-size limits. Files stay in your browser.</p></div>
        </header>
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,.heic,.heif" className="hidden" onChange={(e) => { void chooseFile(e.target.files?.[0]); e.target.value = ''; }} />
        <button type="button" onClick={() => inputRef.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void chooseFile(e.dataTransfer.files[0]); }} className="w-full min-h-[96px] cursor-pointer rounded-xl border-2 border-dashed border-[#E5E7EB] hover:border-[#1A73E8] hover:bg-[#F8FAFC] px-4 py-6 text-center transition-colors">
          <UploadCloud className="w-6 h-6 text-[#1A73E8] mx-auto mb-2" />
          <span className="block text-sm font-medium text-[#1F2937]">{file ? file.name : 'Tap to select photo or drop image here'}</span>
          <span className="block text-xs text-[#6B7280] mt-1">JPG, PNG, WebP or HEIC</span>
        </button>
        {file && dimensions && <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#4B5563]">
          <span>Original: {(originalKB / 1024).toFixed(2)} MB • {dimensions.width}×{dimensions.height} px</span>
          <button type="button" onClick={() => setCropOpen(true)} className="min-h-[44px] px-3.5 rounded-full border border-[#E5E7EB] text-[#1A73E8] font-medium">Crop / Rotate</button>
        </div>}

        <div className="space-y-2"><p className="text-xs font-medium text-[#374151]">Quick presets</p><div className="flex gap-2.5 overflow-x-auto pb-1 -mx-1 px-1">
          {PRESETS.map((preset) => <button key={preset.label} type="button" onClick={() => setPreset(preset)} className="min-h-[44px] shrink-0 px-3.5 rounded-full border border-[#E5E7EB] text-xs font-medium text-[#374151] hover:border-[#1A73E8] hover:text-[#1A73E8]">{preset.label}</button>)}
        </div></div>

        <div className="grid grid-cols-2 sm:grid-cols-[1fr_1fr_auto_1fr] gap-2.5 items-end">
          <label className="text-xs font-medium text-[#374151]">Width<input type="number" min="1" value={width} onChange={(e) => { const next = e.target.value; const ratio = Number(width) > 0 && Number(height) > 0 ? Number(width) / Number(height) : dimensions ? dimensions.width / dimensions.height : 1; setWidth(next); if (locked && Number(next) > 0) setHeight(String(Math.round(Number(next) / ratio))); replaceResult(null); }} placeholder="Auto" className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-[#E5E7EB] text-base focus:outline-none focus:border-[#1A73E8]" /></label>
          <label className="text-xs font-medium text-[#374151]">Height<input type="number" min="1" value={height} onChange={(e) => { const next = e.target.value; const ratio = Number(width) > 0 && Number(height) > 0 ? Number(width) / Number(height) : dimensions ? dimensions.width / dimensions.height : 1; setHeight(next); if (locked && Number(next) > 0) setWidth(String(Math.round(Number(next) * ratio))); replaceResult(null); }} placeholder="Auto" className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-[#E5E7EB] text-base focus:outline-none focus:border-[#1A73E8]" /></label>
          <button type="button" onClick={() => setLocked(!locked)} aria-pressed={locked} className="col-span-2 sm:col-span-1 min-h-[44px] px-3 rounded-xl border border-[#E5E7EB] inline-flex items-center justify-center gap-2 text-sm text-[#374151]">{locked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}{locked ? 'Lock' : 'Unlock'}</button>
          <label className="col-span-2 sm:col-span-1 text-xs font-medium text-[#374151]">Unit<select value={unit} onChange={(e) => setUnit(e.target.value)} className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-[#E5E7EB] bg-white text-base focus:outline-none focus:border-[#1A73E8]"><option value="px">px</option><option value="cm">cm</option><option value="mm">mm</option><option value="inch">inch</option></select></label>
        </div>
        {unit !== 'px' && <label className="block text-xs font-medium text-[#374151]">DPI for physical units<select value={dpi === 'auto' ? '200' : dpi} onChange={(e) => setDpi(e.target.value)} className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-[#E5E7EB] bg-white text-base"><option value="96">96 DPI</option><option value="150">150 DPI</option><option value="200">200 DPI</option><option value="300">300 DPI</option></select></label>}
        <div className="space-y-2.5"><label className="block text-xs font-medium text-[#374151]">Max KB<input type="number" min="1" value={maxKB} onChange={(e) => setMaxKB(e.target.value)} placeholder="Optional" className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-[#E5E7EB] text-base focus:outline-none focus:border-[#1A73E8]" /></label><div className="flex flex-wrap gap-2.5">{[20, 50, 100, 200].map((kb) => <button key={kb} type="button" onClick={() => setMaxKB(String(kb))} className="min-h-[44px] px-3.5 rounded-full border border-[#E5E7EB] text-xs font-medium">{kb} KB</button>)}<button type="button" onClick={() => setShowMin(!showMin)} className="min-h-[44px] px-3.5 rounded-full border border-[#E5E7EB] text-xs font-medium">{showMin ? 'Hide Min KB' : '+ Min KB'}</button></div>{showMin && <label className="block text-xs font-medium text-[#374151]">Min KB<input type="number" min="1" value={minKB} onChange={(e) => setMinKB(e.target.value)} placeholder="e.g. 20" className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-[#E5E7EB] text-base" /></label>}</div>

        <div className="border-t border-[#F3F4F6] pt-3"><button type="button" onClick={() => setAdvanced(!advanced)} className="min-h-[44px] text-sm font-medium text-[#374151]">{advanced ? '−' : '+'} Advanced Options</button>{advanced && <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
          <label className="text-xs font-medium text-[#374151]">Output format<select value={format} onChange={(e) => setFormat(e.target.value as 'jpg' | 'png' | 'webp')} className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-[#E5E7EB] bg-white text-base"><option value="jpg">JPG (recommended)</option><option value="png">PNG</option><option value="webp">WebP</option></select></label>
          <label className="text-xs font-medium text-[#374151]">DPI metadata<select value={dpi} onChange={(e) => setDpi(e.target.value)} className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-[#E5E7EB] bg-white text-base"><option value="auto">Auto</option><option value="96">96 DPI</option><option value="150">150 DPI</option><option value="200">200 DPI</option><option value="300">300 DPI</option></select></label>
          <label className="flex min-h-[44px] items-center gap-2.5 text-sm text-[#374151]"><input type="checkbox" checked={background} onChange={(e) => setBackground(e.target.checked)} className="w-4 h-4 accent-[#1A73E8]" />White background fill</label>
        </div>}{format !== 'jpg' && (maxKB || minKB) && <p className="text-xs text-[#6B7280] mt-2">JPG usually achieves much smaller file sizes and is recommended for strict KB limits.</p>}</div>

        {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 flex items-start gap-2"><AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />{error}</div>}
        <button type="button" onClick={() => void runResize()} disabled={!file || loading} className="w-full min-h-[48px] inline-flex items-center justify-center gap-2.5 px-5 rounded-full bg-[#1A73E8] text-white text-sm font-medium hover:bg-[#1557B0] disabled:opacity-50">{loading && <Loader2 className="w-4 h-4 animate-spin" />}{loading ? 'Resizing...' : 'Resize Image'}</button>
      </section>

      {result && <section className="rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4]/60 p-5 space-y-4"><div className="flex flex-wrap items-center justify-between gap-2"><span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-3 py-2 text-xs font-medium text-[#15803D]"><CheckCircle2 className="w-4 h-4" />{result.sizeKB.toFixed(1)} KB • {result.width}×{result.height} px{result.dpi ? ` • ${result.dpi} DPI` : ''} • {format.toUpperCase()} • Ready</span>{originalKB > 0 && <span className="text-xs text-[#4B5563]">{originalKB.toFixed(1)} KB → {result.sizeKB.toFixed(1)} KB</span>}</div><div className="h-56 rounded-xl bg-white border border-[#E5E7EB] flex items-center justify-center overflow-hidden p-2"><img src={result.url} alt="Resized image preview" className="max-h-full max-w-full object-contain" /></div><a href={result.url} download={result.fileName} onClick={() => trackEvent('file_downloaded', { tool_name: 'image-resizer', exam_id: 'standalone' })} className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-[#1A73E8] text-white text-sm font-medium"><Download className="w-4 h-4" />Download</a><button type="button" onClick={() => { setFile(null); setDimensions(null); setCrop(undefined); setWidth(''); setHeight(''); setMaxKB(''); setMinKB(''); replaceResult(null); }} className="w-full min-h-[44px] text-sm font-medium text-[#1A73E8]">Resize Another</button></section>}

      {file && sourceUrl && <CropModal open={cropOpen} imageUrl={sourceUrl} file={file} spec={spec} docKey="image" examId="resized" onClose={() => setCropOpen(false)} onConfirm={() => {}} onError={(err) => setError(err instanceof Error ? err.message : 'Crop failed.')} aspectRatio={width && height ? (px(width) ?? 1) / (px(height) ?? 1) : null} onCropArea={(area, angle) => { setCrop(area); setRotation(angle); replaceResult(null); }} />}
    </div>
  );
}
