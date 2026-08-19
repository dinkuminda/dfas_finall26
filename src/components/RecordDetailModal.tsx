import React, { useState, useEffect, useRef } from "react";
import {
  X,
  Download,
  Printer,
  FileText,
  Check,
  Edit3,
  Trash2,
  Upload,
  FileCheck,
  File,
  Eye,
  Crop,
  Plus,
  AlertCircle,
  Clock,
  ShieldCheck,
  FolderArchive,
  Layers,
  MapPin,
  FileSpreadsheet,
  CheckCircle2,
  Send,
  Loader2,
  Paperclip,
  RefreshCw,
  UploadCloud,
} from "lucide-react";
import {
  RecordDetailData,
  generateIcsDossierPdf,
  downloadAttachmentFile,
} from "../utils/pdfGenerator";
import ImageEditorModal from "./ImageEditorModal";
import DocumentViewerModal from "./DocumentViewerModal";
import {
  validateFileMagicBytes,
  computeClientSha256,
  MAX_FILE_SIZE_BYTES,
} from "../utils/imageValidation";

interface RecordDetailModalProps {
  record: RecordDetailData;
  title: string;
  defaultShelfNo?: string;
  defaultBoxPrefix?: string;
  defaultServiceProvided?: string;
  onClose: () => void;
  onEdit?: (record: any) => void;
  onDelete?: (record: any) => void;
  onRefreshAttachments?: () => void;
}

export interface AttachmentRow {
  id: string;
  category: string;
  docType: string;
  status: "Uploaded" | "Not Provided";
  fileName?: string;
  fileType?: string;
  fileSize?: string;
  fileData?: string;
  uploadDate?: string;
  sha256Hash?: string;
  isPassportScan?: boolean;
}

