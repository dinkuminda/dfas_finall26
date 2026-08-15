import React, { useState } from "react";
import { ShieldCheck, Upload, Crop, Trash2, Check, AlertCircle, Plus } from "lucide-react";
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

  const uploadedCount = documents.filter((d) => d.status === "Uploaded" || d.fileData).length;

  // Handle uploading an attachment with magic-byte validation and 5MB threshold
  const handleUploadFile = async (index: number, file: File) => {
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
      updated[index] = {
        ...updated[index],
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
  const handleOpenImageEditor = (index: number) => {
    const slot = documents[index];
    setEditorSlotIndex(index);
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

  // Delete / Clear attachment slot
  const handleDeleteAttachment = (index: number) => {
    const updated = [...documents];
    updated[index] = {
      ...updated[index],
      status: "Not Provided",
      fileName: "",
      fileType: undefined,
      fileSize: undefined,
      fileData: undefined,
      sha256Hash: undefined,
    };
    onChange(updated);
  };

  // Add custom extra document slot
  const handleAddCustomSlot = () => {
    const newSlot: RegisterEvidenceSlot = {
      id: `custom-slot-${Date.now()}`,
      category: "APPLICANT",
      docType: "ADDITIONAL EVIDENCE",
      status: "Not Provided",
      fileName: "",
    };
    onChange([...documents, newSlot]);
  };

  return (
    <div className="space-y-4 pt-2 border-t border-slate-100">
      {/* Upload Error Alert */}
      {uploadError && (
        <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-xs text-red-700 font-bold">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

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
              uploadedCount === documents.length
                ? "text-emerald-700 bg-emerald-50 border-emerald-200"
                : "text-rose-700 bg-rose-50 border-rose-200"
            }`}
          >
            {uploadedCount} of {documents.length} Uploaded
          </span>
          {allowAddCustom && (
            <button
              type="button"
              onClick={handleAddCustomSlot}
              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs rounded-lg border border-slate-300 transition flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
              <span>Add Document</span>
            </button>
          )}
        </div>
      </div>

      {/* Mandatory Notification Banner */}
      {uploadedCount < documents.length ? (
        <div className="p-3 bg-amber-50/90 border border-amber-200 rounded-xl flex items-center gap-2.5 text-xs text-amber-900 font-semibold">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            <strong className="font-black text-amber-950">Mandatory Evidence Requirement:</strong> You must attach all required documents ({documents.length - uploadedCount} remaining) before saving this record.
          </span>
        </div>
      ) : (
        <div className="p-3 bg-emerald-50/90 border border-emerald-200 rounded-xl flex items-center gap-2.5 text-xs text-emerald-900 font-semibold">
          <Check className="w-4 h-4 text-emerald-600 shrink-0 stroke-[3]" />
          <span>
            <strong className="font-black text-emerald-950">All Evidence Complete:</strong> All {documents.length} mandatory document slots are attached and verified.
          </span>
        </div>
      )}

      {/* Document Checklist Table Matrix */}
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
            {documents.map((slot, index) => {
              const isUploaded = slot.status === "Uploaded" || !!slot.fileData;

              return (
                <tr
                  key={slot.id || index}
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
                        onClick={() => handleOpenImageEditor(index)}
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
                            if (f) handleUploadFile(index, f);
                          }}
                          className="hidden"
                        />
                      </label>

                      {/* Delete Attachment Button */}
                      {isUploaded && (
                        <button
                          type="button"
                          onClick={() => handleDeleteAttachment(index)}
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
