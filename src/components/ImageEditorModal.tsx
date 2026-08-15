import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  X,
  RotateCw,
  RotateCcw,
  FlipHorizontal,
  FlipVertical,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Check,
  RefreshCw,
  Image as ImageIcon,
  ShieldCheck,
  AlertTriangle,
  Sliders,
  FileCheck,
} from "lucide-react";
import {
  validateFileMagicBytes,
  computeClientSha256,
  SafeObjectUrlManager,
  MAX_FILE_SIZE_BYTES,
  ValidationResult,
} from "../utils/imageValidation";

interface ImageEditorModalProps {
  isOpen: boolean;
  initialImage?: string | File | null;
  title?: string;
  onClose: () => void;
  onSave: (result: {
    dataUrl: string;
    blob: Blob;
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    sha256Hash: string;
    format: "webp" | "png" | "jpeg";
  }) => void;
}

export default function ImageEditorModal({
  isOpen,
  initialImage,
  title = "Evidence Image & Logo Editor",
  onClose,
  onSave,
}: ImageEditorModalProps) {
  const [imageSrc, setImageSrc] = useState<string>("");
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [validation, setValidation] = useState<ValidationResult | null>(null);
  const [validationError, setValidationError] = useState<string>("");
  
  // Transform states
  const [zoom, setZoom] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);
  const [flipH, setFlipH] = useState<boolean>(false);
  const [flipV, setFlipV] = useState<boolean>(false);
  const [brightness, setBrightness] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(100);
  
  // Output format & quality
  const [targetFormat, setTargetFormat] = useState<"webp" | "png" | "jpeg">("webp");
  const [quality, setQuality] = useState<number>(0.92);
  const [aspectRatio, setAspectRatio] = useState<"free" | "1:1" | "4:3" | "16:9" | "passport">("free");

  // Output stats
  const [outputSizeBytes, setOutputSizeBytes] = useState<number>(0);
  const [sha256Checksum, setSha256Checksum] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  // References
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgElementRef = useRef<HTMLImageElement | null>(null);
  const safeUrls = useRef(new SafeObjectUrlManager());

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      safeUrls.current.revokeAll();
    };
  }, []);

  // Initialize and validate input file/image
  useEffect(() => {
    if (!isOpen) return;

    safeUrls.current.revokeAll();
    setValidationError("");
    setValidation(null);

    const loadImage = async () => {
      if (!initialImage) return;

      if (typeof initialImage === "string") {
        setImageSrc(initialImage);
        try {
          const hash = await computeClientSha256(initialImage);
          setSha256Checksum(hash);
        } catch {}
      } else if (initialImage instanceof File) {
        setOriginalFile(initialImage);
        const valRes = await validateFileMagicBytes(initialImage);
        setValidation(valRes);

        if (!valRes.valid) {
          setValidationError(valRes.error || "Magic byte verification failed. Invalid image payload.");
          return;
        }

        const objectUrl = safeUrls.current.create(initialImage);
        setImageSrc(objectUrl);

        try {
          const hash = await computeClientSha256(initialImage);
          setSha256Checksum(hash);
        } catch {}
      }
    };

    loadImage();
  }, [isOpen, initialImage]);

  // Handle local file selection with magic byte validation and 5MB limit
  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setValidationError(`File size (${(file.size / (1024 * 1024)).toFixed(2)} MB) exceeds strict 5MB limit.`);
      return;
    }

    const val = await validateFileMagicBytes(file);
    setValidation(val);

    if (!val.valid) {
      setValidationError(val.error || "File rejected: Magic bytes do not match standard PNG/JPEG/WebP/PDF headers.");
      return;
    }

    setValidationError("");
    setOriginalFile(file);
    safeUrls.current.revokeAll();
    const url = safeUrls.current.create(file);
    setImageSrc(url);

    const hash = await computeClientSha256(file);
    setSha256Checksum(hash);
  };

  // Render transformed canvas
  const renderPreview = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imageSrc) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = async () => {
      imgElementRef.current = img;

      let targetW = img.naturalWidth;
      let targetH = img.naturalHeight;

      if (aspectRatio === "1:1") {
        const minDim = Math.min(targetW, targetH);
        targetW = minDim;
        targetH = minDim;
      } else if (aspectRatio === "4:3") {
        targetH = Math.round((targetW * 3) / 4);
      } else if (aspectRatio === "16:9") {
        targetH = Math.round((targetW * 9) / 16);
      } else if (aspectRatio === "passport") {
        // Standard ICAO 35mm x 45mm ratio
        targetH = Math.round((targetW * 45) / 35);
      }

      // Check orientation for 90/270 deg
      const isRotated90 = Math.abs(rotation % 180) === 90;
      canvas.width = isRotated90 ? targetH : targetW;
      canvas.height = isRotated90 ? targetW : targetH;

      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;

      ctx.save();
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Filters: Brightness & Contrast
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`;

      // Move to center for transformations
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale((flipH ? -1 : 1) * zoom, (flipV ? -1 : 1) * zoom);

      // Draw centered
      ctx.drawImage(img, -targetW / 2, -targetH / 2, targetW, targetH);
      ctx.restore();

      // Estimate output size and hash
      const mime = targetFormat === "webp" ? "image/webp" : targetFormat === "png" ? "image/png" : "image/jpeg";
      canvas.toBlob(
        async (blob) => {
          if (blob) {
            setOutputSizeBytes(blob.size);
            const newHash = await computeClientSha256(blob);
            setSha256Checksum(newHash);
          }
        },
        mime,
        targetFormat === "png" ? undefined : quality
      );
    };
    img.src = imageSrc;
  }, [imageSrc, zoom, rotation, flipH, flipV, brightness, contrast, targetFormat, quality, aspectRatio]);

  useEffect(() => {
    if (imageSrc) {
      renderPreview();
    }
  }, [renderPreview, imageSrc]);

  // Execute export and save
  const handleSave = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    setIsProcessing(true);
    const mime = targetFormat === "webp" ? "image/webp" : targetFormat === "png" ? "image/png" : "image/jpeg";
    const extension = targetFormat === "webp" ? "webp" : targetFormat === "png" ? "png" : "jpg";

    canvas.toBlob(
      async (blob) => {
        if (!blob) {
          setIsProcessing(false);
          return;
        }

        if (blob.size > MAX_FILE_SIZE_BYTES) {
          alert(`Processed image size (${(blob.size / (1024 * 1024)).toFixed(2)} MB) exceeds the strict 5MB limit. Please increase compression or reduce resolution.`);
          setIsProcessing(false);
          return;
        }

        const dataUrl = canvas.toDataURL(mime, targetFormat === "png" ? undefined : quality);
        const hash = await computeClientSha256(blob);
        const originalName = originalFile?.name?.replace(/\.[^/.]+$/, "") || "processed_evidence";
        const finalFileName = `${originalName}_edited.${extension}`;

        onSave({
          dataUrl,
          blob,
          fileName: finalFileName,
          mimeType: mime,
          sizeBytes: blob.size,
          sha256Hash: hash,
          format: targetFormat,
        });

        safeUrls.current.revokeAll();
        setIsProcessing(false);
        onClose();
      },
      mime,
      targetFormat === "png" ? undefined : quality
    );
  };

  const handleReset = () => {
    setZoom(1);
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setBrightness(100);
    setContrast(100);
    setTargetFormat("webp");
    setQuality(0.92);
    setAspectRatio("free");
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 z-50 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-5xl w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[94vh] animate-in fade-in zoom-in-95 duration-200 text-left">
        
        {/* Header */}
        <div className="px-6 py-4 bg-white border-b border-slate-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-50 border border-indigo-100 rounded-2xl text-indigo-700">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800 tracking-tight">{title}</h2>
              <p className="text-xs text-slate-400 font-medium">
                Client-side crop, scale, rotation, WebP/PNG conversion & 5MB magic-byte validation
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 hover:text-slate-700 transition cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Validation Alert */}
        {validationError && (
          <div className="mx-6 mt-4 p-3.5 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-2.5 text-xs text-red-700 font-bold">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        {/* Modal Scrollable Workspace */}
        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-y-auto flex-1">
          
          {/* Main Visual Canvas (Left Column) */}
          <div className="lg:col-span-8 flex flex-col items-center justify-center bg-slate-950 rounded-2xl p-4 border border-slate-800 min-h-[380px] max-h-[500px] relative overflow-hidden group">
            {imageSrc ? (
              <div className="w-full h-full flex items-center justify-center overflow-hidden">
                <canvas
                  ref={canvasRef}
                  className="max-w-full max-h-[460px] object-contain shadow-2xl rounded border border-slate-800"
                />
              </div>
            ) : (
              <div className="text-center p-8 space-y-3">
                <ImageIcon className="w-12 h-12 text-slate-700 mx-auto" />
                <p className="text-xs font-semibold text-slate-400">Select an evidence image or document scan to begin editing.</p>
                <label className="inline-block px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl cursor-pointer shadow-md transition">
                  Browse File
                  <input type="file" accept="image/png,image/jpeg,image/webp,application/pdf" onChange={handleFileInput} className="hidden" />
                </label>
              </div>
            )}

            {/* Canvas Quick HUD Bar */}
            {imageSrc && (
              <div className="absolute bottom-3 left-3 right-3 bg-slate-900/90 backdrop-blur-xs border border-slate-800 rounded-xl px-4 py-2 flex items-center justify-between text-slate-300 text-[11px] font-mono">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>SHA-256: {sha256Checksum ? `${sha256Checksum.slice(0, 16)}...` : "Calculating..."}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-indigo-400 font-bold uppercase">{targetFormat}</span>
                  <span>·</span>
                  <span className={outputSizeBytes > MAX_FILE_SIZE_BYTES ? "text-red-400 font-bold" : "text-emerald-400 font-bold"}>
                    {(outputSizeBytes / 1024).toFixed(1)} KB / 5.0 MB
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Controls & Properties Panel (Right Column) */}
          <div className="lg:col-span-4 space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              
              {/* Aspect Ratio Presets */}
              <div className="space-y-2">
                <label className="text-[11px] font-black text-slate-500 uppercase tracking-wider block">
                  Crop & Framing Ratio
                </label>
                <div className="grid grid-cols-5 gap-1.5 text-xs font-bold">
                  {(["free", "1:1", "4:3", "16:9", "passport"] as const).map((ratio) => (
                    <button
                      key={ratio}
                      type="button"
                      onClick={() => setAspectRatio(ratio)}
                      className={`py-1.5 rounded-lg border text-center transition cursor-pointer text-[10px] uppercase ${
                        aspectRatio === ratio
                          ? "bg-indigo-600 text-white border-indigo-600 shadow-2xs font-black"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {ratio === "passport" ? "35x45" : ratio}
                    </button>
                  ))}
                </div>
              </div>

              {/* Transform Tool Buttons: Rotate & Flip */}
              <div className="space-y-2">
                <label className="text-[11px] font-black text-slate-500 uppercase tracking-wider block">
                  Orientation & Flip
                </label>
                <div className="grid grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => setRotation((prev) => (prev - 90) % 360)}
                    className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-700 flex flex-col items-center gap-1 transition cursor-pointer text-[10px] font-bold"
                    title="Rotate 90 degrees counter-clockwise"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-slate-600" />
                    <span>-90°</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRotation((prev) => (prev + 90) % 360)}
                    className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-700 flex flex-col items-center gap-1 transition cursor-pointer text-[10px] font-bold"
                    title="Rotate 90 degrees clockwise"
                  >
                    <RotateCw className="w-3.5 h-3.5 text-slate-600" />
                    <span>+90°</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFlipH(!flipH)}
                    className={`p-2 border rounded-xl flex flex-col items-center gap-1 transition cursor-pointer text-[10px] font-bold ${
                      flipH ? "bg-indigo-50 border-indigo-300 text-indigo-700" : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                    }`}
                    title="Flip horizontally"
                  >
                    <FlipHorizontal className="w-3.5 h-3.5" />
                    <span>Flip H</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFlipV(!flipV)}
                    className={`p-2 border rounded-xl flex flex-col items-center gap-1 transition cursor-pointer text-[10px] font-bold ${
                      flipV ? "bg-indigo-50 border-indigo-300 text-indigo-700" : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                    }`}
                    title="Flip vertically"
                  >
                    <FlipVertical className="w-3.5 h-3.5" />
                    <span>Flip V</span>
                  </button>
                </div>
              </div>

              {/* Sliders: Zoom & Angle */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span>Scale / Zoom</span>
                    <span className="text-indigo-600 font-mono">{zoom.toFixed(2)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="3.0"
                    step="0.05"
                    value={zoom}
                    onChange={(e) => setZoom(parseFloat(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span>Fine Angle Rotation</span>
                    <span className="text-indigo-600 font-mono">{rotation}°</span>
                  </div>
                  <input
                    type="range"
                    min="-180"
                    max="180"
                    step="1"
                    value={rotation}
                    onChange={(e) => setRotation(parseInt(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>
              </div>

              {/* Output Conversion & Format */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <label className="text-[11px] font-black text-slate-500 uppercase tracking-wider block">
                  Export Format & Compression
                </label>

                <div className="grid grid-cols-3 gap-2">
                  {(["webp", "png", "jpeg"] as const).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setTargetFormat(fmt)}
                      className={`py-2 rounded-xl border text-center transition cursor-pointer text-xs uppercase font-black ${
                        targetFormat === fmt
                          ? "bg-indigo-600 text-white border-indigo-600 shadow-2xs"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>

                {targetFormat !== "png" && (
                  <div className="space-y-1 pt-1">
                    <div className="flex justify-between text-xs font-bold text-slate-700">
                      <span>Quality Compression</span>
                      <span className="text-indigo-600 font-mono">{Math.round(quality * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0.2"
                      max="1.0"
                      step="0.05"
                      value={quality}
                      onChange={(e) => setQuality(parseFloat(e.target.value))}
                      className="w-full accent-indigo-600 cursor-pointer"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Replace image file input */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer flex items-center gap-1">
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Replace Image</span>
                <input type="file" accept="image/png,image/jpeg,image/webp,application/pdf" onChange={handleFileInput} className="hidden" />
              </label>

              <button
                type="button"
                onClick={handleReset}
                className="text-xs font-bold text-slate-400 hover:text-slate-700 transition"
              >
                Reset All
              </button>
            </div>

          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200/80 flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-xl border border-slate-300 transition cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={!imageSrc || isProcessing || outputSizeBytes > MAX_FILE_SIZE_BYTES}
            onClick={handleSave}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-extrabold text-xs rounded-xl shadow-md transition flex items-center gap-2 cursor-pointer active:scale-95"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>{isProcessing ? "Processing WebP/PNG..." : "Save & Apply Evidence Attachment"}</span>
          </button>
        </div>

      </div>
    </div>
  );
}