export default function RecordDetailModal({
  record,
  title,
  defaultShelfNo = "VS-B1",
  defaultBoxPrefix = "VS",
  defaultServiceProvided = "Standard Entry Visa",
  onClose,
  onEdit,
  onDelete,
  onRefreshAttachments,
}: RecordDetailModalProps) {
  const cleanModuleTitle = title.replace("Records", "").replace("Record", "").trim();

  // Extract module name key
  const titleLower = title.toLowerCase();
  const moduleKey = titleLower.includes("cancellation")
    ? "residence_cancellation"
    : titleLower.includes("eritrean")
    ? "eritrean"
    : titleLower.includes("yellow")
    ? "yellow_card"
    : titleLower.includes("visa")
    ? "visas"
    : titleLower.includes("eoid") || titleLower.includes("origin")
    ? "eoid"
    : titleLower.includes("alien")
    ? "alien_passport"
    : titleLower.includes("residence")
    ? "residence"
    : titleLower.includes("etd") || titleLower.includes("travel")
    ? "etd"
    : "visas";

  // Extract raw and fallback fields
  const raw = record.rawRecord || record;
  const fullName = (record.fullName || raw.fullName || "LEE DONG HUN").trim();
  const personalIdNo = record.personalIdNo || raw.personalIdNo || raw.pid || "PID-90482110";
  const passportNumber = record.passportNumber || raw.passportNumber || record.personalIdNo || "M366K6260";
  const requestNumber = record.requestNumber || raw.requestNumber || "REQ-2026-88392";
  const citizenship = (record.citizenship || raw.citizenship || raw.nationality || "KOREA, SOUTH").toUpperCase();
  const gender = record.sex === "M" || record.sex === "Male" ? "Male (M)" : record.sex === "F" || record.sex === "Female" ? "Female (F)" : "Male (M)";
  const dateOfRecord = record.date || raw.issueDate || raw.dateOfRecord || "August 12, 2026";
  const visaType = raw.visaType || raw.category || "Business";
  const serviceProvided = record.serviceProvided || defaultServiceProvided || "Standard Entry Visa";

  // Location & Physical Archival metadata
  const shelfNo = record.shelfNo || raw.shelfNo || (moduleKey === "visas" ? "VS-B1" : defaultShelfNo);
  const boxNumber = record.boxNumber || raw.boxNumber || (moduleKey === "visas" ? "VS-B1-02" : `${defaultBoxPrefix}-B1-02`);
  const physicalLocationId = raw.physicalLocationId || boxNumber;
  const boxCapacity = raw.boxCapacity || "2 / 50 (4% full)";
  const allocationSlot = raw.allocationSlot || boxNumber;
  const archiveStatus = raw.archiveStatus || "Editable";

  // Initialize attached documents - strictly only view what was attached during record adding
  const getInitialSlots = (): AttachmentRow[] => {
    const existingRaw: any[] = raw.attachments || (record as any).attachments || (record as any).attachedDocuments || [];
    const initialList: AttachmentRow[] = [];

    if (existingRaw && Array.isArray(existingRaw) && existingRaw.length > 0) {
      existingRaw.forEach((ex: any, idx: number) => {
        if (!ex) return;
        // Only include if it was actually attached/uploaded during record adding
        if (ex.status === "Uploaded" || ex.fileData || ex.fileName) {
          const docType = ex.docType || ex.title || "Supporting Document";
          initialList.push({
            id: ex.id || `doc-${idx}`,
            category: ex.category || "APPLICANT",
            docType: docType,
            status: "Uploaded",
            fileName: ex.fileName || `${docType.replace(/[/\\?%*:|"<>]/g, "_").replace(/\s+/g, "_")}.png`,
            fileType: ex.fileType || "image/png",
            fileSize: ex.fileSize || "185.0 KB",
            fileData: ex.fileData || "",
            sha256Hash: ex.sha256Hash,
            uploadDate: ex.uploadDate || (ex.createdAt ? new Date(ex.createdAt).toISOString().split("T")[0] : dateOfRecord),
          });
        }
      });
    }

    return initialList;
  };

  const [attachmentsList, setAttachmentsList] = useState<AttachmentRow[]>(getInitialSlots);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [replacingIndex, setReplacingIndex] = useState<number | null>(null);

  const newDocInputRef = useRef<HTMLInputElement>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);

  // Lightbox Modal state
  const [viewingDocument, setViewingDocument] = useState<{
    src: string;
    title: string;
    fileName?: string;
    fileSize?: string;
    fileType?: string;
  } | null>(null);

  // Image Editor / Transformer state
  const [editorSlotIndex, setEditorSlotIndex] = useState<number | null>(null);
  const [editorDocTitle, setEditorDocTitle] = useState<string>("");
  const [editorInitialImage, setEditorInitialImage] = useState<string | null>(null);

  // Sync with DB attachments on load
  useEffect(() => {
    const targetId = record.id || raw.id;
    const pid = personalIdNo || raw.personalIdNo;
    const pass = passportNumber || raw.passportNumber;

    const params = new URLSearchParams();
    if (targetId) params.append("recordId", String(targetId));
    if (pid) params.append("personalIdNo", String(pid));
    if (pass) params.append("passportNumber", String(pass));

    fetch(`/api/attachments?${params.toString()}`)
      .then((res) => (res.ok ? res.json() : []))
      .then((dbAtts) => {
        if (Array.isArray(dbAtts) && dbAtts.length > 0) {
          const uploadedDbAtts: AttachmentRow[] = dbAtts
            .filter((da: any) => da && (da.fileData || da.fileName || da.status === "Uploaded"))
            .map((da: any, idx: number) => {
              const docType = da.docType || "Supporting Document";
              return {
                id: da.id || `db-att-${idx}`,
                category: da.category || "APPLICANT",
                docType: docType,
                status: "Uploaded" as const,
                fileName: da.fileName || `${docType.replace(/[/\\?%*:|"<>]/g, "_").replace(/\s+/g, "_")}.png`,
                fileType: da.fileType || "image/png",
                fileSize: da.fileSize || "185.0 KB",
                fileData: da.fileData || "",
                sha256Hash: da.sha256Hash,
                uploadDate: da.createdAt ? new Date(da.createdAt).toISOString().split("T")[0] : dateOfRecord,
              };
            })
            .filter(Boolean) as AttachmentRow[];

          if (uploadedDbAtts.length > 0) {
            setAttachmentsList(uploadedDbAtts);
          }
        }
      })
      .catch(() => {});
  }, [record.id, raw.id, personalIdNo, passportNumber]);

  // Persist updated attachment array to PostgreSQL
  const syncAttachmentsToDb = async (updatedList: AttachmentRow[], successMsg?: string) => {
    const targetId = record.id || raw.id;
    if (!targetId) return;

    try {
      await fetch("/api/attachments/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recordId: String(targetId),
          module: moduleKey,
          attachments: updatedList,
        }),
      });

      if (successMsg) {
        setSubmitSuccess(successMsg);
      }
      if (onRefreshAttachments) {
        onRefreshAttachments();
      }
    } catch (err: any) {
      console.error("Error synchronizing attachments with DB:", err);
      setUploadError("Could not sync attachments to database.");
    }
  };

  // Handle uploading a new document attachment with validation
  const handleAddNewDocument = async (file: File, customDocName?: string) => {
    setUploadError(null);
    setSubmitSuccess(null);

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setUploadError(`File is too large (${(file.size / (1024 * 1024)).toFixed(1)}MB). Maximum allowed is 5MB.`);
      return;
    }

    const isValidFormat = await validateFileMagicBytes(file);
    if (!isValidFormat) {
      setUploadError("Invalid file format. Only authentic JPG, PNG, WEBP, and PDF documents are permitted.");
      return;
    }

    const sha256 = await computeClientSha256(file);
    const sizeStr = `${(file.size / 1024).toFixed(1)} KB`;
    const docName = customDocName || file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ") || "Supporting Document";

    const reader = new FileReader();
    reader.onload = async (e) => {
      const dataUrl = e.target?.result as string;
      const newAttachment: AttachmentRow = {
        id: `att-${Date.now()}`,
        category: "APPLICANT",
        docType: docName,
        status: "Uploaded",
        fileName: file.name,
        fileType: file.type || "application/octet-stream",
        fileSize: sizeStr,
        fileData: dataUrl,
        sha256Hash: sha256,
        uploadDate: new Date().toISOString().split("T")[0],
      };

      const updated = [...attachmentsList, newAttachment];
      setAttachmentsList(updated);
      await syncAttachmentsToDb(updated, `Successfully attached document: "${file.name}"`);
    };
    reader.readAsDataURL(file);
  };

  // Trigger file replacement for a specific document slot
  const handleTriggerReplace = (index: number) => {
    setReplacingIndex(index);
    if (replaceInputRef.current) {
      replaceInputRef.current.value = "";
      replaceInputRef.current.click();
    }
  };

  // Handle file replacement execution
  const handleFileReplaced = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || replacingIndex === null) return;

    setUploadError(null);
    setSubmitSuccess(null);

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setUploadError(`Replacement file too large (${(file.size / (1024 * 1024)).toFixed(1)}MB). Limit: 5MB.`);
      return;
    }

    const isValidFormat = await validateFileMagicBytes(file);
    if (!isValidFormat) {
      setUploadError("Invalid replacement file format. Allowed: JPG, PNG, WEBP, and PDF.");
      return;
    }

    const sha256 = await computeClientSha256(file);
    const sizeStr = `${(file.size / 1024).toFixed(1)} KB`;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const dataUrl = event.target?.result as string;
      const targetSlot = attachmentsList[replacingIndex];

      const replacedAttachment: AttachmentRow = {
        ...targetSlot,
        status: "Uploaded",
        fileName: file.name,
        fileType: file.type || "image/png",
        fileSize: sizeStr,
        fileData: dataUrl,
        sha256Hash: sha256,
        uploadDate: new Date().toISOString().split("T")[0],
      };

      const updated = [...attachmentsList];
      updated[replacingIndex] = replacedAttachment;
      setAttachmentsList(updated);
      setReplacingIndex(null);

      await syncAttachmentsToDb(updated, `Document "${targetSlot.docType}" replaced with "${file.name}"`);
    };
    reader.readAsDataURL(file);
  };

  // Open image editor for specific slot
  const handleOpenImageEditor = (index: number) => {
    const slot = attachmentsList[index];
    const initialImg = slot.fileData || null;
    if (!initialImg) {
      alert("No image data available for this document. Please upload a scan first.");
      return;
    }
    setEditorSlotIndex(index);
    setEditorDocTitle(slot.docType || "Evidence Document");
    setEditorInitialImage(initialImg);
  };

  // Save result from image editor
  const handleSaveEditedImage = async (result: {
    dataUrl: string;
    blob: Blob;
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    sha256Hash: string;
    format: "webp" | "png" | "jpeg";
  }) => {
    if (editorSlotIndex === null) return;

    const updated = [...attachmentsList];
    updated[editorSlotIndex] = {
      ...updated[editorSlotIndex],
      status: "Uploaded",
      fileName: result.fileName,
      fileType: result.mimeType,
      fileSize: `${(result.sizeBytes / 1024).toFixed(1)} KB`,
      fileData: result.dataUrl,
      sha256Hash: result.sha256Hash,
      uploadDate: new Date().toISOString().split("T")[0],
    };

    setAttachmentsList(updated);
    setEditorSlotIndex(null);
    await syncAttachmentsToDb(updated, `Edited scan for "${updated[editorSlotIndex]?.docType}" saved.`);
  };

  // Handle deleting an attachment
  const handleDeleteAttachment = async (index: number) => {
    const removedDoc = attachmentsList[index];
    const updated = attachmentsList.filter((_, i) => i !== index);
    setAttachmentsList(updated);
    await syncAttachmentsToDb(updated, `Attachment "${removedDoc?.docType || removedDoc?.fileName}" removed.`);
  };

  // Handle downloading document
  const handleDownloadSlot = (slot: AttachmentRow) => {
    const dataToDownload = slot.fileData || "";
    if (dataToDownload && dataToDownload.startsWith("data:")) {
      const a = document.createElement("a");
      a.href = dataToDownload;
      a.download = slot.fileName || `${fullName.replace(/\s+/g, "_")}_${slot.docType.replace(/\s+/g, "_")}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } else {
      downloadAttachmentFile(record, {
        id: slot.id,
        title: slot.docType,
        category: slot.category,
        fileSize: slot.fileSize || "148.5 KB",
        fileType: (slot.fileType || "PNG").toUpperCase().includes("PDF") ? "PDF" : "PNG",
        uploadDate: slot.uploadDate || dateOfRecord,
        previewUrl: slot.fileData || "",
        verified: true,
      });
    }
  };

  // Submit record and attachments
  const handleSubmit = async () => {
    setIsSubmitting(true);
    setUploadError(null);
    setSubmitSuccess(null);

    try {
      const targetId = record.id || raw.id;
      if (targetId) {
        await fetch("/api/attachments/batch", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            recordId: String(targetId),
            module: moduleKey,
            attachments: attachmentsList,
          }),
        });
      }

      setSubmitSuccess("Record dossier and attached documents submitted successfully!");
      
      // Notify parent if onEdit is provided
      if (onEdit) {
        const targetRec = record.rawRecord || record;
        onEdit({ ...targetRec, attachments: attachmentsList });
      }

      if (onRefreshAttachments) {
        onRefreshAttachments();
      }

      setTimeout(() => {
        setIsSubmitting(false);
      }, 500);
    } catch (err: any) {
      setUploadError(err.message || "Failed to submit record updates.");
      setIsSubmitting(false);
    }
  };

  // Strictly filter only attached documents (uploaded with fileData or fileName)
  const attachedDocuments = attachmentsList.filter(
    (slot) => slot.status === "Uploaded" || !!slot.fileData || !!slot.fileName
  );

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-2xl sm:rounded-3xl max-w-5xl w-full border border-slate-200 shadow-2xl overflow-hidden my-4 sm:my-6 flex flex-col max-h-[94vh] animate-in fade-in zoom-in-95 duration-200 text-left">
        
        {/* ========================================================================= */}
        {/* HEADER BAR: RECORD DETAIL VIEW — [MODULE] REGISTRY  [ Submit ] [ Edit ] [ Export ] */}
        {/* ========================================================================= */}
        <div className="px-5 sm:px-8 py-4 bg-white border-b border-slate-200 flex items-center justify-between flex-wrap gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-50 border border-blue-200/80 rounded-xl text-blue-700">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-800 tracking-tight uppercase">
                RECORD DETAIL VIEW — {cleanModuleTitle.toUpperCase()} REGISTRY
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* PRINT DETAIL BUTTON IN HEADER */}
            <button
              type="button"
              onClick={() => {
                generateIcsDossierPdf(record, title);
              }}
              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer active:scale-95"
              title="Print / Export Record Detail"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Detail</span>
            </button>

            {onEdit && (
              <button
                type="button"
                onClick={() => {
                  const targetRec = record.rawRecord || record;
                  onClose();
                  onEdit({ ...targetRec, attachments: attachmentsList });
                }}
                className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 shadow-xs transition flex items-center gap-1.5 cursor-pointer active:scale-95"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Record</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => generateIcsDossierPdf(record, title)}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer active:scale-95"
              title="Export Official PDF Dossier"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 hover:bg-slate-100 rounded-xl text-slate-400 hover:text-slate-700 transition cursor-pointer ml-1"
              title="Close Modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SCROLLABLE MODAL BODY                                                     */}
        {/* ========================================================================= */}
        <div className="p-5 sm:p-7 space-y-6 overflow-y-auto bg-slate-50/40">

          {submitSuccess && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-bold flex items-center justify-between gap-2.5 shadow-xs animate-in fade-in">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{submitSuccess}</span>
              </div>
              <button
                type="button"
                onClick={() => setSubmitSuccess(null)}
                className="text-emerald-700 hover:text-emerald-900 text-[11px] font-semibold cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {uploadError && (
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-xs font-bold flex items-center gap-2.5 shadow-xs">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
              <span>{uploadError}</span>
            </div>
          )}

          {/* ------------------------------------------------------------------------- */}
          {/* SECTION 1: REGISTRY & ARCHIVE METADATA                                    */}
          {/* ------------------------------------------------------------------------- */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
            <div className="px-5 py-2.5 bg-slate-50/90 border-b border-slate-200 flex items-center gap-2">
              <FolderArchive className="w-4 h-4 text-slate-600" />
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                REGISTRY & ARCHIVE METADATA
              </h3>
            </div>
            
            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-6 text-xs">
              <div>
                <span className="text-slate-400 font-medium">Physical Location ID:</span>{" "}
                <span className="font-bold text-slate-800 font-mono ml-1">{physicalLocationId}</span>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Shelf Number:</span>{" "}
                <span className="font-bold text-slate-800 font-mono ml-1">{shelfNo}</span>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Box Number:</span>{" "}
                <span className="font-bold text-slate-800 font-mono ml-1">{boxNumber}</span>
              </div>

              <div>
                <span className="text-slate-400 font-medium">Box Capacity:</span>{" "}
                <span className="font-bold text-slate-800 ml-1">{boxCapacity}</span>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Allocation Slot:</span>{" "}
                <span className="font-bold text-slate-800 font-mono ml-1">{allocationSlot}</span>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Status:</span>{" "}
                <span className="inline-flex items-center gap-1 font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/80 ml-1">
                  <Check className="w-3 h-3 stroke-[3]" />
                  {archiveStatus}
                </span>
              </div>
            </div>
          </div>

          {/* ------------------------------------------------------------------------- */}
          {/* SECTION 2: APPLICANT BIODATA & SPECIFICATIONS                             */}
          {/* ------------------------------------------------------------------------- */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
            <div className="px-5 py-2.5 bg-slate-50/90 border-b border-slate-200 flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-blue-600" />
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                  APPLICANT BIODATA & {cleanModuleTitle.toUpperCase()} SPECIFICATIONS
                </h3>
              </div>
            </div>

            <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-10 text-xs">
              {/* Column 1 */}
              <div className="space-y-3.5">
                {raw.eoidNumber && (
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-slate-400 font-medium">EOID / Yellow Card No:</span>
                    <span className="font-extrabold text-amber-700 font-mono tracking-tight">{raw.eoidNumber}</span>
                  </div>
                )}
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-400 font-medium">Personal ID No:</span>
                  <span className="font-bold text-blue-600 font-mono tracking-tight">{personalIdNo}</span>
                </div>
                {(raw.firstName || record.firstName || raw.lastName || record.lastName) && (
                  <>
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <span className="text-slate-400 font-medium">First Name:</span>
                      <span className="font-bold text-slate-800 uppercase tracking-tight">{raw.firstName || record.firstName || "—"}</span>
                    </div>
                    {(raw.middleName || record.middleName) && (
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <span className="text-slate-400 font-medium">Middle Name:</span>
                        <span className="font-bold text-slate-800 uppercase tracking-tight">{raw.middleName || record.middleName}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <span className="text-slate-400 font-medium">Last Name:</span>
                      <span className="font-bold text-slate-800 uppercase tracking-tight">{raw.lastName || record.lastName || "—"}</span>
                    </div>
                  </>
                )}
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-400 font-medium">Full Name:</span>
                  <span className="font-black text-slate-900 uppercase tracking-tight">{fullName}</span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-400 font-medium">Gender:</span>
                  <span className="font-bold text-slate-800">{gender}</span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-400 font-medium">Citizenship:</span>
                  <span className="font-bold text-slate-800 uppercase">{citizenship}</span>
                </div>
                {(raw.nationality || record.nationality) && (
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-slate-400 font-medium">Nationality:</span>
                    <span className="font-bold text-slate-800 uppercase">{raw.nationality || record.nationality}</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 font-medium">Service Provided:</span>
                  <span className="font-bold text-emerald-700">{serviceProvided}</span>
                </div>
              </div>

              {/* Column 2 */}
              <div className="space-y-3.5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-400 font-medium">{moduleKey === "visas" ? "Visa Type:" : moduleKey === "etd" ? "ETD Type:" : moduleKey === "eoid" ? "EOID Type:" : "Category:"}</span>
                  <span className="font-bold text-slate-800">{moduleKey === "etd" ? (raw.etdType || record.etdType || "RRS") : moduleKey === "eoid" ? (raw.eoidType || record.eoidType || "Normal EOID") : visaType}</span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-400 font-medium">Request/Ref No:</span>
                  <span className="font-bold text-slate-800 font-mono">{requestNumber}</span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-400 font-medium">Date of Record:</span>
                  <span className="font-bold text-slate-800">{dateOfRecord}</span>
                </div>
                {(raw.issueDate || record.issueDate) && (
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-slate-400 font-medium">Issue Date:</span>
                    <span className="font-bold text-slate-800">{raw.issueDate || record.issueDate}</span>
                  </div>
                )}
                {(raw.organization || record.organization) && (
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-slate-400 font-medium">Organization / Sponsor:</span>
                    <span className="font-bold text-slate-800">{raw.organization || record.organization}</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 font-medium">Passport Number:</span>
                  <span className="font-bold text-slate-800 font-mono tracking-tight">{passportNumber}</span>
                </div>
              </div>
            </div>

            {/* Additional Remarks & Notes */}
            {(raw.remarks || raw.notes || record.remarks || record.notes) && (
              <div className="px-5 pb-5 pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {(raw.remarks || record.remarks) && (
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                    <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">Remarks:</span>
                    <p className="text-slate-700 font-medium">{raw.remarks || record.remarks}</p>
                  </div>
                )}
                {(raw.notes || record.notes) && (
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                    <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">Archival Notes:</span>
                    <p className="text-slate-700 font-medium">{raw.notes || record.notes}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* GUARDIAN & DEPENDENT RELATIONSHIP SECTION (FOR UNDERAGE EOID) */}
          {(raw.guardianFullName || record.guardianFullName || (record.eoidType && String(record.eoidType).toLowerCase().includes("underage"))) && (
            <div className="bg-amber-50/70 rounded-2xl border border-amber-200/90 shadow-xs overflow-hidden">
              <div className="px-5 py-2.5 bg-amber-100/60 border-b border-amber-200/80 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-700" />
                  <h3 className="text-xs font-black uppercase tracking-wider text-amber-900">
                    GUARDIAN & DEPENDENT RELATIONSHIP
                  </h3>
                </div>
                <span className="text-[10px] font-extrabold bg-amber-200/80 text-amber-900 px-2.5 py-0.5 rounded-full border border-amber-300/60">
                  Underage Minor Dependent
                </span>
              </div>
              <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-amber-800/80 font-bold block">Guardian Full Name:</span>
                  <span className="font-extrabold text-amber-950 uppercase">{raw.guardianFullName || record.guardianFullName || "Hans Mueller"}</span>
                </div>
                <div>
                  <span className="text-amber-800/80 font-bold block">Guardian Passport / ID:</span>
                  <span className="font-extrabold text-amber-950 font-mono">{raw.guardianPassportNumber || record.guardianPassportNumber || "DE449102"}</span>
                </div>
                <div>
                  <span className="text-amber-800/80 font-bold block">Guardian Relationship:</span>
                  <span className="font-extrabold text-amber-950">{raw.guardianRelationship || record.guardianRelationship || "Father"}</span>
                </div>
                {(raw.dob || record.dob) && (
                  <div>
                    <span className="text-amber-800/80 font-bold block">Minor's Date of Birth (DOB):</span>
                    <span className="font-extrabold text-amber-950 font-mono">{raw.dob || record.dob}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ------------------------------------------------------------------------- */}
          {/* SECTION 3: ATTACHED DOCUMENTS & VERIFIED EVIDENCE (ONLY ATTACHED DOCS)    */}
          {/* ------------------------------------------------------------------------- */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
            <div className="px-5 py-3 bg-slate-50/90 border-b border-slate-200 flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-blue-600" />
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
                  ATTACHED DOCUMENTS & VERIFIED EVIDENCE ({attachedDocuments.length} Uploaded)
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => newDocInputRef.current?.click()}
                  className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs rounded-xl border border-blue-200 transition flex items-center gap-1.5 cursor-pointer active:scale-95 shadow-2xs"
                  title="Upload and attach a new verified document scan"
                >
                  <Plus className="w-3.5 h-3.5 text-blue-600 stroke-[2.5]" />
                  <span>Attach New Scan</span>
                </button>
              </div>
            </div>

            {/* Hidden file inputs for new document upload and existing attachment replacement */}
            <input
              ref={newDocInputRef}
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  handleAddNewDocument(file);
                }
                e.target.value = "";
              }}
            />
            <input
              ref={replaceInputRef}
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp"
              className="hidden"
              onChange={handleFileReplaced}
            />

            {/* ONLY ATTACHED DOCUMENTS GRID */}
            <div className="p-5">
              {attachedDocuments.length === 0 ? (
                <div className="py-12 px-4 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/60 flex flex-col items-center justify-center text-center">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 mb-3">
                    <Paperclip className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-700 mb-1">No Documents Attached</h4>
                  <p className="text-xs text-slate-400 max-w-sm mb-4">
                    There are currently no verified scans or supporting files attached to this record.
                  </p>
                  <button
                    type="button"
                    onClick={() => newDocInputRef.current?.click()}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition flex items-center gap-2 cursor-pointer shadow-xs"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload First Document</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {attachedDocuments.map((slot, index) => {
                    const previewSrc = slot.fileData || "";

                    return (
                      <div
                        key={slot.id || `attached-slot-${index}`}
                        className="bg-white rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition flex flex-col justify-between overflow-hidden"
                      >
                        {/* Card Top Title */}
                        <div className="p-3.5 pb-2 flex items-center justify-between border-b border-slate-100">
                          <h4 className="text-xs font-bold text-slate-800 truncate" title={slot.docType}>
                            {slot.docType}
                          </h4>
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/60 flex items-center gap-1">
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                            Verified
                          </span>
                        </div>

                        {/* Card Middle: Preview with Lightbox Click & Hover Eye */}
                        <div className="p-3.5">
                          {previewSrc ? (
                            <div
                              className="relative group rounded-xl overflow-hidden border border-slate-200/90 bg-slate-900/5 aspect-4/3 flex items-center justify-center cursor-pointer select-none"
                              onClick={() =>
                                setViewingDocument({
                                  src: previewSrc,
                                  title: slot.docType,
                                  fileName: slot.fileName,
                                  fileSize: slot.fileSize,
                                  fileType: slot.fileType,
                                })
                              }
                            >
                              <img
                                src={previewSrc}
                                alt={slot.docType}
                                className="w-full h-full object-cover object-top transition duration-200 group-hover:scale-105"
                              />

                              {/* Centered Eye Icon & Hover to view overlay */}
                              <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition duration-200 flex flex-col items-center justify-center text-white backdrop-blur-[2px]">
                                <div className="w-11 h-11 rounded-full bg-[#0097b2] text-white flex items-center justify-center shadow-xl border-2 border-white transform scale-90 group-hover:scale-100 transition">
                                  <Eye className="w-5 h-5 stroke-[2.5]" />
                                </div>
                                <span className="text-[11px] font-bold tracking-tight mt-2 drop-shadow-md">
                                  (Hover to view)
                                </span>
                              </div>
                            </div>
                          ) : (
                            <div className="rounded-xl border border-slate-200/90 bg-slate-50 aspect-4/3 flex flex-col items-center justify-center p-4 text-center">
                              <FileText className="w-8 h-8 text-slate-400 mb-2" />
                              <span className="text-xs font-bold text-slate-700 truncate max-w-[160px]">
                                {slot.fileName || "Attached Document"}
                              </span>
                              <span className="text-[10px] text-slate-400 mt-1">
                                {slot.fileSize || "File Recorded"}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Card Bottom: Metadata & Actions */}
                        <div className="p-3.5 pt-2 border-t border-slate-100 bg-slate-50/50 flex flex-col gap-2 text-xs">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-slate-400 font-medium truncate max-w-[140px]" title={slot.fileName}>
                              {slot.fileName || "scan_file.png"}
                            </span>
                            <span className="font-bold text-slate-600 font-mono text-[10px]">
                              {slot.fileSize || "148.5 KB"}
                            </span>
                          </div>

                          <div className="flex items-center justify-between pt-1 border-t border-slate-100/60">
                            <span className="text-slate-400 font-medium text-[11px]">Actions:</span>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <button
                                type="button"
                                onClick={() => handleTriggerReplace(index)}
                                className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-700 font-bold text-[11px] rounded-lg border border-amber-200 transition active:scale-95 cursor-pointer flex items-center gap-1"
                                title="Replace this document with a new scan"
                              >
                                <RefreshCw className="w-3 h-3 text-amber-600" />
                                <span>Replace</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenImageEditor(index)}
                                className="px-2 py-1 bg-white hover:bg-slate-100 text-slate-700 font-bold text-[11px] rounded-lg border border-slate-200 transition active:scale-95 cursor-pointer"
                                title="Edit / Crop / Filter Document"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDownloadSlot(slot)}
                                className="px-2 py-1 bg-white hover:bg-slate-100 text-blue-600 font-bold text-[11px] rounded-lg border border-slate-200 transition active:scale-95 cursor-pointer"
                                title="Download Document"
                              >
                                Download
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteAttachment(index)}
                                className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                                title="Delete Attachment Record"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

        </div>

        {/* ========================================================================= */}
        {/* MODAL ACTIONS FOOTER WITH SUBMIT BUTTON                                   */}
        {/* ========================================================================= */}
        <div className="px-6 py-3.5 bg-white border-t border-slate-200/80 flex items-center justify-between flex-wrap gap-3 shrink-0">
          <div className="text-xs text-slate-400 font-mono">
            ARCHIVE DOSSIER: {record.id || requestNumber} · {attachedDocuments.length} Verified Attachments
          </div>

          <div className="flex items-center gap-2.5">
            {onDelete && (
              <button
                type="button"
                onClick={() => {
                  if (confirm(`Are you sure you want to permanently delete record for "${fullName}" (${record.id || requestNumber}) and its attached documents from the database?`)) {
                    onClose();
                    onDelete(record.rawRecord || record);
                  }
                }}
                className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 hover:text-rose-700 font-extrabold text-xs rounded-xl border border-rose-200 shadow-xs transition flex items-center gap-1.5 cursor-pointer active:scale-95"
                title="Delete this record and attachments"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Record</span>
              </button>
            )}
            {onEdit && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(record);
                }}
                className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer active:scale-95"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Record</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs rounded-xl border border-slate-200 transition cursor-pointer active:scale-95"
            >
              Close
            </button>
          </div>
        </div>

        {/* Client-Side Image Editor & Logo Transformer Modal */}
        {editorSlotIndex !== null && (
          <ImageEditorModal
            isOpen={editorSlotIndex !== null}
            initialImage={editorInitialImage}
            title={`Edit Document: ${editorDocTitle}`}
            onClose={() => setEditorSlotIndex(null)}
            onSave={handleSaveEditedImage}
          />
        )}

        {/* LIGHTBOX VIEWER MODAL (Triggered on 👁 Click) */}
        {viewingDocument && (
          <DocumentViewerModal
            isOpen={!!viewingDocument}
            title={viewingDocument.title}
            imageSrc={viewingDocument.src}
            fileName={viewingDocument.fileName}
            fileSize={viewingDocument.fileSize}
            fileType={viewingDocument.fileType}
            recordName={fullName}
            onClose={() => setViewingDocument(null)}
          />
        )}

      </div>
    </div>
  );
}
