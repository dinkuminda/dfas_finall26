import React, { useState } from "react";
import { ShieldCheck, Upload, Crop, Trash2, Check, AlertCircle, Plus, Paperclip } from "lucide-react";
import ImageEditorModal from "./ImageEditorModal";
import { validateFileMagicBytes, computeClientSha256, MAX_FILE_SIZE_BYTES } from "../utils/imageValidation";

export interface RegisterEvidenceSlot {
  id?: string;
  category: string;
  docType: string;
  status: "Uploaded" | "Not Provided";
  fileName?: string;
  fileType?: string;
  fileSize?: string;
  fileData?: string; // base64 data URL
  sha256Hash?: string;
  uploadDate?: string;
  isOther?: boolean;
}

interface RegisterRecordEvidenceMatrixProps {
  documents: RegisterEvidenceSlot[];
  onChange: (docs: RegisterEvidenceSlot[]) => void;
  allowAddCustom?: boolean;
}

export default function RegisterRecordEvidenceMatrix({
  documents,
  onChange,
  allowAddCustom = true,
}: RegisterRecordEvidenceMatrixProps) {
  const [editorSlotIndex, setEditorSlotIndex] = useState<number | null>(null);
  const [editorInitialImage, setEditorInitialImage] = useState<string | File | null>(null);
  const [editorDocTitle, setEditorDocTitle] = useState<string>("");
  const [uploadError, setUploadError] = useState<string>("");

  // Separate mandatory and other documents
  const mandatoryDocs = documents.filter((d) => !d.isOther);
  const otherDocs = documents.filter((d) => !!d.isOther);

  const mandatoryUploadedCount = mandatoryDocs.filter((d) => d.status === "Uploaded" || d.fileData).length;

  // Handle uploading an attachment with magic-byte validation and 5MB threshold
  const handleUploadFile = async (realIndex: number, file: File) => {
    setUploadError("");

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setUploadError(`Upload failed: File size (${(file.size / (1024 * 1024)).toFixed(2)} MB) exceeds strict 5MB limit.`);
      return;
    }

    const valResult = await validateFileMagicBytes(file);
    if (!valResult.valid) {
      setUploadError(`Upload failed: ${valResult.error || "Magic byte validation failed. Only verified PNG, JPEG, WebP, or PDF files are allowed."}`);
      return;
    }

    const sha256 = await computeClientSha256(file);

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      const updated = [...documents];
      updated[realIndex] = {
        ...updated[realIndex],
        status: "Uploaded",
        fileName: file.name,
        fileType: valResult.mimeType || file.type,
        fileSize: `${(file.size / 1024).toFixed(1)} KB`,
        fileData: dataUrl,
        sha256Hash: sha256,
        uploadDate: new Date().toISOString().split("T")[0],
      };
      onChange(updated);
    };
    reader.readAsDataURL(file);
  };

  // Trigger Image Editor Modal
  const handleOpenImageEditor = (realIndex: number) => {
    const slot = documents[realIndex];
    setEditorSlotIndex(realIndex);
    setEditorDocTitle(slot.docType || "Evidence Document");
    setEditorInitialImage(slot.fileData || null);
  };

  // Save result from Image Editor
  const handleSaveEditedImage = (result: {
    dataUrl: string;
    blob: Blob;
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    sha256Hash: string;
    format: "webp" | "png" | "jpeg";
  }) => {
    if (editorSlotIndex === null) return;

    const updated = [...documents];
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

    onChange(updated);
    setEditorSlotIndex(null);
  };

  // Clear or remove attachment
  const handleDeleteAttachment = (realIndex: number) => {
    const slot = documents[realIndex];
    if (slot.isOther) {
      // Remove other document from array completely
      const updated = documents.filter((_, i) => i !== realIndex);
      onChange(updated);
    } else {
      // Clear mandatory slot content
      const updated = [...documents];
      updated[realIndex] = {
        ...updated[realIndex],
        status: "Not Provided",
        fileName: "",
        fileType: undefined,
        fileSize: undefined,
        fileData: undefined,
        sha256Hash: undefined,
      };
      onChange(updated);
    }
  };

  // Add new other document
  const handleAddOtherDocument = () => {
    const newSlot: RegisterEvidenceSlot = {
      id: `other-doc-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      category: "APPLICANT",
      docType: "ADDITIONAL EVIDENCE",
      status: "Not Provided",
      fileName: "",
      isOther: true,
    };
    onChange([...documents, newSlot]);
  };

  // Update other document properties (category or docType)
  const handleUpdateOtherDoc = (realIndex: number, field: "category" | "docType", value: string) => {
    const updated = [...documents];
    updated[realIndex] = {
      ...updated[realIndex],
      [field]: value,
    };
    onChange(updated);
  };

  return (
    <div className="space-y-6 pt-2 border-t border-slate-100">
      {/* Upload Error Alert */}
      {uploadError && (
        <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-xs text-red-700 font-bold">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 1. MANDATORY DOCUMENTS SECTION                                            */}
      {/* ========================================================================= */}
      <div className="space-y-4">
        {/* Header Container */}
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-rose-50 border border-rose-200 rounded-xl text-rose-700">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-800 tracking-tight">
                  Attached Documents &amp; Verified Evidence
                </h3>
                <span className="text-[10px] font-black text-rose-700 bg-rose-50 border border-rose-200/90 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  Mandatory / Required *
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                All listed document slots are strictly mandatory. Upload authentic verified scans (PNG, JPEG, WebP, PDF ≤ 5MB).
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`text-xs font-bold px-3 py-1 rounded-full border ${
                mandatoryUploadedCount === mandatoryDocs.length
                  ? "text-emerald-700 bg-emerald-50 border-emerald-200"
                  : "text-rose-700 bg-rose-50 border-rose-200"
              }`}
            >
              {mandatoryUploadedCount} of {mandatoryDocs.length} Uploaded
            </span>
          </div>
        </div>

        {/* Mandatory Notification Banner */}
        {mandatoryUploadedCount < mandatoryDocs.length ? (
          <div className="p-3 bg-amber-50/90 border border-amber-200 rounded-xl flex items-center gap-2.5 text-xs text-amber-900 font-semibold">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              <strong className="font-black text-amber-950">Mandatory Evidence Requirement:</strong> You must attach all required documents ({mandatoryDocs.length - mandatoryUploadedCount} remaining) before saving this record.
            </span>
          </div>
        ) : (
          <div className="p-3 bg-emerald-50/90 border border-emerald-200 rounded-xl flex items-center gap-2.5 text-xs text-emerald-900 font-semibold">
            <Check className="w-4 h-4 text-emerald-600 shrink-0 stroke-[3]" />
            <span>
              <strong className="font-black text-emerald-950">All Evidence Complete:</strong> All {mandatoryDocs.length} mandatory document slots are attached and verified.
            </span>
          </div>
        )}

        {/* Mandatory Document Checklist Table Matrix */}
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-black tracking-wider uppercase text-[10px]">
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Document Type (Mandatory)</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">File Name &amp; Checksum</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {mandatoryDocs.map((slot) => {
                const realIndex = documents.findIndex((d) => d === slot || (d.id && d.id === slot.id));
                const isUploaded = slot.status === "Uploaded" || !!slot.fileData;

                return (
                  <tr
                    key={slot.id || `mand-${realIndex}`}
                    className={`transition ${
                      isUploaded ? "hover:bg-slate-50/70" : "bg-rose-50/20 hover:bg-rose-50/40"
                    }`}
                  >
                    <td className="py-3 px-4 font-bold text-slate-500 text-[11px] uppercase">
                      {slot.category}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900 uppercase">
                      <span>{slot.docType}</span>
                      <span className="text-red-500 font-black ml-1 text-sm">*</span>
                    </td>
                    <td className="py-3 px-4">
                      {isUploaded ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                          <Check className="w-3 h-3 stroke-[3]" />
                          Uploaded &amp; Verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                          <AlertCircle className="w-3 h-3 text-rose-500" />
                          Required (Missing)
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-500">
                      {isUploaded ? (
                        <div>
                          <div className="font-semibold text-slate-800">
                            {slot.fileName || `${slot.docType.toLowerCase().replace(/\s+/g, "_")}.pdf`}
                            {slot.fileSize ? ` (${slot.fileSize})` : ""}
                          </div>
                          {slot.sha256Hash && (
                            <div className="text-[10px] text-indigo-600 truncate max-w-[200px]" title={slot.sha256Hash}>
                              SHA: {slot.sha256Hash.slice(0, 16)}...
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-rose-400 font-medium italic">No file attached *</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Client Image Editor Trigger */}
                        <button
                          type="button"
                          onClick={() => handleOpenImageEditor(realIndex)}
                          className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-lg border border-indigo-200 transition flex items-center gap-1 text-[11px] cursor-pointer"
                          title="Crop, scale, rotate, and format convert (WebP/PNG/JPEG)"
                        >
                          <Crop className="w-3 h-3" />
                          <span>{isUploaded ? "Edit / Crop" : "Crop / Editor"}</span>
                        </button>

                        {/* Direct Upload with Magic Bytes Check & 5MB Limit */}
                        <label
                          className={`px-2.5 py-1 font-bold rounded-lg border transition flex items-center gap-1 text-[11px] cursor-pointer ${
                            isUploaded
                              ? "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300"
                              : "bg-blue-600 hover:bg-blue-700 text-white border-blue-600 shadow-xs"
                          }`}
                        >
                          <Upload className={`w-3 h-3 ${isUploaded ? "text-slate-500" : "text-white"}`} />
                          <span>{isUploaded ? "Replace" : "Upload *"}</span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp,application/pdf"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handleUploadFile(realIndex, f);
                            }}
                            className="hidden"
                          />
                        </label>

                        {/* Delete Attachment Button */}
                        {isUploaded && (
                          <button
                            type="button"
                            onClick={() => handleDeleteAttachment(realIndex)}
                            className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                            title="Remove attachment"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. OTHER DOCUMENTS SECTION (EXACT MATCH TO REQUESTED DESIGN)               */}
      {/* ========================================================================= */}
      {allowAddCustom && (
        <div className="rounded-2xl border border-slate-200 overflow-hidden shadow-xs bg-white">
          {/* Header Bar: 📎 OTHER DOCUMENTS                              [ + ADD ] */}
          <div className="flex items-center justify-between px-4 py-3 bg-[#f8fafc] border-b border-slate-200">
            <div className="flex items-center gap-2">
              <Paperclip className="w-3.5 h-3.5 text-slate-700 stroke-[2.5]" />
              <span className="text-[11px] font-black text-[#1e293b] tracking-wider uppercase">
                OTHER DOCUMENTS
              </span>
            </div>
            <button
              type="button"
              onClick={handleAddOtherDocument}
              className="px-3.5 py-1 bg-[#1d4ed8] hover:bg-[#1e40af] text-white font-bold text-[11px] rounded-full shadow-xs transition flex items-center gap-1 cursor-pointer active:scale-95"
            >
              <Plus className="w-3 h-3 stroke-[3]" />
              <span>ADD</span>
            </button>
          </div>

          {/* Table Container */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#f8fafc] border-b border-slate-200 text-[#475569] font-black tracking-wider uppercase text-[10px]">
                  <th className="py-2.5 px-4 w-1/4">CATEGORY</th>
                  <th className="py-2.5 px-4 w-1/3">DOCUMENT TYPE</th>
                  <th className="py-2.5 px-4">UPLOAD STATUS</th>
                  <th className="py-2.5 px-4 text-right">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {otherDocs.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-7 text-center text-slate-400 font-bold italic text-xs tracking-wider uppercase bg-white"
                    >
                      NO ADDITIONAL DOCUMENTS ADDED
                    </td>
                  </tr>
                ) : (
                  otherDocs.map((slot) => {
                    const realIndex = documents.findIndex((d) => d === slot || (d.id && d.id === slot.id));
                    const isUploaded = slot.status === "Uploaded" || !!slot.fileData;

                    return (
                      <tr key={slot.id || `other-${realIndex}`} className="hover:bg-slate-50/70 transition">
                        {/* Category */}
                        <td className="py-2.5 px-4">
                          <select
                            value={slot.category || "APPLICANT"}
                            onChange={(e) => handleUpdateOtherDoc(realIndex, "category", e.target.value)}
                            className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase text-slate-800 focus:bg-white focus:border-blue-600 outline-none"
                          >
                            <option value="APPLICANT">APPLICANT</option>
                            <option value="SPONSOR">SPONSOR</option>
                            <option value="LEGAL">LEGAL</option>
                            <option value="FINANCIAL">FINANCIAL</option>
                            <option value="FAMILY">FAMILY</option>
                            <option value="OTHER">OTHER</option>
                          </select>
                        </td>

                        {/* Document Type */}
                        <td className="py-2.5 px-4">
                          <input
                            type="text"
                            value={slot.docType}
                            placeholder="e.g. Bank Statement, Support Letter"
                            onChange={(e) => handleUpdateOtherDoc(realIndex, "docType", e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase text-slate-900 focus:bg-white focus:border-blue-600 outline-none"
                          />
                        </td>

                        {/* Upload Status */}
                        <td className="py-2.5 px-4">
                          {isUploaded ? (
                            <div className="space-y-0.5">
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                                Uploaded &amp; Verified
                              </span>
                              <div className="text-[10px] font-mono text-slate-500 truncate max-w-[160px]">
                                {slot.fileName} {slot.fileSize ? `(${slot.fileSize})` : ""}
                              </div>
                            </div>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-200">
                              Not Uploaded
                            </span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="py-2.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* Image Editor */}
                            <button
                              type="button"
                              onClick={() => handleOpenImageEditor(realIndex)}
                              className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-lg border border-indigo-200 transition flex items-center gap-1 text-[10px] cursor-pointer"
                              title="Crop, scale, rotate, and format convert"
                            >
                              <Crop className="w-3 h-3" />
                              <span>{isUploaded ? "Edit" : "Crop"}</span>
                            </button>

                            {/* Direct Upload */}
                            <label
                              className={`px-2 py-1 font-bold rounded-lg border transition flex items-center gap-1 text-[10px] cursor-pointer ${
                                isUploaded
                                  ? "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300"
                                  : "bg-blue-600 hover:bg-blue-700 text-white border-blue-600 shadow-xs"
                              }`}
                            >
                              <Upload className={`w-3 h-3 ${isUploaded ? "text-slate-500" : "text-white"}`} />
                              <span>{isUploaded ? "Replace" : "Upload"}</span>
                              <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp,application/pdf"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) handleUploadFile(realIndex, f);
                                }}
                                className="hidden"
                              />
                            </label>

                            {/* Delete Attachment Slot */}
                            <button
                              type="button"
                              onClick={() => handleDeleteAttachment(realIndex)}
                              className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                              title="Remove this document slot"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Client-Side Image Editor & Transformer Modal */}
      {editorSlotIndex !== null && (
        <ImageEditorModal
          isOpen={editorSlotIndex !== null}
          initialImage={editorInitialImage}
          title={`Transform Evidence: ${editorDocTitle}`}
          onClose={() => setEditorSlotIndex(null)}
          onSave={handleSaveEditedImage}
        />
      )}
    </div>
  );
}

