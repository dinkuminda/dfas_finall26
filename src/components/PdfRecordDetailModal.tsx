import React, { useState } from "react";
import {
  X,
  Download,
  Printer,
  FileText,
  Check,
  Shield,
  QrCode,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  Upload,
  Eye,
  Lock,
  Calendar,
  Building2,
  User,
  Fingerprint,
  Paperclip,
  CheckCircle2,
  ExternalLink,
  Edit3,
  Sparkles,
  Layers,
  FolderArchive
} from "lucide-react";
import {
  RecordDetailData,
  AttachmentItem,
  getRecordAttachments,
  generateIcsDossierPdf,
  downloadAttachmentFile,
  downloadAllRecordAttachments,
} from "../utils/pdfGenerator";

interface PdfRecordDetailModalProps {
  record: RecordDetailData;
  title: string;
  defaultShelfNo?: string;
  defaultBoxPrefix?: string;
  defaultServiceProvided?: string;
  onClose: () => void;
  onEdit?: (record: any) => void;
}

export default function PdfRecordDetailModal({
  record,
  title,
  defaultShelfNo = "Shelf A4",
  defaultBoxPrefix = "ERID",
  defaultServiceProvided = "REGISTRATION",
  onClose,
  onEdit,
}: PdfRecordDetailModalProps) {
  const [activeTab, setActiveTab] = useState<"pdf" | "attachments" | "fields">("pdf");
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [previewAttachment, setPreviewAttachment] = useState<AttachmentItem | null>(null);
  const [customAttachments, setCustomAttachments] = useState<AttachmentItem[]>(() =>
    getRecordAttachments(record)
  );

  const cleanModuleTitle = title.replace("Records", "").replace("Record", "").trim();
  const personalId = record.personalIdNo || record.passportNumber || "567383";
  const shelfNo = record.shelfNo || defaultShelfNo;
  const boxNumber = record.boxNumber || `${defaultBoxPrefix}-B1-01`;
  const service = record.serviceProvided || defaultServiceProvided;
  const dateStr = record.date || "2026-07-06";

  const handleZoomIn = () => setZoomLevel((prev) => Math.min(prev + 15, 150));
  const handleZoomOut = () => setZoomLevel((prev) => Math.max(prev - 15, 70));
  const handleResetZoom = () => setZoomLevel(100);

  const handleAddNewAttachment = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const newAtt: AttachmentItem = {
      id: `custom-att-${Date.now()}`,
      title: file.name.replace(/\.[^/.]+$/, ""),
      category: "OFFICER ATTACHMENT",
      fileSize: `${(file.size / 1024).toFixed(1)} KB`,
      fileType: file.type.includes("pdf") ? "PDF" : "PNG",
      uploadDate: new Date().toISOString().split("T")[0],
      previewUrl: URL.createObjectURL(file),
      verified: true,
    };

    setCustomAttachments((prev) => [newAtt, ...prev]);
    alert(`Successfully attached "${file.name}" to this record.`);
    e.target.value = "";
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 z-50 overflow-y-auto">
      <div className="bg-slate-900 rounded-3xl max-w-5xl w-full border border-slate-700/80 shadow-2xl overflow-hidden my-4 flex flex-col max-h-[94vh] animate-in fade-in zoom-in-95 duration-200">
        {/* TOP TOOLBAR & CONTROLS */}
        <div className="px-5 py-3.5 bg-slate-900 border-b border-slate-800 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/20 border border-emerald-500/40 rounded-xl text-emerald-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 bg-emerald-950/90 border border-emerald-800/80 px-2 py-0.5 rounded-full">
                  OFFICIAL PDF DOSSIER
                </span>
                <span className="text-[10px] font-bold text-slate-400 uppercase font-mono">
                  REF: ICS-{personalId}
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-black text-white tracking-tight uppercase truncate max-w-md mt-0.5">
                {record.fullName}
              </h2>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            {/* Download Official PDF */}
            <button
              type="button"
              onClick={() => generateIcsDossierPdf(record, title)}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer active:scale-95"
              title="Download Official Government PDF Dossier"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>

            {/* Print / Save as PDF */}
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 transition flex items-center gap-1.5 cursor-pointer"
              title="Print or Save PDF Document"
            >
              <Printer className="w-3.5 h-3.5 text-slate-300" />
              <span className="hidden md:inline">Print / Export</span>
            </button>

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="p-2 hover:bg-slate-800 rounded-xl text-slate-400 hover:text-white transition cursor-pointer ml-1"
              title="Close Dossier"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* SUB-HEADER: TABS & VIEWER CONTROLS */}
        <div className="px-5 py-2 bg-slate-850 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shrink-0">
          {/* Tabs */}
          <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800 w-fit">
            <button
              type="button"
              onClick={() => setActiveTab("pdf")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition flex items-center gap-1.5 cursor-pointer ${
                activeTab === "pdf"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>PDF Dossier Sheet</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("fields")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition flex items-center gap-1.5 cursor-pointer ${
                activeTab === "fields"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <FolderArchive className="w-3.5 h-3.5" />
              <span>Archival Metadata</span>
            </button>
          </div>

          {/* Zoom & Navigation Controls (for PDF view) */}
          {activeTab === "pdf" && (
            <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
              <span className="text-[11px] text-slate-400 font-mono hidden sm:inline">
                Page 1 of 1 • 100% Verified
              </span>
              <div className="flex items-center gap-1 bg-slate-900 px-2 py-1 rounded-xl border border-slate-800">
                <button
                  type="button"
                  onClick={handleZoomOut}
                  className="p-1 hover:bg-slate-800 rounded text-slate-300 hover:text-white"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleResetZoom}
                  className="px-1.5 py-0.5 text-[11px] font-mono text-slate-300 hover:text-white"
                  title="Reset Zoom"
                >
                  {zoomLevel}%
                </button>
                <button
                  type="button"
                  onClick={handleZoomIn}
                  className="p-1 hover:bg-slate-800 rounded text-slate-300 hover:text-white"
                  title="Zoom In"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* MAIN VIEWER SCROLLING BODY */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-slate-950/60 flex justify-center">
          {/* TAB 1: OFFICIAL PDF DOSSIER SHEET */}
          {activeTab === "pdf" && (
            <div
              style={{
                transform: `scale(${zoomLevel / 100})`,
                transformOrigin: "top center",
                transition: "transform 0.15s ease",
              }}
              className="w-full max-w-3xl bg-white text-slate-900 rounded-sm shadow-2xl border border-slate-300 p-8 sm:p-10 space-y-6 relative select-none font-sans"
            >
              {/* Subtle Document Diagonal Watermark */}
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden opacity-[0.04] z-0">
                <div className="transform -rotate-40 text-7xl font-black uppercase text-slate-900 tracking-widest text-center whitespace-nowrap">
                  ICS OFFICIAL ARCHIVE • GOVERNMENT CONFIDENTIAL
                </div>
              </div>

              {/* PDF HEADER */}
              <div className="relative z-10 border-b-2 border-[#1b8058] pb-4">
                <div className="flex items-start justify-between gap-4">
                  {/* National Emblem / Seal Graphic */}
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-full bg-slate-900 border-2 border-emerald-500 flex items-center justify-center shadow-sm shrink-0">
                      <Shield className="w-7 h-7 text-emerald-400" />
                    </div>
                    <div>
                      <div className="text-[10px] font-black text-slate-500 tracking-widest uppercase">
                        FEDERAL DEMOCRATIC REPUBLIC OF ETHIOPIA
                      </div>
                      <h1 className="text-lg font-black text-[#1b8058] tracking-tight uppercase leading-tight">
                        IMMIGRATION AND CITIZENSHIP SERVICE (ICS)
                      </h1>
                      <div className="text-[9px] font-bold text-slate-600 tracking-wider uppercase">
                        NATIONAL DIGITAL FILE ARCHIVE & EVIDENCE STRUCTURING REGISTRY
                      </div>
                    </div>
                  </div>

                  {/* Document Barcode & Serial */}
                  <div className="text-right shrink-0">
                    <div className="bg-slate-900 text-white font-mono text-[9px] font-bold px-2 py-0.5 rounded tracking-wider inline-block">
                      OFFICIAL DOSSIER
                    </div>
                    <div className="mt-1 font-mono text-[10px] font-black text-slate-800 tracking-wider">
                      *ICS-{personalId}-ARCH*
                    </div>
                    <div className="text-[9px] text-slate-500 font-semibold">
                      Security Level: Classified
                    </div>
                  </div>
                </div>

                {/* Sub-Header Banner */}
                <div className="mt-3 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-500 text-[10px] uppercase block">
                      ARCHIVAL DOSSIER CATEGORY
                    </span>
                    <span className="font-black text-slate-900 uppercase">
                      {cleanModuleTitle} Registry Record
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-slate-500 text-[10px] uppercase block">
                      RECORD INGESTION DATE
                    </span>
                    <span className="font-mono font-bold text-slate-800">{dateStr}</span>
                  </div>
                </div>
              </div>

              {/* SECTION 1: APPLICANT IDENTITY & BIO DATA */}
              <div className="relative z-10 space-y-3">
                <div className="text-[10px] font-black text-[#1b8058] uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-1">
                  <User className="w-3.5 h-3.5" />
                  <span>1. SUBJECT IDENTIFICATION & REGISTRATION PROFILE</span>
                </div>

                <div className="flex flex-col sm:flex-row gap-5 items-start">
                  {/* Photo with Verification Seal */}
                  <div className="w-32 h-40 bg-slate-100 border border-slate-300 rounded-lg p-1.5 flex flex-col justify-between shrink-0 relative overflow-hidden shadow-xs">
                    <div className="w-full h-full bg-slate-200 rounded flex items-center justify-center relative overflow-hidden">
                      <img
                        src="https://images.unsplash.com/photo-1568602471122-7832951cc4c5?auto=format&fit=crop&w=400&q=80"
                        alt={record.fullName}
                        className="w-full h-full object-cover"
                      />
                      {/* Certified stamp on photo */}
                      <div className="absolute inset-x-0 bottom-0 bg-emerald-900/90 text-emerald-200 text-[8px] font-black uppercase text-center py-0.5 tracking-wider">
                        VERIFIED BIOMETRIC
                      </div>
                    </div>
                  </div>

                  {/* Metadata Table Grid */}
                  <div className="flex-1 grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-slate-50 border border-slate-200 rounded p-2">
                      <span className="block text-[9px] font-bold text-slate-500 uppercase">
                        FULL LEGAL NAME
                      </span>
                      <span className="font-black text-slate-900 uppercase">
                        {record.fullName}
                      </span>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded p-2">
                      <span className="block text-[9px] font-bold text-slate-500 uppercase">
                        NATIONALITY / CITIZENSHIP
                      </span>
                      <span className="font-black text-slate-900 uppercase">
                        {record.citizenship || "ETHIOPIA"}
                      </span>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded p-2">
                      <span className="block text-[9px] font-bold text-slate-500 uppercase">
                        PERSONAL ID / PASSPORT NO.
                      </span>
                      <span className="font-mono font-black text-slate-900">
                        {personalId}
                      </span>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded p-2">
                      <span className="block text-[9px] font-bold text-slate-500 uppercase">
                        GENDER / SEX
                      </span>
                      <span className="font-bold text-slate-900">{record.sex || "M"}</span>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded p-2">
                      <span className="block text-[9px] font-bold text-slate-500 uppercase">
                        APPLICATION / REQUEST NO.
                      </span>
                      <span className="font-mono font-bold text-slate-800">
                        {record.requestNumber || "66793"}
                      </span>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded p-2">
                      <span className="block text-[9px] font-bold text-slate-500 uppercase">
                        SERVICE PROVIDED
                      </span>
                      <span className="font-bold text-emerald-800 uppercase">
                        {service}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 2: PHYSICAL ARCHIVAL LOCATION */}
              <div className="relative z-10 space-y-2">
                <div className="text-[10px] font-black text-[#1b8058] uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-1">
                  <FolderArchive className="w-3.5 h-3.5" />
                  <span>2. PHYSICAL ARCHIVE VAULT & SHELF PLACEMENT</span>
                </div>

                <div className="grid grid-cols-4 gap-2 text-xs">
                  <div className="bg-slate-50 border border-slate-200 rounded p-2">
                    <span className="block text-[9px] font-bold text-slate-500 uppercase">
                      SHELF LOCATION
                    </span>
                    <span className="font-black text-slate-900">{shelfNo}</span>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded p-2">
                    <span className="block text-[9px] font-bold text-slate-500 uppercase">
                      BOX NUMBER
                    </span>
                    <span className="font-mono font-black text-slate-900">{boxNumber}</span>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded p-2">
                    <span className="block text-[9px] font-bold text-slate-500 uppercase">
                      VAULT FACILITY
                    </span>
                    <span className="font-bold text-slate-800">Addis Ababa HQ</span>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded p-2">
                    <span className="block text-[9px] font-bold text-slate-500 uppercase">
                      FILE INTEGRITY
                    </span>
                    <span className="font-bold text-emerald-700">Sealed & Intact</span>
                  </div>
                </div>
              </div>

              {/* SECTION 3: VERIFIED DOCUMENT CHECKLIST IN PDF */}
              <div className="relative z-10 space-y-2">
                <div className="text-[10px] font-black text-[#1b8058] uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-1">
                  <Paperclip className="w-3.5 h-3.5" />
                  <span>3. VERIFIED SCANNED ATTACHMENTS & EVIDENCE SUMMARY</span>
                </div>

                <table className="w-full text-left text-xs border-collapse border border-slate-200">
                  <thead className="bg-slate-100 text-[9px] font-black text-slate-700 uppercase tracking-wider">
                    <tr>
                      <th className="p-2 border-b border-slate-200">#</th>
                      <th className="p-2 border-b border-slate-200">DOCUMENT TITLE</th>
                      <th className="p-2 border-b border-slate-200">CATEGORY</th>
                      <th className="p-2 border-b border-slate-200">SIZE</th>
                      <th className="p-2 border-b border-slate-200 text-right">ACTION</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {customAttachments.map((att, idx) => (
                      <tr key={att.id} className="hover:bg-slate-50">
                        <td className="p-2 font-mono font-bold text-slate-500">0{idx + 1}</td>
                        <td className="p-2 font-bold text-slate-900">{att.title}</td>
                        <td className="p-2 text-slate-600 text-[10px]">{att.category}</td>
                        <td className="p-2 font-mono text-slate-500 text-[10px]">{att.fileSize}</td>
                        <td className="p-2 text-right">
                          <button
                            type="button"
                            onClick={() => downloadAttachmentFile(record, att)}
                            className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 px-2 py-0.5 rounded transition cursor-pointer"
                          >
                            <Download className="w-3 h-3" />
                            <span>Download</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* SECTION 4: OFFICIAL STAMP & SIGNATURE */}
              <div className="relative z-10 pt-4 border-t-2 border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                {/* Official Circular Seal */}
                <div className="flex items-center gap-3">
                  <div className="w-20 h-20 rounded-full border-2 border-dashed border-[#1b8058] p-1 flex items-center justify-center text-center">
                    <div className="w-full h-full rounded-full border-2 border-[#1b8058] flex flex-col items-center justify-center p-1 text-[7px] font-black text-[#1b8058] leading-tight">
                      <span>★ ICS ETHIOPIA ★</span>
                      <span>OFFICIAL SEAL</span>
                      <span>AUTHENTIC</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-slate-900">
                      Immigration & Citizenship Service
                    </div>
                    <div className="text-[9px] text-slate-500 font-mono">
                      Verification Key: ICS-SHA-{personalId}-2026
                    </div>
                    <div className="text-[8px] text-slate-400 mt-1">
                      Digital Authentication Signature Applied
                    </div>
                  </div>
                </div>

                {/* QR Code */}
                <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg p-2">
                  <div className="w-12 h-12 bg-white border border-slate-300 flex items-center justify-center">
                    <QrCode className="w-10 h-10 text-slate-900" />
                  </div>
                  <div className="text-left">
                    <div className="text-[9px] font-black text-slate-800 uppercase">
                      VERIFY ONLINE
                    </div>
                    <div className="text-[8px] font-mono text-slate-500">
                      ics.gov.et/verify
                    </div>
                  </div>
                </div>
              </div>

              {/* PDF FOOTER DISCLAIMER */}
              <div className="relative z-10 text-center pt-2 text-[8px] text-slate-400 font-mono border-t border-slate-100">
                CONFIDENTIAL IMMIGRATION RECORD • ISSUED BY AUTHORITY OF IMMIGRATION AND CITIZENSHIP SERVICE • FDRE
              </div>
            </div>
          )}

          {/* TAB 2: DOWNLOADABLE ATTACHMENTS & SCANS EXPLORER */}
          {activeTab === "attachments" && (
            <div className="w-full max-w-4xl space-y-6">
              {/* Attachments Banner */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black text-emerald-400 bg-emerald-950 border border-emerald-800 px-2 py-0.5 rounded-full uppercase tracking-wider">
                      VERIFIED EVIDENCE REPOSITORY
                    </span>
                    <span className="text-xs text-slate-400">
                      {customAttachments.length} Scanned Documents Available
                    </span>
                  </div>
                  <h3 className="text-lg font-black text-white uppercase mt-1">
                    Downloadable Attachments & Evidence
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  {/* Download All Attachments */}
                  <button
                    type="button"
                    onClick={() => downloadAllRecordAttachments(record)}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-xs transition flex items-center gap-2 cursor-pointer active:scale-95"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download All Scans</span>
                  </button>

                  {/* Upload New Attachment */}
                  <label className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-extrabold text-xs rounded-xl border border-slate-700 transition flex items-center gap-2 cursor-pointer">
                    <Upload className="w-4 h-4 text-emerald-400" />
                    <span>Attach New Scan</span>
                    <input
                      type="file"
                      onChange={handleAddNewAttachment}
                      accept=".pdf,.png,.jpg,.jpeg"
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Attachments Cards Grid */}
              {customAttachments.length === 0 ? (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center flex flex-col items-center justify-center">
                  <div className="w-12 h-12 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 mb-3">
                    <Paperclip className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-200 mb-1">No Documents Attached</h4>
                  <p className="text-xs text-slate-400 max-w-sm">
                    Only documents attached during record registration are displayed. No files have been attached to this record.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {customAttachments.map((att, idx) => (
                    <div
                      key={att.id}
                      className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 text-white flex flex-col justify-between shadow-lg transition duration-200 group"
                    >
                      <div>
                        {/* Card Top Title & Badge */}
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-[10px] font-bold font-mono text-emerald-400 uppercase tracking-wider block">
                              {att.category}
                            </span>
                            <h4 className="text-sm font-black text-white uppercase mt-0.5">
                              {att.title}
                            </h4>
                          </div>
                          <span className="px-2 py-0.5 bg-slate-800 text-slate-300 text-[10px] font-mono font-bold rounded-md border border-slate-700">
                            {att.fileSize}
                          </span>
                        </div>

                        {/* Image / Document Scan Preview */}
                        <div className="mt-3.5 w-full h-44 bg-slate-950 rounded-xl overflow-hidden border border-slate-800 relative flex items-center justify-center">
                          {att.previewUrl ? (
                            <img
                              src={att.previewUrl}
                              alt={att.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                            />
                          ) : (
                            <div className="flex flex-col items-center justify-center text-slate-500 gap-1 p-4">
                              <FileText className="w-8 h-8 text-slate-400" />
                              <span className="text-xs font-bold text-slate-300">{att.title}</span>
                            </div>
                          )}
                          <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition duration-200 flex items-center justify-center gap-2">
                            {att.previewUrl && (
                              <button
                                type="button"
                                onClick={() => setPreviewAttachment(att)}
                                className="p-2.5 bg-white/20 hover:bg-white text-white hover:text-slate-900 rounded-xl transition cursor-pointer"
                                title="Preview High-Res Scan"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => downloadAttachmentFile(record, att)}
                              className="p-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl transition cursor-pointer"
                              title="Download Scan Document"
                            >
                              <Download className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Document Details info */}
                        <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400 font-medium">
                          <span>Format: {att.fileType} Document</span>
                          <span className="font-mono">Uploaded: {att.uploadDate}</span>
                        </div>
                      </div>

                      {/* Card Actions Bar */}
                      <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-bold">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          <span>Ready to Download</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => downloadAttachmentFile(record, att)}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer active:scale-95"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download Scan</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: ARCHIVAL METADATA BREAKDOWN */}
          {activeTab === "fields" && (
            <div className="w-full max-w-4xl space-y-6">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-white space-y-5">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div>
                    <h3 className="text-base font-black text-white uppercase">
                      Complete Registry Archive Fields
                    </h3>
                    <p className="text-xs text-slate-400">
                      Raw database attributes and physical storage indexing details
                    </p>
                  </div>
                  <span className="px-3 py-1 bg-emerald-950 border border-emerald-800 text-emerald-400 text-xs font-bold rounded-full uppercase">
                    Status: Verified
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">
                      FULL APPLICANT NAME
                    </span>
                    <span className="text-sm font-black text-white uppercase mt-1 block">
                      {record.fullName}
                    </span>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">
                      NATIONALITY / CITIZENSHIP
                    </span>
                    <span className="text-sm font-black text-white uppercase mt-1 block">
                      {record.citizenship || "ETHIOPIA"}
                    </span>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">
                      PERSONAL ID / PASSPORT NO
                    </span>
                    <span className="text-sm font-mono font-black text-white mt-1 block">
                      {personalId}
                    </span>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">
                      SHELF LOCATION
                    </span>
                    <span className="text-sm font-bold text-white mt-1 block">
                      {shelfNo}
                    </span>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">
                      BOX NUMBER
                    </span>
                    <span className="text-sm font-mono font-bold text-white mt-1 block">
                      {boxNumber}
                    </span>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">
                      SERVICE PROVIDED
                    </span>
                    <span className="text-sm font-bold text-emerald-400 uppercase mt-1 block">
                      {service}
                    </span>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">
                      REQUEST REF NUMBER
                    </span>
                    <span className="text-sm font-mono font-bold text-white mt-1 block">
                      {record.requestNumber || "66793"}
                    </span>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">
                      REGISTRATION DATE
                    </span>
                    <span className="text-sm font-mono font-bold text-white mt-1 block">
                      {dateStr}
                    </span>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">
                      ATTACHMENT COUNT
                    </span>
                    <span className="text-sm font-bold text-emerald-400 mt-1 block">
                      {customAttachments.length} Scanned Documents
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* MODAL FOOTER */}
        <div className="px-6 py-4 bg-slate-900 border-t border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            {onEdit && (
              <button
                type="button"
                onClick={() => {
                  const targetRec = record.rawRecord || record;
                  onClose();
                  onEdit(targetRec);
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Record</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => generateIcsDossierPdf(record, title)}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Official PDF Dossier</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-bold text-xs rounded-xl border border-slate-700 transition cursor-pointer"
          >
            Close Viewer
          </button>
        </div>
      </div>

      {/* High-Resolution Scan Preview Lightbox */}
      {previewAttachment && (
        <div className="fixed inset-0 bg-slate-950/90 z-60 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full p-4 space-y-3">
            <div className="flex items-center justify-between text-white">
              <h4 className="text-sm font-black uppercase">
                {previewAttachment.title} ({previewAttachment.fileSize})
              </h4>
              <button
                type="button"
                onClick={() => setPreviewAttachment(null)}
                className="p-1 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-slate-950 rounded-xl overflow-hidden border border-slate-800 h-96 flex items-center justify-center">
              <img
                src={previewAttachment.previewUrl}
                alt={previewAttachment.title}
                className="max-h-full object-contain"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => downloadAttachmentFile(record, previewAttachment)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download Attachment</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewAttachment(null)}
                className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
