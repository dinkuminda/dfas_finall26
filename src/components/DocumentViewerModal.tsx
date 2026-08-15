import React, { useState, useRef, useEffect } from "react";
import {
  X,
  RotateCw,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Download,
  Printer,
  Maximize2,
  Minimize2,
  RefreshCw,
  Eye,
  FileText,
  Check,
} from "lucide-react";

interface DocumentViewerModalProps {
  isOpen: boolean;
  title: string;
  imageSrc?: string;
  fileName?: string;
  fileSize?: string;
  fileType?: string;
  recordName?: string;
  onClose: () => void;
  onDownload?: () => void;
}

export default function DocumentViewerModal({
  isOpen,
  title,
  imageSrc,
  fileName,
  fileSize,
  fileType,
  recordName,
  onClose,
  onDownload,
}: DocumentViewerModalProps) {
  const [zoom, setZoom] = useState<number>(100);
  const [rotation, setRotation] = useState<number>(0);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Reset state whenever a new document is opened
  useEffect(() => {
    if (isOpen) {
      setZoom(100);
      setRotation(0);
      setPan({ x: 0, y: 0 });
    }
  }, [isOpen, imageSrc]);

  // Handle keyboard shortcuts
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "+" || e.key === "=") {
        setZoom((prev) => Math.min(prev + 20, 300));
      } else if (e.key === "-" || e.key === "_") {
        setZoom((prev) => Math.max(prev - 20, 40));
      } else if (e.key === "r" || e.key === "R") {
        setRotation((prev) => (prev + 90) % 360);
      } else if (e.key === "0") {
        setZoom(100);
        setRotation(0);
        setPan({ x: 0, y: 0 });
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 25, 300));
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 25, 40));
  const handleRotateCw = () => setRotation((prev) => (prev + 90) % 360);
  const handleRotateCcw = () => setRotation((prev) => (prev - 90 + 360) % 360);
  const handleReset = () => {
    setZoom(100);
    setRotation(0);
    setPan({ x: 0, y: 0 });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoom > 100) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && zoom > 100) {
      setPan({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleDownloadFile = () => {
    if (onDownload) {
      onDownload();
      return;
    }
    if (imageSrc) {
      const a = document.createElement("a");
      a.href = imageSrc;
      a.download = fileName || `${(recordName || "Applicant").replace(/\s+/g, "_")}_${title.replace(/\s+/g, "_")}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const handlePrint = () => {
    if (!imageSrc) return;
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    printWindow.document.write(`
      <html>
        <head>
          <title>${title} - ${recordName || "Evidence Document"}</title>
          <style>
            body { margin: 0; display: flex; align-items: center; justify-content: center; height: 100vh; background: #fff; }
            img { max-width: 100%; max-height: 100vh; object-fit: contain; }
          </style>
        </head>
        <body>
          <img src="${imageSrc}" onload="window.print();window.close();" />
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div
      className="fixed inset-0 z-60 bg-slate-950/85 backdrop-blur-md flex flex-col items-center justify-center p-2 sm:p-4 select-none animate-in fade-in duration-200"
      onMouseUp={handleMouseUp}
    >
      {/* FLOATING TOP TOOLBAR (MATCHING SCREENSHOT 3) */}
      <div className="relative z-70 mb-3 flex items-center justify-center">
        <div className="flex items-center gap-1.5 sm:gap-2 p-1.5 bg-[#0e3b79]/95 border border-blue-400/40 rounded-full shadow-2xl backdrop-blur-md">
          
          {/* Header Title Pill in Toolbar */}
          <div className="px-4 py-1.5 text-white font-bold text-xs sm:text-sm tracking-tight border-r border-blue-400/30 mr-1 flex items-center gap-1.5">
            <Eye className="w-4 h-4 text-cyan-300" />
            <span className="truncate max-w-[180px] sm:max-w-[280px]">{title}</span>
          </div>

          {/* 1. ROTATE COUNTER-CLOCKWISE (↺) */}
          <button
            type="button"
            onClick={handleRotateCcw}
            className="w-10 h-10 rounded-full bg-[#104f96] hover:bg-[#1a62b8] active:scale-95 text-white flex items-center justify-center transition shadow-md border border-white/20 cursor-pointer"
            title="Rotate Left / Counter-Clockwise 90° (R)"
          >
            <RotateCcw className="w-5 h-5 stroke-[2.2]" />
          </button>

          {/* 2. ROTATE CLOCKWISE (↻) */}
          <button
            type="button"
            onClick={handleRotateCw}
            className="w-10 h-10 rounded-full bg-[#104f96] hover:bg-[#1a62b8] active:scale-95 text-white flex items-center justify-center transition shadow-md border border-white/20 cursor-pointer"
            title="Rotate Right / Clockwise 90° (R)"
          >
            <RotateCw className="w-5 h-5 stroke-[2.2]" />
          </button>

          {/* 3. ZOOM OUT (🔍-) */}
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={zoom <= 40}
            className="w-10 h-10 rounded-full bg-[#104f96] hover:bg-[#1a62b8] disabled:opacity-50 active:scale-95 text-white flex items-center justify-center transition shadow-md border border-white/20 cursor-pointer"
            title="Zoom Out (-)"
          >
            <ZoomOut className="w-5 h-5 stroke-[2.2]" />
          </button>

          {/* 4. ZOOM IN (🔍+) */}
          <button
            type="button"
            onClick={handleZoomIn}
            disabled={zoom >= 300}
            className="w-10 h-10 rounded-full bg-[#104f96] hover:bg-[#1a62b8] disabled:opacity-50 active:scale-95 text-white flex items-center justify-center transition shadow-md border border-white/20 cursor-pointer"
            title="Zoom In (+)"
          >
            <ZoomIn className="w-5 h-5 stroke-[2.2]" />
          </button>

          {/* 5. CLOSE (✕) */}
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-[#104f96] hover:bg-red-600 active:scale-95 text-white flex items-center justify-center transition shadow-md border border-white/20 cursor-pointer ml-1"
            title="Close Viewer (Esc)"
          >
            <X className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>
      </div>

      {/* DOCUMENT CANVAS / STAGE */}
      <div
        className="relative flex-1 w-full max-w-5xl bg-slate-900/90 rounded-3xl border border-slate-700/80 shadow-2xl overflow-hidden flex items-center justify-center p-4 cursor-grab active:cursor-grabbing"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
      >
        {imageSrc ? (
          <div
            className="transition-transform duration-150 ease-out origin-center flex items-center justify-center"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) rotate(${rotation}deg) scale(${zoom / 100})`,
            }}
          >
            <img
              src={imageSrc}
              alt={title}
              draggable={false}
              className="max-h-[75vh] max-w-[85vw] object-contain rounded-xl shadow-2xl select-none"
            />
          </div>
        ) : (
          <div className="text-center text-slate-400 p-8">
            <FileText className="w-12 h-12 mx-auto mb-3 text-slate-500" />
            <p className="text-sm font-semibold">No visual document stream available.</p>
          </div>
        )}

        {/* BOTTOM HUD / STATUS CONTROLS */}
        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between pointer-events-none">
          <div className="flex items-center gap-2 pointer-events-auto">
            <span className="px-3 py-1 bg-slate-950/80 border border-slate-700/80 text-white font-mono text-xs font-bold rounded-xl shadow-md backdrop-blur-xs">
              Zoom: {zoom}%
            </span>
            {rotation !== 0 && (
              <span className="px-3 py-1 bg-blue-950/80 border border-blue-700/80 text-blue-300 font-mono text-xs font-bold rounded-xl shadow-md backdrop-blur-xs">
                {rotation}°
              </span>
            )}
            {(zoom !== 100 || rotation !== 0 || pan.x !== 0 || pan.y !== 0) && (
              <button
                type="button"
                onClick={handleReset}
                className="px-3 py-1 bg-slate-800/90 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl border border-slate-600 transition flex items-center gap-1 cursor-pointer active:scale-95"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Reset View</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 pointer-events-auto">
            <button
              type="button"
              onClick={handlePrint}
              className="px-3.5 py-1.5 bg-slate-800/90 hover:bg-slate-700 text-white text-xs font-bold rounded-xl border border-slate-600 shadow-md backdrop-blur-xs flex items-center gap-1.5 transition cursor-pointer active:scale-95"
              title="Print Document"
            >
              <Printer className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Print</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadFile}
              className="px-3.5 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold rounded-xl shadow-md backdrop-blur-xs flex items-center gap-1.5 transition cursor-pointer active:scale-95"
              title="Download High-Resolution Document"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
