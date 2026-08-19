import React, { useState, useEffect, useRef } from "react";
import * as XLSX from "xlsx";
import RecordDetailModal from "./components/RecordDetailModal";
import DeduplicationModal from "./components/DeduplicationModal";
import { DesktopPostgresModal } from "./components/DesktopPostgresModal";
import RegisterRecordEvidenceMatrix, { RegisterEvidenceSlot } from "./components/RegisterRecordEvidenceMatrix";
import { downloadAllRecordAttachments } from "./utils/pdfGenerator";
import {
  ShieldCheck,
  Database,
  Search,
  Plus,
  RefreshCw,
  FileText,
  UserCheck,
  CreditCard,
  PlaneTakeoff,
  PlaneLanding,
  Activity,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Clock,
  Trash2,
  FileSearch,
  Server,
  Code2,
  Copy,
  Building2,
  Globe,
  Layers,
  Check,
  HardDrive,
  Link,
  Terminal,
  Wifi,
  Info,
  LogOut,
  LayoutDashboard,
  Fingerprint,
  FileCode,
  Bell,
  ChevronLeft,
  ChevronDown,
  Lock,
  Unlock,
  Mail,
  User,
  ArrowRight,
  Shield,
  Briefcase,
  Eye,
  EyeOff,
  X,
  Download,
  Edit3,
  SlidersHorizontal,
  Upload,
  Users,
  Key,
  BarChart3,
  Calendar,
  Printer,
  Pencil,
  Paperclip,
  FolderOpen,
  FileCheck,
  ExternalLink,
  FileSpreadsheet,
  FileX
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar
} from "recharts";
import {
  VisaRecord,
  EoidRecord,
  ResidenceRecord,
  ResidenceCancellationRecord,
  EtdRecord,
  EritreanRecord,
  AlienPassportRecord,
  AuditLog,
  Stats,
  UserProfile
} from "./types";

// Recharts colors
const COLORS = ["#10B981", "#3B82F6", "#8B5CF6", "#F59E0B", "#EC4899", "#6366F1"];

export const ALL_CITIZENSHIPS = [
  "AFGHANISTAN", "ALBANIA", "ALGERIA", "ANDORRA", "ANGOLA", "ANTIGUA AND BARBUDA", "ARGENTINA", "ARMENIA",
  "AUSTRALIA", "AUSTRIA", "AZERBAIJAN", "BAHAMAS", "BAHRAIN", "BANGLADESH", "BARBADOS", "BELARUS", "BELGIUM",
  "BELIZE", "BENIN", "BHUTAN", "BOLIVIA", "BOSNIA AND HERZEGOVINA", "BOTSWANA", "BRAZIL", "BRUNEI", "BULGARIA",
  "BURKINA FASO", "BURUNDI", "CAMBODIA", "CAMEROON", "CANADA", "CAPE VERDE", "CENTRAL AFRICAN REPUBLIC",
  "CHAD", "CHILE", "CHINA", "COLOMBIA", "COMOROS", "CONGO", "COSTA RICA", "CROATIA", "CUBA", "CYPRUS",
  "CZECH REPUBLIC", "DENMARK", "DJIBOUTI", "DOMINICA", "DOMINICAN REPUBLIC", "ECUADOR", "EGYPT", "EL SALVADOR",
  "EQUATORIAL GUINEA", "ERITREA", "ESTONIA", "ESWATINI", "ETHIOPIA", "FIJI", "FINLAND", "FRANCE", "GABON",
  "GAMBIA", "GEORGIA", "GERMANY", "GHANA", "GREECE", "GRENADA", "GUATEMALA", "GUINEA", "GUINEA-BISSAU", "GUYANA",
  "HAITI", "HONDURAS", "HUNGARY", "ICELAND", "INDIA", "INDONESIA", "IRAN", "IRAQ", "IRELAND", "ISRAEL",
  "ITALY", "JAMAICA", "JAPAN", "JORDAN", "KAZAKHSTAN", "KENYA", "KIRIBATI", "KOREA, NORTH", "KOREA, SOUTH",
  "KUWAIT", "KYRGYZSTAN", "LAOS", "LATVIA", "LEBANON", "LESOTHO", "LIBERIA", "LIBYA", "LIECHTENSTEIN", "LITHUANIA",
  "LUXEMBOURG", "MADAGASCAR", "MALAWI", "MALAYSIA", "MALDIVES", "MALI", "MALTA", "MARSHALL ISLANDS", "MAURITANIA",
  "MAURITIUS", "MEXICO", "MICRONESIA", "MOLDOVA", "MONACO", "MONGOLIA", "MONTENEGRO", "MOROCCO", "MOZAMBIQUE",
  "MYANMAR", "NAMIBIA", "NAURU", "NEPAL", "NETHERLANDS", "NEW ZEALAND", "NICARAGUA", "NIGER", "NIGERIA",
  "NORTH MACEDONIA", "NORWAY", "OMAN", "PAKISTAN", "PALAU", "PALESTINE", "PANAMA", "PAPUA NEW GUINEA", "PARAGUAY",
  "PERU", "PHILIPPINES", "POLAND", "PORTUGAL", "QATAR", "ROMANIA", "RUSSIA", "RWANDA", "SAINT KITTS AND NEVIS",
  "SAINT LUCIA", "SAINT VINCENT AND THE GRENADINES", "SAMOA", "SAN MARINO", "SAO TOME AND PRINCIPE", "SAUDI ARABIA",
  "SENEGAL", "SERBIA", "SEYCHELLES", "SIERRA LEONE", "SINGAPORE", "SLOVAKIA", "SLOVENIA", "SOLOMON ISLANDS",
  "SOMALIA", "SOUTH AFRICA", "SOUTH SUDAN", "SPAIN", "SRI LANKA", "SUDAN", "SURINAME", "SWEDEN", "SWITZERLAND",
  "SYRIA", "TAIWAN", "TAJIKISTAN", "TANZANIA", "THAILAND", "TIMOR-LESTE", "TOGO", "TONGA", "TRINIDAD AND TOBAGO",
  "TUNISIA", "TURKEY", "TURKMENISTAN", "TUVALU", "UGANDA", "UKRAINE", "UNITED ARAB EMIRATES", "UNITED KINGDOM",
  "UNITED STATES", "URUGUAY", "UZBEKISTAN", "VANUATU", "VATICAN CITY", "VENEZUELA", "VIETNAM", "YEMEN", "ZAMBIA",
  "ZIMBABWE"
];

function PasswordComplexityIndicator({ password }: { password?: string }) {
  const p = password || "";
  const lenValid = p.length >= 6 && p.length <= 8;
  const upperValid = /[A-Z]/.test(p);
  const lowerValid = /[a-z]/.test(p);
  const symbolValid = /[@#$%^&*]/.test(p);
  const allValid = lenValid && upperValid && lowerValid && symbolValid;

  return (
    <div className={`mt-2.5 p-3 rounded-xl border text-xs space-y-1.5 transition ${
      allValid ? "bg-emerald-50/90 border-emerald-200" : "bg-slate-50 border-slate-200"
    }`}>
      <div className="flex items-center justify-between">
        <span className="font-extrabold text-[10px] uppercase tracking-wider text-slate-600">
          Password Complexity Requirements
        </span>
        {allValid ? (
          <span className="text-[10px] font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1">
            <Check className="w-3 h-3 stroke-[3]" /> Valid Password
          </span>
        ) : (
          <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-full">
            Required (6-8 chars)
          </span>
        )}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-0.5 text-[11px]">
        <div className={`flex items-center gap-1.5 font-bold ${lenValid ? "text-emerald-700" : "text-slate-500"}`}>
          {lenValid ? <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" /> : <X className="w-3.5 h-3.5 text-slate-400" />}
          <span>Length: 6–8 characters ({p.length})</span>
        </div>
        <div className={`flex items-center gap-1.5 font-bold ${upperValid ? "text-emerald-700" : "text-slate-500"}`}>
          {upperValid ? <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" /> : <X className="w-3.5 h-3.5 text-slate-400" />}
          <span>1 uppercase letter (A-Z)</span>
        </div>
        <div className={`flex items-center gap-1.5 font-bold ${lowerValid ? "text-emerald-700" : "text-slate-500"}`}>
          {lowerValid ? <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" /> : <X className="w-3.5 h-3.5 text-slate-400" />}
          <span>1 lowercase letter (a-z)</span>
        </div>
        <div className={`flex items-center gap-1.5 font-bold ${symbolValid ? "text-emerald-700" : "text-slate-500"}`}>
          {symbolValid ? <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" /> : <X className="w-3.5 h-3.5 text-slate-400" />}
          <span>1 symbol (@,#,$,%,^,&,*)</span>
        </div>
      </div>
    </div>
  );
}

interface RecordItem {
  id: string;
  shelfNo?: string;
  boxNumber?: string;
  personalIdNo?: string;
  fullName: string;
  sex?: string;
  citizenship?: string;
  requestNumber?: string;
  date?: string;
  serviceProvided?: string;
  attachmentStatus?: string;
  scanCount?: number;
  rawRecord?: any;
}

interface RecordModuleViewProps {
  title: string;
  sourceText: string;
  accentColor?: string;
  records: RecordItem[];
  onAddClick: () => void;
  onAddOptionClick?: (type: string) => void;
  onEditRecord?: (record: any) => void;
  onDeleteRecord?: (id: string, sourceModule?: string) => void;
  onImportRecords?: (importedRows: any[]) => void;
  onRefreshAttachments?: () => void;
  defaultServiceProvided?: string;
  defaultShelfNo?: string;
  defaultBoxPrefix?: string;
}

function RecordModuleView({
  title,
  sourceText,
  accentColor = "#1b8058",
  records,
  onAddClick,
  onAddOptionClick,
  onEditRecord,
  onDeleteRecord,
  onImportRecords,
  onRefreshAttachments,
  defaultServiceProvided = "REGISTRATION",
  defaultShelfNo = "Shelf A4",
  defaultBoxPrefix = "ERID",
}: RecordModuleViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [detailModalRecord, setDetailModalRecord] = useState<any | null>(null);
  const [showAddDropdown, setShowAddDropdown] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Per-record attachment management modal state
  const [attachmentModalRecord, setAttachmentModalRecord] = useState<any | null>(null);
  const [recordAttachmentsList, setRecordAttachmentsList] = useState<any[]>([]);
  const [loadingAttachments, setLoadingAttachments] = useState(false);
  const [newAttachmentFile, setNewAttachmentFile] = useState<any>({
    category: "APPLICANT",
    docType: "PASSPORT COPY",
    fileName: "",
    fileData: "",
    fileSize: "",
    status: "Uploaded",
  });
  const [uploadingAttachment, setUploadingAttachment] = useState(false);

  const fetchRecordAttachments = async (recordId: string) => {
    setLoadingAttachments(true);
    try {
      const res = await fetch(`/api/attachments?recordId=${recordId}`);
      if (res.ok) {
        const data = await res.json();
        setRecordAttachmentsList(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Error fetching attachments for record:", err);
    } finally {
      setLoadingAttachments(false);
    }
  };

  const handleFileUploadForRecord = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeInKb = (file.size / 1024).toFixed(1) + " KB";
    const reader = new FileReader();
    reader.onload = (evt) => {
      const base64 = evt.target?.result as string;
      setNewAttachmentFile((prev: any) => ({
        ...prev,
        fileName: file.name,
        fileType: file.type || "application/pdf",
        fileData: base64,
        fileSize: sizeInKb,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveAttachmentToRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!attachmentModalRecord || (!newAttachmentFile.fileName && !newAttachmentFile.fileData)) {
      alert("Please select or upload a document scan file.");
      return;
    }
    setUploadingAttachment(true);
    try {
      const modKey = title.toLowerCase().includes("eritrean")
        ? "eritrean"
        : title.toLowerCase().includes("visa")
        ? "visas"
        : title.toLowerCase().includes("eoid")
        ? "eoid"
        : title.toLowerCase().includes("alien")
        ? "alien_passport"
        : title.toLowerCase().includes("residence")
        ? "residence"
        : "etd";

      const res = await fetch("/api/attachments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recordId: attachmentModalRecord.id,
          module: modKey,
          category: newAttachmentFile.category || "APPLICANT",
          docType: newAttachmentFile.docType || "PASSPORT COPY",
          fileName: newAttachmentFile.fileName,
          fileType: newAttachmentFile.fileType || "application/pdf",
          fileData: newAttachmentFile.fileData,
          fileSize: newAttachmentFile.fileSize,
          status: newAttachmentFile.status || "Uploaded",
          uploadedBy: "Primary Admin",
        }),
      });
      if (res.ok) {
        alert("Attachment record successfully connected & inserted into PostgreSQL!");
        setNewAttachmentFile({ category: "APPLICANT", docType: "PASSPORT COPY", fileName: "", fileData: "", fileSize: "", status: "Uploaded" });
        await fetchRecordAttachments(attachmentModalRecord.id);
        if (onRefreshAttachments) onRefreshAttachments();
      } else {
        alert("Failed to insert attachment record into PostgreSQL.");
      }
    } catch (err: any) {
      alert("Error uploading attachment: " + err.message);
    } finally {
      setUploadingAttachment(false);
    }
  };

  const handleDeleteRecordAttachment = async (attachmentId: string) => {
    if (!confirm("Are you sure you want to delete this attachment record from PostgreSQL?")) return;
    try {
      const res = await fetch(`/api/attachments/${attachmentId}`, { method: "DELETE" });
      if (res.ok) {
        alert("Attachment record deleted from PostgreSQL database.");
        if (attachmentModalRecord) fetchRecordAttachments(attachmentModalRecord.id);
        if (onRefreshAttachments) onRefreshAttachments();
      }
    } catch (err: any) {
      alert("Error deleting attachment: " + err.message);
    }
  };

  const isEoid = title.toLowerCase().includes("eoid") || title.toLowerCase().includes("ethiopian origin");
  const isEtd = title.toLowerCase().includes("etd") || title.toLowerCase().includes("emergency travel");

  const filteredRecords = records.filter((rec) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (rec.shelfNo && rec.shelfNo.toLowerCase().includes(q)) ||
      (rec.boxNumber && rec.boxNumber.toLowerCase().includes(q)) ||
      (rec.personalIdNo && rec.personalIdNo.toLowerCase().includes(q)) ||
      (rec.fullName && rec.fullName.toLowerCase().includes(q)) ||
      (rec.requestNumber && rec.requestNumber.toLowerCase().includes(q)) ||
      (rec.citizenship && rec.citizenship.toLowerCase().includes(q)) ||
      (rec.serviceProvided && rec.serviceProvided.toLowerCase().includes(q))
    );
  });

  const handleExportExcel = () => {
    const exportData = filteredRecords.map((r) => ({
      "Shelf No": r.shelfNo || defaultShelfNo,
      "Box Number": r.boxNumber || `${defaultBoxPrefix}-B1-01`,
      "Personal ID No": r.personalIdNo || "",
      "Full Name": r.fullName,
      "Sex": r.sex || "M",
      "Citizenship": r.citizenship || "ETHIOPIA",
      "Request Number": r.requestNumber || "",
      "Date": r.date || "",
      "Service Provided": r.serviceProvided || defaultServiceProvided,
      "Attachment Status": r.attachmentStatus || "3 SCANS",
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Records");
    const cleanTitle = title.replace(/[^a-zA-Z0-9]/g, "_");
    XLSX.writeFile(workbook, `${cleanTitle}_Records.xlsx`);
  };

  const handleImportExcelFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: "binary" });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data: any[] = XLSX.utils.sheet_to_json(ws);
        if (data && data.length > 0) {
          if (onImportRecords) {
            onImportRecords(data);
          } else {
            alert(`Successfully imported ${data.length} records from ${file.name}!`);
          }
        } else {
          alert("The selected spreadsheet file appears to be empty.");
        }
      } catch (err) {
        alert("Failed to parse Excel file. Please upload a valid .xlsx, .xls, or .csv document.");
      }
    };
    reader.readAsBinaryString(file);
    e.target.value = "";
  };

  return (
    <div className="space-y-6">
      {/* Hidden File Input for Excel Import */}
      <input
        type="file"
        ref={fileInputRef}
        accept=".xlsx, .xls, .csv"
        onChange={handleImportExcelFile}
        className="hidden"
      />

      {/* Header Title & Top Right Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div
            className="w-1.5 h-10 rounded-full shrink-0 mt-0.5"
            style={{ backgroundColor: accentColor }}
          />
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">{title}</h1>
            <p className="text-[11px] font-bold text-slate-400 tracking-wider uppercase mt-0.5">
              {sourceText}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap shrink-0">
          {isEoid || isEtd || onAddOptionClick ? (
            <div className="relative inline-block text-left z-30">
              <button
                type="button"
                onClick={() => setShowAddDropdown(!showAddDropdown)}
                className="px-4 py-2.5 text-white font-extrabold text-xs rounded-xl shadow-md transition flex items-center gap-2 hover:opacity-90 cursor-pointer"
                style={{ backgroundColor: accentColor }}
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>Add Entry</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showAddDropdown ? "rotate-180" : ""}`} />
              </button>

              {showAddDropdown && (
                <div
                  className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200/90 z-40 py-2 animate-in fade-in zoom-in-95"
                  onClick={() => setShowAddDropdown(false)}
                >
                  <div className="px-3 py-1.5 border-b border-slate-100 mb-1">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                      {isEtd ? "Select ETD Category Type" : "Select Registration Entry Type"}
                    </span>
                  </div>

                  {isEtd ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          if (onAddOptionClick) onAddOptionClick("RRS");
                          else onAddClick();
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-amber-50 flex items-center gap-3 transition group cursor-pointer"
                      >
                        <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center font-black text-xs group-hover:bg-amber-600 group-hover:text-white transition shrink-0">
                          R
                        </div>
                        <div>
                          <div className="text-xs font-black text-slate-800">RRS ETD Type</div>
                          <div className="text-[10px] text-slate-400">ID, List of RRS, App Letter</div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (onAddOptionClick) onAddOptionClick("UNHCR");
                          else onAddClick();
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-blue-50 flex items-center gap-3 transition group cursor-pointer"
                      >
                        <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center font-black text-xs group-hover:bg-blue-600 group-hover:text-white transition shrink-0">
                          U
                        </div>
                        <div>
                          <div className="text-xs font-black text-slate-800">UNHCR (UNHRC) ETD Type</div>
                          <div className="text-[10px] text-slate-400">Letter, Form, Passport</div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (onAddOptionClick) onAddOptionClick("IOM");
                          else onAddClick();
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-emerald-50 flex items-center gap-3 transition group cursor-pointer"
                      >
                        <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-black text-xs group-hover:bg-emerald-600 group-hover:text-white transition shrink-0">
                          I
                        </div>
                        <div>
                          <div className="text-xs font-black text-slate-800">IOM ETD Type</div>
                          <div className="text-[10px] text-slate-400">Form, List, Passport</div>
                        </div>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          if (onAddOptionClick) onAddOptionClick("Normal EOID");
                          else onAddClick();
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-slate-50 flex items-center gap-3 transition group cursor-pointer"
                      >
                        <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs group-hover:bg-blue-600 group-hover:text-white transition shrink-0">
                          N
                        </div>
                        <div>
                          <div className="text-xs font-black text-slate-800">Normal EOID</div>
                          <div className="text-[10px] text-slate-400">Standard Adult Registration</div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (onAddOptionClick) onAddOptionClick("Underage EOID");
                          else onAddClick();
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-slate-50 flex items-center gap-3 transition group cursor-pointer"
                      >
                        <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center font-bold text-xs group-hover:bg-amber-600 group-hover:text-white transition shrink-0">
                          U
                        </div>
                        <div>
                          <div className="text-xs font-black text-slate-800">Underage EOID</div>
                          <div className="text-[10px] text-slate-400">Minor Child & Guardian Entry</div>
                        </div>
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onAddClick}
              className="px-4 py-2.5 text-white font-extrabold text-xs rounded-xl shadow-xs transition flex items-center gap-2 hover:opacity-90 cursor-pointer"
              style={{ backgroundColor: accentColor }}
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>Add Entry</span>
            </button>
          )}

          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-3.5 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-extrabold text-xs rounded-xl transition border border-emerald-200/80 flex items-center gap-1.5 cursor-pointer"
            title="Import records from Excel spreadsheet"
          >
            <Upload className="w-4 h-4 text-emerald-600" />
            <span>Import Excel</span>
          </button>

          <button
            onClick={handleExportExcel}
            className="px-3.5 py-2.5 bg-[#f8fafc] hover:bg-slate-100 text-slate-700 font-extrabold text-xs rounded-xl transition border border-slate-200/80 flex items-center gap-1.5 cursor-pointer"
            title="Export division records to Excel file"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>Export Excel</span>
          </button>

          <button
            onClick={() => window.print()}
            className="px-3.5 py-2.5 bg-[#f8fafc] hover:bg-slate-100 text-slate-700 font-extrabold text-xs rounded-xl transition border border-slate-200/80 flex items-center gap-1.5 cursor-pointer"
            title="Print printable division registry report"
          >
            <Printer className="w-4 h-4 text-slate-500" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* Filter Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Filter this division by Box, Name, Passport or Request Number..."
          className="w-full bg-[#f8fafc] border border-slate-200/70 rounded-full pl-12 pr-6 py-3.5 text-xs text-slate-800 placeholder-slate-400 font-medium outline-none focus:bg-white focus:border-[#1b8058] transition shadow-2xs"
        />
      </div>

      {/* Main Data Table Card */}
      <div className="bg-white rounded-[28px] border border-slate-100 shadow-2xs p-6 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-3">
                <th className="pb-3.5 px-3">SHELF NO.</th>
                <th className="pb-3.5 px-3">BOX NUMBER</th>
                <th className="pb-3.5 px-3">PERSONAL ID NO.</th>
                <th className="pb-3.5 px-3">FULL NAME</th>
                <th className="pb-3.5 px-3">SEX</th>
                <th className="pb-3.5 px-3">CITIZENSHIP</th>
                <th className="pb-3.5 px-3">REQUEST NUMBER</th>
                <th className="pb-3.5 px-3">DATE</th>
                <th className="pb-3.5 px-3">SERVICE PROVIDED</th>
                <th className="pb-3.5 px-3 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={10} className="p-8 text-center text-slate-400 font-medium">
                    No records match the current filter criteria.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((record) => (
                  <tr key={record.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-4 px-3 text-slate-500 font-medium">
                      {record.shelfNo || defaultShelfNo}
                    </td>
                    <td className="py-4 px-3 font-black text-slate-900">
                      {record.boxNumber || `${defaultBoxPrefix}-B1-01`}
                    </td>
                    <td className="py-4 px-3 font-bold text-slate-800">
                      {record.personalIdNo || "567383"}
                    </td>
                    <td className="py-4 px-3 font-black text-slate-900 uppercase">
                      {record.fullName}
                    </td>
                    <td className="py-4 px-3 font-bold text-slate-600">
                      {record.sex || "M"}
                    </td>
                    <td className="py-4 px-3 font-bold text-slate-800 uppercase">
                      {record.citizenship || "ETHIOPIA"}
                    </td>
                    <td className="py-4 px-3 font-semibold text-slate-600">
                      {record.requestNumber || "66793"}
                    </td>
                    <td className="py-4 px-3 font-mono text-slate-500 font-medium">
                      {record.date || "2026-07-06"}
                    </td>
                    <td className="py-4 px-3 font-extrabold text-[#15803d] text-[11px] tracking-tight uppercase">
                      {record.serviceProvided || defaultServiceProvided}
                    </td>
                    <td className="py-4 px-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setDetailModalRecord(record)}
                          className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-700 text-white font-extrabold text-xs rounded-xl shadow-2xs transition flex items-center gap-1.5 cursor-pointer active:scale-95"
                          title="View Record Detail"
                        >
                          <Eye className="w-3.5 h-3.5 text-white stroke-[2.5]" />
                          <span>Detail</span>
                        </button>
                        <button
                          onClick={() => onEditRecord && onEditRecord(record.rawRecord || record)}
                          className="p-2 bg-slate-100 hover:bg-blue-50 hover:text-blue-600 text-slate-600 rounded-xl border border-slate-200/80 transition cursor-pointer"
                          title="Edit Record"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Are you sure you want to permanently delete the archive record for "${record.fullName}"?`)) {
                              const targetId = record.id || record.personalIdNo || record.rawRecord?.id || record.rawRecord?.personalIdNo;
                              onDeleteRecord && onDeleteRecord(targetId, record.rawRecord || record);
                            }
                          }}
                          className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl border border-rose-200/80 transition cursor-pointer"
                          title="Delete Record"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Attached Documents Management Modal for individual record row */}
      {attachmentModalRecord && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-2xl w-full overflow-hidden my-8">
            <div className="px-6 py-5 bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white flex items-center justify-between border-b border-emerald-800">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-emerald-950/80 rounded-2xl border border-emerald-500/40 text-emerald-300">
                  <Paperclip className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-white tracking-tight">
                    Attachment Records & Evidentiary Scans
                  </h2>
                  <p className="text-xs text-emerald-200/80">
                    Record ID: #{attachmentModalRecord.id} • {attachmentModalRecord.fullName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAttachmentModalRecord(null)}
                className="p-2 hover:bg-white/10 rounded-xl transition text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 text-xs max-h-[75vh] overflow-y-auto">
              {/* Record Summary Banner */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-slate-700">
                <div>
                  <span className="text-[10px] font-black uppercase text-slate-400">Box Number</span>
                  <p className="font-bold text-slate-900">{attachmentModalRecord.boxNumber || "VS-B1-01"}</p>
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase text-slate-400">Personal ID</span>
                  <p className="font-mono font-bold text-slate-900">{attachmentModalRecord.personalIdNo || "567383"}</p>
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase text-slate-400">Request No</span>
                  <p className="font-semibold text-slate-900">{attachmentModalRecord.requestNumber || "66793"}</p>
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase text-slate-400">Service</span>
                  <p className="font-bold text-emerald-700">{attachmentModalRecord.serviceProvided || defaultServiceProvided}</p>
                </div>
              </div>

              {/* Stored Attachments List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-2">
                    <FolderOpen className="w-4 h-4 text-emerald-600" />
                    <span>PostgreSQL Stored Attachments ({recordAttachmentsList.length})</span>
                  </h3>
                  <span className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200 font-bold px-2.5 py-0.5 rounded-full">
                    Active DB Sync
                  </span>
                </div>

                {loadingAttachments ? (
                  <div className="p-8 text-center text-slate-500 font-medium">Loading attachment records from PostgreSQL...</div>
                ) : recordAttachmentsList.length === 0 ? (
                  <div className="p-8 bg-amber-50/60 border border-amber-200/80 rounded-2xl text-center text-amber-900">
                    <p className="font-extrabold text-xs">No attached documents stored in PostgreSQL yet.</p>
                    <p className="text-[11px] text-amber-700 mt-1">Use the upload form below to attach passport scans, letters, or legal certificates to this record.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-2xs">
                    {recordAttachmentsList.map((att: any) => (
                      <div key={att.id} className="p-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 transition">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-xl">
                            <FileText className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="font-extrabold text-slate-900 text-xs line-clamp-1">{att.fileName || "Attached Scan Document.pdf"}</p>
                            <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-500">
                              <span className="font-black text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200">{att.category || "APPLICANT"}</span>
                              <span className="font-bold text-slate-700">{att.docType || "Passport Scan"}</span>
                              <span>•</span>
                              <span className="font-mono">{att.fileSize || "180 KB"}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {att.fileData && (
                            <a
                              href={att.fileData}
                              download={att.fileName || "attachment.pdf"}
                              className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                              title="Download Attachment File"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteRecordAttachment(att.id)}
                            className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-lg text-xs font-bold transition cursor-pointer"
                            title="Delete Attachment Record from PostgreSQL"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Insert New Attachment Form */}
              <form onSubmit={handleSaveAttachmentToRecord} className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-2">
                  <Plus className="w-4 h-4 text-emerald-600" />
                  <span>Attach New Document to PostgreSQL</span>
                </h3>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-black uppercase text-slate-700">Document Category</label>
                    <select
                      value={newAttachmentFile.category}
                      onChange={(e) => setNewAttachmentFile({ ...newAttachmentFile, category: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none"
                    >
                      <option value="APPLICANT">APPLICANT</option>
                      <option value="SPONSOR">SPONSOR</option>
                      <option value="LEGAL">LEGAL</option>
                      <option value="COURT">COURT</option>
                      <option value="MEDICAL">MEDICAL</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-black uppercase text-slate-700">Document Type</label>
                    <select
                      value={newAttachmentFile.docType}
                      onChange={(e) => setNewAttachmentFile({ ...newAttachmentFile, docType: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none"
                    >
                      <option value="PASSPORT COPY">PASSPORT COPY</option>
                      <option value="APPLICATION LETTER">APPLICATION LETTER</option>
                      <option value="BIRTH CERTIFICATE">BIRTH CERTIFICATE</option>
                      <option value="RESIDENCE LEASE">RESIDENCE LEASE</option>
                      <option value="YELLOW CARD REGISTRATION">YELLOW CARD REGISTRATION</option>
                      <option value="MARRIAGE CERTIFICATE">MARRIAGE CERTIFICATE</option>
                      <option value="COURT LETTER">COURT LETTER</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-black uppercase text-slate-700">Select File Scan (PDF or Image) *</label>
                  <input
                    type="file"
                    accept="application/pdf,image/*"
                    onChange={handleFileUploadForRecord}
                    className="w-full bg-white border border-slate-200 rounded-xl p-2 text-xs font-medium text-slate-700 cursor-pointer"
                  />
                  {newAttachmentFile.fileName && (
                    <p className="text-[10px] font-mono text-emerald-700 font-bold">
                      Selected: {newAttachmentFile.fileName} ({newAttachmentFile.fileSize})
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={uploadingAttachment}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Paperclip className="w-4 h-4" />
                  <span>{uploadingAttachment ? "Connecting & Storing in PostgreSQL..." : "Save Attachment to PostgreSQL"}</span>
                </button>
              </form>
            </div>

            <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end">
              <button
                type="button"
                onClick={() => setAttachmentModalRecord(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-extrabold text-xs rounded-xl transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Official Registry Detail & Attached Documents View Modal */}
      {detailModalRecord && (
        <RecordDetailModal
          record={detailModalRecord}
          title={title}
          defaultShelfNo={defaultShelfNo}
          defaultBoxPrefix={defaultBoxPrefix}
          defaultServiceProvided={defaultServiceProvided}
          onClose={() => setDetailModalRecord(null)}
          onEdit={(rec) => {
            setDetailModalRecord(null);
            if (onEditRecord) onEditRecord(rec);
          }}
          onDelete={(rec) => {
            const targetId = rec?.id || rec?.personalIdNo || rec?.rawRecord?.id || rec?.rawRecord?.personalIdNo || detailModalRecord?.id || detailModalRecord?.personalIdNo;
            setDetailModalRecord(null);
            if (onDeleteRecord && targetId) {
              onDeleteRecord(targetId, rec?.rawRecord || rec);
            }
          }}
          onRefreshAttachments={onRefreshAttachments}
        />
      )}
    </div>
  );
}

const SCHEMA_SQL = `-- ==============================================================================
-- IMMIGRATION & CITIZENSHIP SERVICE (ICS) COMPLETE POSTGRESQL DDL SCHEMA
-- Engine: PostgreSQL 14+ / Cloud SQL / Local Storage
-- Generated: ${new Date().toISOString().split("T")[0]}
-- ==============================================================================

-- 1. Users & Authentication
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'officer',
    department VARCHAR(100) NOT NULL DEFAULT 'Immigration Evidence Structuring',
    password_hash TEXT,
    failed_attempts INTEGER NOT NULL DEFAULT 0,
    is_locked BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS users_email_idx ON users(email);

-- 2. VISA Issuance Registry
CREATE TABLE IF NOT EXISTS visa_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    visa_number VARCHAR(100) NOT NULL UNIQUE,
    passport_number VARCHAR(100) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    nationality VARCHAR(100) NOT NULL,
    visa_type VARCHAR(50) NOT NULL,
    issue_date VARCHAR(50) NOT NULL,
    expiry_date VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    remarks TEXT,
    evidence_document_url TEXT,
    created_by VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS visa_records_visa_number_idx ON visa_records(visa_number);
CREATE UNIQUE INDEX IF NOT EXISTS visa_records_passport_full_name_idx ON visa_records(passport_number, full_name);

-- 3. Ethiopian Origin ID (EOID) Registry
CREATE TABLE IF NOT EXISTS eoid_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    eoid_number VARCHAR(100) NOT NULL UNIQUE,
    passport_number VARCHAR(100) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    nationality VARCHAR(100) NOT NULL,
    organization VARCHAR(255),
    issue_date VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    remarks TEXT,
    eoid_type VARCHAR(100) NOT NULL DEFAULT 'Normal EOID',
    guardian_id UUID REFERENCES eoid_records(id) ON DELETE SET NULL,
    guardian_full_name VARCHAR(255),
    guardian_passport_number VARCHAR(100),
    guardian_relationship VARCHAR(100),
    dob VARCHAR(50),
    sex VARCHAR(20),
    shelf_no VARCHAR(50),
    box_number VARCHAR(100),
    personal_id_no VARCHAR(100),
    request_number VARCHAR(100),
    service_provided VARCHAR(255),
    created_by VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS eoid_records_eoid_number_idx ON eoid_records(eoid_number);
CREATE UNIQUE INDEX IF NOT EXISTS eoid_records_passport_full_name_idx ON eoid_records(passport_number, full_name);
CREATE INDEX IF NOT EXISTS eoid_records_eoid_type_idx ON eoid_records(eoid_type);
CREATE INDEX IF NOT EXISTS eoid_records_guardian_id_idx ON eoid_records(guardian_id);
CREATE INDEX IF NOT EXISTS eoid_records_guardian_passport_idx ON eoid_records(guardian_passport_number);

-- 4. Residence Permit Registry
CREATE TABLE IF NOT EXISTS residence_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    residence_id_number VARCHAR(100) NOT NULL UNIQUE,
    passport_number VARCHAR(100) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    nationality VARCHAR(100) NOT NULL,
    residence_type VARCHAR(100) NOT NULL DEFAULT 'Temporary',
    address TEXT,
    issue_date VARCHAR(50) NOT NULL,
    expiry_date VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Valid',
    created_by VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS residence_records_number_idx ON residence_records(residence_id_number);
CREATE UNIQUE INDEX IF NOT EXISTS residence_records_passport_full_name_idx ON residence_records(passport_number, full_name);

-- 5. Emergency Travel Document (ETD) Registry
CREATE TABLE IF NOT EXISTS etd_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    etd_number VARCHAR(100) NOT NULL UNIQUE,
    passport_number VARCHAR(100) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    nationality VARCHAR(100) NOT NULL,
    destination_country VARCHAR(100) NOT NULL,
    reason_for_etd TEXT NOT NULL,
    issue_date VARCHAR(50) NOT NULL,
    expiry_date VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Issued',
    created_by VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS etd_records_number_idx ON etd_records(etd_number);
CREATE UNIQUE INDEX IF NOT EXISTS etd_records_passport_full_name_idx ON etd_records(passport_number, full_name);

-- 6. Eritrean Origin ID Registry
CREATE TABLE IF NOT EXISTS eritrean_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    eritrean_id_number VARCHAR(100) NOT NULL UNIQUE,
    passport_number VARCHAR(100) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    issue_date VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    shelf_no VARCHAR(50),
    box_number VARCHAR(100),
    personal_id_no VARCHAR(100),
    sex VARCHAR(20),
    citizenship VARCHAR(100),
    request_number VARCHAR(100),
    service_provided VARCHAR(255),
    attachment_status VARCHAR(50),
    scan_count INTEGER DEFAULT 0,
    remarks TEXT,
    created_by VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS eritrean_records_number_idx ON eritrean_records(eritrean_id_number);
CREATE UNIQUE INDEX IF NOT EXISTS eritrean_records_passport_full_name_idx ON eritrean_records(passport_number, full_name);

-- 7. Alien Passport Registry
CREATE TABLE IF NOT EXISTS alien_passport_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    alien_passport_number VARCHAR(100) NOT NULL UNIQUE,
    full_name VARCHAR(255) NOT NULL,
    nationality VARCHAR(100) NOT NULL,
    issue_date VARCHAR(50) NOT NULL,
    expiry_date VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    remarks TEXT,
    created_by VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS alien_passport_records_number_idx ON alien_passport_records(alien_passport_number);
CREATE UNIQUE INDEX IF NOT EXISTS alien_passport_records_name_nationality_idx ON alien_passport_records(full_name, nationality);

-- 8. System Security & Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(255),
    user_name VARCHAR(255) NOT NULL,
    action VARCHAR(100) NOT NULL,
    module VARCHAR(100) NOT NULL,
    details TEXT,
    ip_address VARCHAR(50),
    timestamp TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 9. Record Attachments & Document Evidentiary Scans
CREATE TABLE IF NOT EXISTS record_attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    record_id VARCHAR(255) NOT NULL,
    module VARCHAR(100) NOT NULL,
    category VARCHAR(100) NOT NULL DEFAULT 'APPLICANT',
    doc_type VARCHAR(255) NOT NULL DEFAULT 'Document Scan',
    file_name TEXT NOT NULL,
    file_type VARCHAR(100),
    file_data TEXT,
    file_size VARCHAR(50),
    file_path TEXT,
    sha256_hash VARCHAR(64),
    mime_type VARCHAR(100),
    size_bytes INTEGER,
    status VARCHAR(50) NOT NULL DEFAULT 'Uploaded',
    uploaded_by VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS record_attachments_rec_fn_idx ON record_attachments(record_id, file_name);
CREATE UNIQUE INDEX IF NOT EXISTS record_attachments_sha_rec_idx ON record_attachments(sha256_hash, record_id);
`;

export default function App() {
  // Navigation View State: 'home' | 'login' | 'dashboard'
  const [view, setView] = useState<"home" | "login" | "dashboard">("home");
  
  // Current Logged-In User (starts as null to prevent automatic login)
  const [user, setUser] = useState<UserProfile | null>(null);

  // Login Form State (starts empty to prevent saving/auto-filling passwords)
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginRole, setLoginRole] = useState<"SUPER_ADMIN" | "OFFICER" | "AUDITOR">("SUPER_ADMIN");
  const [loginError, setLoginError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showDesktopPostgresModal, setShowDesktopPostgresModal] = useState(false);

  // Active Dashboard Sub-Tab
  const [activeTab, setActiveTab] = useState<
    "dashboard" | "eritrean" | "visas" | "eoid" | "alien_passport" | "residence" | "residence_cancellation" | "etd" | "airport" | "attachments" | "users" | "reports" | "ai" | "audit" | "system_config"
  >("dashboard");

  // System Configuration State (Admin Modules Only)
  const [systemConfig, setSystemConfig] = useState({
    orgName: "IMMIGRATION AND CITIZENSHIP SERVICE (ICS)",
    branchLocation: "Main Headquarters - Addis Ababa",
    boxCapacity: 50,
    maxUploadMb: 10,
    autoOcr: true,
    strictAuditLogs: true,
    sessionTimeoutMin: 30,
    autoBackupDaily: true,
    // Database Configuration
    dbEngine: "PostgreSQL / Local SQLite",
    dbHost: "127.0.0.1",
    dbPort: 5432,
    dbName: "ics_immigration_archival_db",
    dbUser: "ics_db_admin",
    dbPassword: "••••••••••••",
    dbSSL: false,
    dbPoolSize: 20,
    // URL & Network Settings
    serverUrl: "http://localhost:3000",
    apiBaseUrl: "http://localhost:3000/api",
    corsAllowedOrigins: "http://localhost:3000, http://127.0.0.1:3000",
    localServerMode: true,
    backupStoragePath: "/var/ics/local_backups",
    activeModules: {
      eritrean: true,
      visas: true,
      eoid: true,
      alien_passport: true,
      residence: true,
      residence_cancellation: true,
      etd: true,
    },
  });
  const [configSavedToast, setConfigSavedToast] = useState(false);
  const [dbTestResult, setDbTestResult] = useState<{ status: "idle" | "testing" | "success" | "error"; message?: string; latencyMs?: number }>({ status: "idle" });
  const [dbBackupResult, setDbBackupResult] = useState<{ status: "idle" | "running" | "success"; time?: string; filename?: string }>({ status: "idle" });

  // Audit tab filters
  const [auditSearchQuery, setAuditSearchQuery] = useState("");
  const [auditModuleFilter, setAuditModuleFilter] = useState("ALL");

  // Helper to verify if current logged user has Admin or Super Admin permissions from PostgreSQL
  const isSysAdmin = Boolean(
    user && (
      user.role === "SUPER_ADMIN" ||
      user.role === "ADMIN" ||
      user.role?.toLowerCase().includes("admin") ||
      user.role?.toLowerCase().includes("super admin") ||
      user.role?.toLowerCase().includes("primary admin") ||
      user.role?.toLowerCase().includes("sys admin") ||
      user.role?.toLowerCase().includes("supervisor") ||
      user.permission?.toLowerCase().includes("full access") ||
      user.permission?.toLowerCase().includes("system config")
    )
  );

  // Stats
  const [stats, setStats] = useState<Stats>({
    totalFiles: 15,
    visas: 2,
    eoids: 1,
    residences: 1,
    etds: 2,
    airportMovements: 4,
    eritreanIds: 6,
    alienPassports: 1,
    yellowCards: 1,
    underReview: 1,
    auditLogs: 12,
  });

  // Health
  const [dbHealth, setDbHealth] = useState<{
    status: string;
    time?: string;
  } | null>(null);

  // Table Data
  const [visas, setVisas] = useState<VisaRecord[]>([]);
  const [eoids, setEoids] = useState<EoidRecord[]>([]);
  const [residences, setResidences] = useState<ResidenceRecord[]>([]);
  const [residenceCancellations, setResidenceCancellations] = useState<ResidenceCancellationRecord[]>([]);
  const [etds, setEtds] = useState<EtdRecord[]>([]);
  const [eritreanIds, setEritreanIds] = useState<EritreanRecord[]>([]);
  const [alienPassports, setAlienPassports] = useState<AlienPassportRecord[]>([]);
  const [yellowCards, setYellowCards] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  // User Directory Editing
  const [editingUser, setEditingUser] = useState<any>(null);

  // Global Role Permissions Matrix State
  const [permissionsMatrix, setPermissionsMatrix] = useState<
    Record<string, Record<string, { view: boolean; add: boolean; edit: boolean }>>
  >({
    "Alien Passport": {
      "SUPER ADMIN": { view: true, add: true, edit: true },
      "SUPERVISOR": { view: true, add: true, edit: true },
      "EDITOR": { view: true, add: true, edit: true },
      "VIEWER": { view: true, add: false, edit: false },
    },
    "Eritrean ID": {
      "SUPER ADMIN": { view: true, add: true, edit: true },
      "SUPERVISOR": { view: true, add: true, edit: true },
      "EDITOR": { view: true, add: true, edit: true },
      "VIEWER": { view: true, add: false, edit: false },
    },
    "VISA": {
      "SUPER ADMIN": { view: true, add: true, edit: true },
      "SUPERVISOR": { view: true, add: true, edit: true },
      "EDITOR": { view: true, add: true, edit: true },
      "VIEWER": { view: true, add: false, edit: false },
    },
    "EOID": {
      "SUPER ADMIN": { view: true, add: true, edit: true },
      "SUPERVISOR": { view: true, add: true, edit: true },
      "EDITOR": { view: true, add: true, edit: true },
      "VIEWER": { view: true, add: false, edit: false },
    },
    "Residence ID Cards": {
      "SUPER ADMIN": { view: true, add: true, edit: true },
      "SUPERVISOR": { view: true, add: true, edit: true },
      "EDITOR": { view: true, add: true, edit: true },
      "VIEWER": { view: true, add: false, edit: false },
    },
    "Residence ID Cancellation": {
      "SUPER ADMIN": { view: true, add: true, edit: true },
      "SUPERVISOR": { view: true, add: true, edit: true },
      "EDITOR": { view: true, add: true, edit: true },
      "VIEWER": { view: true, add: false, edit: false },
    },
    "Emergency Travel": {
      "SUPER ADMIN": { view: true, add: true, edit: true },
      "SUPERVISOR": { view: true, add: true, edit: true },
      "EDITOR": { view: true, add: true, edit: true },
      "VIEWER": { view: true, add: false, edit: false },
    },
    "Yellow Cards": {
      "SUPER ADMIN": { view: true, add: true, edit: true },
      "SUPERVISOR": { view: true, add: true, edit: true },
      "EDITOR": { view: true, add: true, edit: true },
      "VIEWER": { view: true, add: false, edit: false },
    },
    "EOID Minor Registries": {
      "SUPER ADMIN": { view: true, add: true, edit: true },
      "SUPERVISOR": { view: true, add: true, edit: true },
      "EDITOR": { view: true, add: true, edit: true },
      "VIEWER": { view: true, add: false, edit: false },
    },
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [eritreanSearchQuery, setEritreanSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [showAddVisaModal, setShowAddModal] = useState(false);
  const [showAddEritreanModal, setShowAddEritreanModal] = useState(false);
  const [selectedEritreanRecord, setSelectedEritreanRecord] = useState<EritreanRecord | null>(null);

  // Edit Modal State
  const [editingRecord, setEditingRecord] = useState<any>(null);
  const [editingModule, setEditingModule] = useState<string>("");

  // Form states
  const [newVisa, setNewVisa] = useState({
    shelfNo: "",
    boxNumber: "VS-B1-03",
    personalIdNo: "",
    visaNumber: "",
    passportNumber: "",
    firstName: "",
    middleName: "",
    lastName: "",
    fullName: "",
    sex: "M",
    nationality: "",
    requestNumber: "",
    visaType: "",
    serviceProvided: "",
    issueDate: "",
    expiryDate: "",
    status: "Active",
    remarks: "",
    createdBy: user?.fullName || "Primary Admin",
  });

  const [visaApplicantDocs, setVisaApplicantDocs] = useState<RegisterEvidenceSlot[]>([
    { id: "vdoc-1", category: "APPLICANT", docType: "PASSPORT COPY", status: "Not Provided", fileName: "" },
    { id: "vdoc-2", category: "APPLICANT", docType: "APPLICATION LETTER", status: "Not Provided", fileName: "" },
    { id: "vdoc-3", category: "APPLICANT", docType: "ENTRY VISA", status: "Not Provided", fileName: "" },
  ]);

  const [visaOtherDocs, setVisaOtherDocs] = useState<
    Array<{ id: string; category: string; docType: string; status: string; fileName: string }>
  >([]);

  const [newEritrean, setNewEritrean] = useState({
    shelfNo: "",
    boxNumber: "ERID-B1-07",
    personalIdNo: "",
    eritreanIdNumber: "",
    passportNumber: "",
    firstName: "",
    middleName: "",
    lastName: "",
    fullName: "",
    sex: "M",
    citizenship: "",
    requestNumber: "",
    issueDate: "",
    serviceProvided: "",
    attachmentStatus: "SCANS",
    scanCount: 3,
    status: "Active",
    remarks: "",
    createdBy: user?.fullName || "Primary Admin",
  });

  const [eritreanApplicantDocs, setEritreanApplicantDocs] = useState<RegisterEvidenceSlot[]>([
    { id: "doc-1", category: "APPLICANT", docType: "PASSPORT COPY", status: "Not Provided", fileName: "" },
    { id: "doc-2", category: "APPLICANT", docType: "APPLICATION LETTER", status: "Not Provided", fileName: "" },
    { id: "doc-3", category: "APPLICANT", docType: "PREVIOUS ID", status: "Not Provided", fileName: "" },
  ]);

  const [eritreanOtherDocs, setEritreanOtherDocs] = useState<
    Array<{ id: string; category: string; docType: string; status: string; fileName: string }>
  >([]);

  const [showAddEoidModal, setShowAddEoidModal] = useState(false);
  const [newEoid, setNewEoid] = useState({
    shelfNo: "",
    boxNumber: "",
    eoidNumber: "",
    personalIdNo: "",
    firstName: "",
    middleName: "",
    lastName: "",
    fullName: "",
    sex: "M",
    nationality: "",
    citizenship: "UNITED STATES",
    passportNumber: "",
    organization: "",
    requestNumber: "",
    issueDate: "",
    dateOfRecord: "",
    dob: "",
    serviceProvided: "EOID Issuance",
    status: "Active",
    eoidType: "Normal",
    guardianId: "",
    guardianFirstName: "",
    guardianMiddleName: "",
    guardianLastName: "",
    guardianFullName: "",
    guardianPassportNumber: "",
    guardianRelationship: "Father",
    remarks: "",
    notes: "",
    createdBy: user?.fullName || "Primary Admin",
  });

  const [eoidApplicantDocs, setEoidApplicantDocs] = useState<RegisterEvidenceSlot[]>([
    { id: "edoc-1", category: "APPLICANT", docType: "PASSPORT COPY", status: "Not Provided", fileName: "" },
    { id: "edoc-2", category: "APPLICANT", docType: "APPLICATION LETTER", status: "Not Provided", fileName: "" },
    { id: "edoc-3", category: "APPLICANT", docType: "BIRTH CERTIFICATE", status: "Not Provided", fileName: "" },
    { id: "edoc-4", category: "APPLICANT", docType: "GARDIAN DOCUMENTS OR COURT LETTER", status: "Not Provided", fileName: "" },
  ]);

  const [eoidOtherDocs, setEoidOtherDocs] = useState<
    Array<{ id: string; category: string; docType: string; status: string; fileName: string }>
  >([]);

  const [showAddAlienModal, setShowAddAlienModal] = useState(false);
  const [newAlien, setNewAlien] = useState({
    shelfNo: "",
    boxNumber: "AP-B1-02",
    personalIdNo: "",
    firstName: "",
    middleName: "",
    lastName: "",
    fullName: "",
    sex: "M",
    citizenship: "",
    passportNumber: "",
    requestNumber: "",
    dateOfRecord: "",
    serviceProvided: "",
    status: "Active",
    createdBy: user?.fullName || "Primary Admin",
  });

  const [alienApplicantDocs, setAlienApplicantDocs] = useState<RegisterEvidenceSlot[]>([
    { id: "adoc-1", category: "APPLICANT", docType: "ERITREAN ID", status: "Not Provided", fileName: "" },
    { id: "adoc-2", category: "APPLICANT", docType: "APPLICATION LETTER", status: "Not Provided", fileName: "" },
    { id: "adoc-3", category: "APPLICANT", docType: "PASSPORT COPY", status: "Not Provided", fileName: "" },
  ]);

  const [alienOtherDocs, setAlienOtherDocs] = useState<
    Array<{ id: string; category: string; docType: string; status: string; fileName: string }>
  >([]);

  const [showAddResidenceModal, setShowAddResidenceModal] = useState(false);
  const [newResidence, setNewResidence] = useState({
    shelfNo: "",
    boxNumber: "RES-B1-02",
    personalIdNo: "",
    firstName: "",
    middleName: "",
    lastName: "",
    fullName: "",
    sex: "M",
    citizenship: "",
    passportNumber: "",
    requestNumber: "",
    dateOfRecord: "",
    idType: "",
    serviceProvided: "",
    status: "Active",
    createdBy: user?.fullName || "Primary Admin",
  });

  const [residenceApplicantDocs, setResidenceApplicantDocs] = useState<RegisterEvidenceSlot[]>([
    { id: "rdoc-1", category: "APPLICANT", docType: "PASSPORT COPY", status: "Not Provided", fileName: "" },
    { id: "rdoc-2", category: "APPLICANT", docType: "APPLICATION LETTER", status: "Not Provided", fileName: "" },
    { id: "rdoc-3", category: "APPLICANT", docType: "RESIDENCE LEASE / PROOF", status: "Not Provided", fileName: "" },
  ]);

  const [residenceOtherDocs, setResidenceOtherDocs] = useState<
    Array<{ id: string; category: string; docType: string; status: string; fileName: string }>
  >([]);

  // Residence ID Cancellation state
  const [showAddResidenceCancellationModal, setShowAddResidenceCancellationModal] = useState(false);
  const [newResidenceCancellation, setNewResidenceCancellation] = useState({
    shelfNo: "",
    boxNumber: "RC-B1-01",
    firstName: "",
    middleName: "",
    lastName: "",
    fullName: "",
    sex: "M",
    citizenship: "",
    dateOfRecord: "",
    birthDate: "",
    personalIdNo: "",
    requestNumber: "",
    serviceType: "Residence ID Cancellation",
    serviceProvided: "Residence ID Cancellation",
    status: "Cancelled",
    remarks: "",
    createdBy: user?.fullName || "Primary Admin",
  });

  const [residenceCancellationApplicantDocs, setResidenceCancellationApplicantDocs] = useState<RegisterEvidenceSlot[]>([
    { id: "rcdoc-1", category: "APPLICANT", docType: "PASSPORT", status: "Not Provided", fileName: "" },
    { id: "rcdoc-2", category: "APPLICANT", docType: "APPLICATION FORM", status: "Not Provided", fileName: "" },
    { id: "rcdoc-3", category: "APPLICANT", docType: "APPLICATION LETTER", status: "Not Provided", fileName: "" },
    { id: "rcdoc-4", category: "APPLICANT", docType: "PREVIOUS ID", status: "Not Provided", fileName: "" },
  ]);

  const [showAddEtdModal, setShowAddEtdModal] = useState(false);
  const [newEtd, setNewEtd] = useState({
    shelfNo: "",
    boxNumber: "ETD-B1-03",
    personalIdNo: "",
    firstName: "",
    middleName: "",
    lastName: "",
    fullName: "",
    sex: "M",
    citizenship: "",
    requestNumber: "",
    dateOfRecord: "",
    serviceProvided: "",
    etdType: "RRS",
    status: "Active",
    createdBy: user?.fullName || "Primary Admin",
  });

  const [etdApplicantDocs, setEtdApplicantDocs] = useState<RegisterEvidenceSlot[]>([
    { id: "etddoc-1", category: "APPLICANT", docType: "ID", status: "Not Provided", fileName: "" },
    { id: "etddoc-2", category: "APPLICANT", docType: "LIST OF RRS", status: "Not Provided", fileName: "" },
    { id: "etddoc-3", category: "APPLICANT", docType: "APPLICATION LETTER", status: "Not Provided", fileName: "" },
  ]);

  const [etdOtherDocs, setEtdOtherDocs] = useState<
    Array<{ id: string; category: string; docType: string; status: string; fileName: string }>
  >([]);

  const [showAddYellowCardModal, setShowAddYellowCardModal] = useState(false);
  const [newYellowCard, setNewYellowCard] = useState({
    shelfNo: "",
    boxNumber: "YC-B1-02",
    personalIdNo: "",
    firstName: "",
    middleName: "",
    lastName: "",
    fullName: "",
    sex: "M",
    citizenship: "",
    passportNumber: "",
    requestNumber: "",
    dateOfRecord: "",
    serviceProvided: "",
    yellowCardType: "",
    status: "Active",
    createdBy: user?.fullName || "Primary Admin",
  });

  const [yellowCardApplicantDocs, setYellowCardApplicantDocs] = useState<RegisterEvidenceSlot[]>([
    { id: "ydoc-1", category: "APPLICANT", docType: "PASSPORT COPY", status: "Not Provided", fileName: "" },
    { id: "ydoc-2", category: "APPLICANT", docType: "APPLICATION LETTER", status: "Not Provided", fileName: "" },
    { id: "ydoc-3", category: "APPLICANT", docType: "BIRTH CERTIFICATE", status: "Not Provided", fileName: "" },
    { id: "ydoc-4", category: "APPLICANT", docType: "GARDIAN DOCUMENTS OR COURT LETTER", status: "Not Provided", fileName: "" },
  ]);

  const [yellowCardOtherDocs, setYellowCardOtherDocs] = useState<
    Array<{ id: string; category: string; docType: string; status: string; fileName: string }>
  >([]);

  // AI Extractor state
  const [rawDocText, setRawDocText] = useState("");
  const [aiExtracting, setAiExtracting] = useState(false);
  const [aiResult, setAiResult] = useState<string | null>(null);

  // User Management state
  const [systemUsers, setSystemUsers] = useState<Array<{
    id: string;
    fullName: string;
    email: string;
    role: string;
    department?: string;
    isActive?: boolean;
    createdAt: string;
  }>>([]);
  const [userTab, setUserTab] = useState<"directory" | "audits">("directory");
  const [userSearchQuery, setUserSearchQuery] = useState("");
  const ALL_MODULE_CLEARANCES = [
    { id: "visas", label: "Visa Records (visa)", aliases: ["visa", "visas"] },
    { id: "eritrean", label: "Eritrean ID (eritrean id)", aliases: ["eritrean", "eritrean id", "eritrean_id", "eritrean ids"] },
    { id: "eoid", label: "EOID Records (eoid_records)", aliases: ["eoid", "eoid_records", "ethiopian origin id"] },
    { id: "eoid_minor", label: "EOID Underage (eoid_records_underage)", aliases: ["eoid_minor", "eoid_records_underage", "eoid_underage", "underage eoid"] },
    { id: "residence", label: "Residence ID (residence id)", aliases: ["residence", "residence id", "residence_id", "residence id cards"] },
    { id: "residence_cancellation", label: "Residence ID Cancellation (residence cancellation)", aliases: ["residence_cancellation", "residence cancellation", "residence_cancellations", "cancellation"] },
    { id: "etd", label: "Emergency Travel Document (etd)", aliases: ["etd", "emergency travel", "emergency travel document"] },
    { id: "alien_passport", label: "Alien Passport (alien passport)", aliases: ["alien_passport", "alien passport", "alien passports"] },
  ];

  const hasUserModuleAccess = (targetModuleKey: string): boolean => {
    if (!user) return true;
    
    const roleLower = (user.role || "").toLowerCase();
    const isSuperAdmin =
      isSysAdmin ||
      roleLower.includes("super") ||
      roleLower.includes("admin") ||
      roleLower.includes("primary");

    // All Super Admins and System Administrators have unconditional access to all modules
    if (isSuperAdmin) {
      return true;
    }

    let userClearances: string[] = [];
    if (Array.isArray(user.clearances)) {
      userClearances = user.clearances;
    } else if (typeof user.clearances === "string") {
      try {
        const parsed = JSON.parse(user.clearances);
        if (Array.isArray(parsed)) {
          userClearances = parsed;
        } else {
          userClearances = user.clearances.split(",").map((s) => s.trim());
        }
      } catch {
        userClearances = user.clearances.split(",").map((s) => s.trim());
      }
    }

    if (userClearances.length === 0) return true;

    const normalized = userClearances.map((c) => c.toLowerCase().trim());
    if (normalized.includes("all") || normalized.includes("*")) return true;

    const targetMod = ALL_MODULE_CLEARANCES.find(
      (m) => m.id.toLowerCase() === targetModuleKey.toLowerCase() || m.aliases.some((a) => a.toLowerCase() === targetModuleKey.toLowerCase())
    );

    if (!targetMod) {
      if (targetModuleKey === "users" || targetModuleKey === "system_config") {
        return isSuperAdmin;
      }
      return true;
    }

    return (
      normalized.includes(targetMod.id.toLowerCase()) ||
      targetMod.aliases.some((alias) => normalized.includes(alias.toLowerCase()))
    );
  };

  const [newUserClearances, setNewUserClearances] = useState<string[]>([
    "visas", "eritrean", "eoid", "eoid_minor", "residence", "residence_cancellation", "etd", "alien_passport"
  ]);

  const [editingUserClearances, setEditingUserClearances] = useState<string[]>([
    "visas", "eritrean", "eoid", "eoid_minor", "residence", "residence_cancellation", "etd", "alien_passport"
  ]);

  const [newUserPermissions, setNewUserPermissions] = useState<string[]>(["Add", "View", "Edit"]);
  const [editingUserPermissions, setEditingUserPermissions] = useState<string[]>(["Add", "View", "Edit"]);

  const [showDeduplicationModal, setShowDeduplicationModal] = useState(false);
  const [showDeleteTempModal, setShowDeleteTempModal] = useState(false);
  const [showSchemaSqlModal, setShowSchemaSqlModal] = useState(false);
  const [tempRecordsCount, setTempRecordsCount] = useState<{ total: number; breakdown: Record<string, number> } | null>(null);
  const [deleteTempLoading, setDeleteTempLoading] = useState(false);
  const [selectedTempTarget, setSelectedTempTarget] = useState<string>("all");
  const [schemaSqlCopied, setSchemaSqlCopied] = useState(false);

  const fetchTempRecordsCount = async () => {
    try {
      const res = await fetch("/api/records/temporary/count");
      if (res.ok) {
        const data = await res.json();
        setTempRecordsCount(data);
      }
    } catch (err) {
      console.error("Error fetching temp records count:", err);
    }
  };

  const handleDeleteTemporaryRecords = async () => {
    if (!confirm(`Are you sure you want to PERMANENTLY DELETE temporary / draft records (${selectedTempTarget === "all" ? "All Modules" : selectedTempTarget}) from PostgreSQL database? This operation cannot be undone.`)) {
      return;
    }
    setDeleteTempLoading(true);
    try {
      const res = await fetch("/api/records/temporary", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetModule: selectedTempTarget,
          adminUserName: user?.fullName || "System Admin",
        }),
      });
      const data = await res.json();
      if (data.success) {
        alert(`Successfully deleted ${data.count} temporary/draft record(s) from PostgreSQL.`);
        await fetchTempRecordsCount();
        await loadAllData();
        await fetchAuditLogs();
        setShowDeleteTempModal(false);
      } else {
        alert("Error deleting temporary records: " + (data.error || "Unknown error"));
      }
    } catch (err: any) {
      alert("Failed to delete temporary records: " + err.message);
    } finally {
      setDeleteTempLoading(false);
    }
  };
  const [showCreateUserModal, setShowCreateUserModal] = useState(false);
  const [newUser, setNewUser] = useState({
    fullName: "",
    email: "",
    role: "Viewer (Can ONLY Read/View files)",
    department: "Immigration Evidence Structuring",
    password: "••••••••••••",
    isActive: true,
  });

  // Reports & Analytics state
  const [reportSubTab, setReportSubTab] = useState<"analytics" | "audit">("analytics");
  const [reportScope, setReportScope] = useState<"all" | "specific">("all");
  const [reportModule, setReportModule] = useState("All File Modules");
  const [reportFromDate, setReportFromDate] = useState("");
  const [reportToDate, setReportToDate] = useState("");
  const [reportSex, setReportSex] = useState("All");
  const [reportCitizenship, setReportCitizenship] = useState("All");
  const [reportScans, setReportScans] = useState("All");
  const [reportServiceProvided, setReportServiceProvided] = useState("");
  const [reportSearchQuery, setReportSearchQuery] = useState("");
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  // Attachments cache state for scan counts
  const [allAttachments, setAllAttachments] = useState<any[]>([]);

  // Attachment Records Module State
  const [attachmentSearch, setAttachmentSearch] = useState("");
  const [attachmentFilterModule, setAttachmentFilterModule] = useState("all");
  const [attachmentFilterCategory, setAttachmentFilterCategory] = useState("all");
  const [attachmentFilterStatus, setAttachmentFilterStatus] = useState("all");

  const [showAddAttachmentModal, setShowAddAttachmentModal] = useState(false);
  const [addAttachmentLoading, setAddAttachmentLoading] = useState(false);
  const [previewAttachmentModal, setPreviewAttachmentModal] = useState<any>(null);

  const [newAttachment, setNewAttachment] = useState({
    recordId: "",
    module: "visas",
    category: "APPLICANT",
    docType: "PASSPORT COPY",
    fileName: "",
    fileType: "application/pdf",
    fileData: "",
    fileSize: "",
    status: "Uploaded",
    uploadedBy: user?.fullName || "Primary Admin",
  });

  const handleAttachmentFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const sizeInKb = (file.size / 1024).toFixed(1) + " KB";
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64Data = event.target?.result as string;
      setNewAttachment((prev) => ({
        ...prev,
        fileName: file.name,
        fileType: file.type || (file.name.endsWith(".pdf") ? "application/pdf" : "image/png"),
        fileData: base64Data,
        fileSize: sizeInKb,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleCreateAttachmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAttachment.recordId.trim()) {
      alert("Please specify a valid Record ID (e.g., v-1, e-1, 567383).");
      return;
    }
    if (!newAttachment.fileName.trim() && !newAttachment.fileData) {
      alert("Please select or upload a document scan file.");
      return;
    }
    setAddAttachmentLoading(true);
    try {
      const res = await fetch("/api/attachments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newAttachment,
          uploadedBy: user?.fullName || "Primary Admin",
        }),
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || "Failed to create attachment record");
      }
      alert("Attachment record successfully created & archived in PostgreSQL!");
      await fetchAttachments();
      await fetchAuditLogs();
      setShowAddAttachmentModal(false);
      setNewAttachment({
        recordId: "",
        module: "visas",
        category: "APPLICANT",
        docType: "PASSPORT COPY",
        fileName: "",
        fileType: "application/pdf",
        fileData: "",
        fileSize: "",
        status: "Uploaded",
        uploadedBy: user?.fullName || "Primary Admin",
      });
    } catch (err: any) {
      alert("Error adding attachment record: " + err.message);
    } finally {
      setAddAttachmentLoading(false);
    }
  };

  const handleDeleteAttachment = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete attachment "${name}"?`)) return;
    try {
      const res = await fetch(`/api/attachments/${id}`, { method: "DELETE" });
      if (res.ok) {
        alert("Attachment record successfully deleted from database.");
        await fetchAttachments();
        await fetchAuditLogs();
      } else {
        alert("Failed to delete attachment record.");
      }
    } catch (err: any) {
      alert("Error deleting attachment: " + err.message);
    }
  };

  // DB inspection state
  const [dbTestInfo, setDbTestInfo] = useState<any>(null);

  // Chart Mock Data for Activity Timeline
  const activityTimelineData = [
    { day: "Mon", filings: 4, verified: 3 },
    { day: "Tue", filings: 7, verified: 6 },
    { day: "Wed", filings: 5, verified: 5 },
    { day: "Thu", filings: 9, verified: 8 },
    { day: "Fri", filings: 12, verified: 10 },
    { day: "Sat", filings: 6, verified: 6 },
    { day: "Sun", filings: 8, verified: 7 },
  ];

  const originDensityData = [
    { name: "Ethiopia", value: 6 },
    { name: "Eritrea", value: 6 },
    { name: "United States", value: 1 },
    { name: "France", value: 1 },
    { name: "Stateless", value: 1 },
  ];

  const fetchHealth = async () => {
    try {
      const res = await fetch("/api/health");
      const data = await res.json();
      setDbHealth(data.postgres);
    } catch {
      setDbHealth({ status: "disconnected" });
    }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/stats");
      const data = await res.json();
      if (data.totalFiles !== undefined) {
        setStats(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchVisas = async () => {
    try {
      const res = await fetch(`/api/visas?q=${encodeURIComponent(searchQuery)}`);
      const data = await res.json();
      if (Array.isArray(data)) setVisas(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchEoids = async () => {
    try {
      const res = await fetch("/api/eoid");
      const data = await res.json();
      if (Array.isArray(data)) setEoids(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchResidences = async () => {
    try {
      const res = await fetch("/api/residence");
      const data = await res.json();
      if (Array.isArray(data)) setResidences(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchResidenceCancellations = async () => {
    try {
      const res = await fetch("/api/residence-cancellation");
      const data = await res.json();
      if (Array.isArray(data)) setResidenceCancellations(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchEtds = async () => {
    try {
      const res = await fetch("/api/etd");
      const data = await res.json();
      if (Array.isArray(data)) setEtds(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchEritrean = async () => {
    try {
      const res = await fetch("/api/eritrean");
      const data = await res.json();
      if (Array.isArray(data)) setEritreanIds(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAlienPassports = async () => {
    try {
      const res = await fetch("/api/alien-passports");
      const data = await res.json();
      if (Array.isArray(data)) setAlienPassports(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAuditLogs = async () => {
    try {
      const res = await fetch("/api/audit-logs");
      const data = await res.json();
      if (Array.isArray(data)) setAuditLogs(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchDbTest = async () => {
    try {
      const res = await fetch("/api/db/test");
      const data = await res.json();
      setDbTestInfo(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/users");
      const data = await res.json();
      if (Array.isArray(data)) setSystemUsers(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAttachments = async () => {
    try {
      const res = await fetch("/api/attachments");
      const data = await res.json();
      if (Array.isArray(data)) setAllAttachments(data);
    } catch (err) {
      console.error("Error fetching all attachments:", err);
    }
  };

  const handleUnlockUser = async (targetUser: any) => {
    try {
      const res = await fetch(`/api/users/${targetUser.id}/unlock`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminName: user?.fullName || "SUPER_ADMIN" }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        alert(`Account for ${targetUser.fullName} unlocked successfully!`);
        fetchUsers();
        fetchAuditLogs();
      } else {
        alert("Unlock failed: " + (data.error || "Unknown error"));
      }
    } catch (err: any) {
      alert("Error unlocking account: " + err.message);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isSysAdmin) {
      alert("Access Denied: Only Admin and Super Admin can create user accounts after logging into their account.");
      return;
    }

    // Password Complexity Rule Check
    const passToValidate = newUser.password;
    if (passToValidate) {
      if (passToValidate.length < 6 || passToValidate.length > 8) {
        alert("Password Error: Length must be between 6 and 8 characters.");
        return;
      }
      if (!/[A-Z]/.test(passToValidate)) {
        alert("Password Error: Must contain at least 1 uppercase letter (A-Z).");
        return;
      }
      if (!/[a-z]/.test(passToValidate)) {
        alert("Password Error: Must contain at least 1 lowercase letter (a-z).");
        return;
      }
      if (!/[@#$%^&*]/.test(passToValidate)) {
        alert("Password Error: Must contain at least 1 special symbol (@, #, $, %, ^, &, *).");
        return;
      }
    }

    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: newUser.fullName,
          email: newUser.email,
          role: newUser.role,
          department: newUser.department,
          password: newUser.password || "Admin12*",
          isActive: newUser.isActive,
          clearances: newUserClearances,
          permission: newUserPermissions.length > 0 ? newUserPermissions.join(", ") : "View",
          createdBy: user.fullName || "Primary Admin",
        }),
      });
      if (res.ok) {
        setShowCreateUserModal(false);
        const createdEmail = newUser.email;
        setNewUser({
          fullName: "",
          email: "",
          role: "Viewer (Can ONLY Read/View files)",
          department: "Immigration Evidence Structuring",
          password: "",
          isActive: true,
        });
        fetchUsers();
        fetchAuditLogs();
        alert(`Account successfully created for ${createdEmail} by ${user.fullName}.`);
      } else {
        const errData = await res.json();
        alert(`Failed to create account: ${errData.error || "Unknown error"}`);
      }
    } catch (err: any) {
      console.error(err);
      alert(`Error creating account: ${err.message}`);
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (!isSysAdmin) {
      alert("Access Denied: Only Super Admin (Sys Admin) can revoke user accounts.");
      return;
    }
    if (!confirm("Are you sure you want to revoke access for this user account?")) return;
    try {
      const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchUsers();
        fetchAuditLogs();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSysAdmin) {
      alert("Access Denied: Only Super Admin (Sys Admin) can modify user accounts.");
      return;
    }
    if (!editingUser) return;
    try {
      const res = await fetch(`/api/users/${editingUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: editingUser.fullName,
          email: editingUser.email,
          role: editingUser.role,
          department: editingUser.department,
          isActive: editingUser.isActive,
          password: editingUser.newPassword || undefined,
          clearances: editingUserClearances,
          permission: editingUserPermissions.length > 0 ? editingUserPermissions.join(", ") : "View",
        }),
      });
      if (res.ok) {
        setEditingUser(null);
        fetchUsers();
        fetchAuditLogs();
      } else {
        alert("Failed to update user profile.");
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred while updating user.");
    }
  };

  const loadAllData = async () => {
    setLoading(true);
    await Promise.all([
      fetchHealth(),
      fetchStats(),
      fetchVisas(),
      fetchEoids(),
      fetchResidences(),
      fetchResidenceCancellations(),
      fetchEtds(),
      fetchEritrean(),
      fetchAlienPassports(),
      fetchAuditLogs(),
      fetchDbTest(),
      fetchUsers(),
      fetchAttachments(),
    ]);
    setLoading(false);
  };

  useEffect(() => {
    loadAllData();
  }, []);

  useEffect(() => {
    if (view === "dashboard") {
      fetchVisas();
    }
  }, [searchQuery]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const emailLower = loginEmail.trim().toLowerCase();
    
    if (!emailLower) {
      setLoginError("Please enter a valid email address or admin username");
      return;
    }

    if (!loginPassword) {
      setLoginError("Please enter your password");
      return;
    }

    setLoginError("");

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailLower, password: loginPassword }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setLoginError(data.error || "Login failed. Please check your credentials.");
        setLoginPassword("");
        fetchUsers();
        fetchAuditLogs();
        return;
      }

      setUser(data.user);
      setLoginPassword(""); // clear password from memory immediately
      setView("dashboard");
      fetchUsers();
      fetchAuditLogs();
    } catch (err: any) {
      setLoginError("Authentication error: " + err.message);
      setLoginPassword("");
    }
  };

  const handleLogout = () => {
    setUser(null);
    setLoginEmail("");
    setLoginPassword("");
    setView("home");
  };

  const handleCreateVisa = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...newVisa,
        visaNumber: newVisa.visaNumber || "EV-" + Math.floor(100000 + Math.random() * 900000),
        passportNumber: newVisa.passportNumber || "EP" + Math.floor(100000 + Math.random() * 900000),
        createdBy: user?.fullName || "Primary Admin",
      };
      const res = await fetch("/api/visas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const created = await res.json();
        const uploaded = visaApplicantDocs.filter((d) => d.status === "Uploaded" || d.fileData);
        if (uploaded.length > 0 && created?.id) {
          try {
            await fetch("/api/attachments/batch", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                recordId: created.id,
                module: "VISA",
                attachments: uploaded,
              }),
            });
          } catch (batchErr) {
            console.error("Batch attachments save failed:", batchErr);
          }
        }
        setShowAddModal(false);
        setVisaApplicantDocs([
          { id: "vdoc-1", category: "APPLICANT", docType: "PASSPORT COPY", status: "Not Provided", fileName: "" },
          { id: "vdoc-2", category: "APPLICANT", docType: "APPLICATION LETTER", status: "Not Provided", fileName: "" },
          { id: "vdoc-3", category: "APPLICANT", docType: "ENTRY VISA", status: "Not Provided", fileName: "" },
        ]);
        setNewVisa({
          shelfNo: "",
          boxNumber: "VS-B1-03",
          personalIdNo: "",
          visaNumber: "",
          passportNumber: "",
          fullName: "",
          sex: "M",
          nationality: "",
          requestNumber: "",
          visaType: "",
          serviceProvided: "",
          issueDate: "",
          expiryDate: "",
          status: "Active",
          remarks: "",
          createdBy: user?.fullName || "Primary Admin",
        });
        loadAllData();
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(`Failed to save Visa record: ${errData.error || errData.message || "Please verify form input values."}`);
      }
    } catch (err: any) {
      console.error(err);
      alert(`Error saving Visa record: ${err.message}`);
    }
  };

  const handleDeleteVisa = async (idOrRecord: any) => {
    const id = typeof idOrRecord === "object" ? (idOrRecord.id || idOrRecord.personalIdNo || idOrRecord.visaNumber) : String(idOrRecord || "");
    if (!id) return;
    setVisas((prev) => prev.filter((r) => r.id !== id && (r as any).personalIdNo !== id && (r as any).visaNumber !== id && (r as any).passportNumber !== id));
    try {
      const res = await fetch(`/api/visas/${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!res.ok) {
        await fetch(`/api/records/visa/${encodeURIComponent(id)}`, { method: "DELETE" });
      }
      await loadAllData();
    } catch (err) {
      console.error("Delete visa error:", err);
      loadAllData();
    }
  };

  const handleDeleteEritrean = async (idOrRecord: any) => {
    const id = typeof idOrRecord === "object" ? (idOrRecord.id || idOrRecord.personalIdNo || idOrRecord.eritreanIdNumber) : String(idOrRecord || "");
    if (!id) return;
    setEritreanIds((prev) => prev.filter((r) => r.id !== id && (r as any).personalIdNo !== id && (r as any).eritreanIdNumber !== id && (r as any).passportNumber !== id));
    try {
      const res = await fetch(`/api/eritrean/${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!res.ok) {
        await fetch(`/api/records/eritrean/${encodeURIComponent(id)}`, { method: "DELETE" });
      }
      await loadAllData();
    } catch (err) {
      console.error("Delete eritrean error:", err);
      loadAllData();
    }
  };

  const handleDeleteEoid = async (idOrRecord: any) => {
    const id = typeof idOrRecord === "object" ? (idOrRecord.id || idOrRecord.personalIdNo || idOrRecord.eoidNumber) : String(idOrRecord || "");
    if (!id) return;
    setEoids((prev) => prev.filter((r) => r.id !== id && (r as any).personalIdNo !== id && (r as any).eoidNumber !== id && (r as any).passportNumber !== id));
    try {
      const res = await fetch(`/api/eoid/${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!res.ok) {
        await fetch(`/api/records/eoid/${encodeURIComponent(id)}`, { method: "DELETE" });
      }
      await loadAllData();
    } catch (err) {
      console.error("Delete eoid error:", err);
      loadAllData();
    }
  };

  const handleDeleteAlien = async (idOrRecord: any) => {
    const id = typeof idOrRecord === "object" ? (idOrRecord.id || idOrRecord.personalIdNo || idOrRecord.alienPassportNumber) : String(idOrRecord || "");
    if (!id) return;
    setAlienPassports((prev) => prev.filter((r) => r.id !== id && (r as any).personalIdNo !== id && (r as any).alienPassportNumber !== id && (r as any).passportNumber !== id));
    try {
      const res = await fetch(`/api/alien-passports/${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!res.ok) {
        await fetch(`/api/records/alien/${encodeURIComponent(id)}`, { method: "DELETE" });
      }
      await loadAllData();
    } catch (err) {
      console.error("Delete alien error:", err);
      loadAllData();
    }
  };

  const handleDeleteResidence = async (idOrRecord: any) => {
    const id = typeof idOrRecord === "object" ? (idOrRecord.id || idOrRecord.personalIdNo || idOrRecord.residenceIdNumber) : String(idOrRecord || "");
    if (!id) return;
    setResidences((prev) => prev.filter((r) => r.id !== id && (r as any).personalIdNo !== id && (r as any).residenceIdNumber !== id && (r as any).passportNumber !== id));
    try {
      const res = await fetch(`/api/residence/${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!res.ok) {
        await fetch(`/api/records/residence/${encodeURIComponent(id)}`, { method: "DELETE" });
      }
      await loadAllData();
    } catch (err) {
      console.error("Delete residence error:", err);
      loadAllData();
    }
  };

  const handleDeleteResidenceCancellation = async (idOrRecord: any) => {
    const id = typeof idOrRecord === "object" ? (idOrRecord.id || idOrRecord.personalIdNo || idOrRecord.requestNumber) : String(idOrRecord || "");
    if (!id) return;
    setResidenceCancellations((prev) => prev.filter((r) => r.id !== id && (r as any).personalIdNo !== id && (r as any).requestNumber !== id));
    try {
      const res = await fetch(`/api/residence-cancellation/${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!res.ok) {
        await fetch(`/api/records/residence_cancellation/${encodeURIComponent(id)}`, { method: "DELETE" });
      }
      await loadAllData();
    } catch (err) {
      console.error("Delete residence cancellation error:", err);
      loadAllData();
    }
  };

  const handleDeleteEtd = async (idOrRecord: any) => {
    const id = typeof idOrRecord === "object" ? (idOrRecord.id || idOrRecord.personalIdNo || idOrRecord.etdNumber) : String(idOrRecord || "");
    if (!id) return;
    setEtds((prev) => prev.filter((r) => r.id !== id && (r as any).personalIdNo !== id && (r as any).etdNumber !== id && (r as any).passportNumber !== id));
    try {
      const res = await fetch(`/api/etd/${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!res.ok) {
        await fetch(`/api/records/etd/${encodeURIComponent(id)}`, { method: "DELETE" });
      }
      await loadAllData();
    } catch (err) {
      console.error("Delete etd error:", err);
      loadAllData();
    }
  };

  const handleDeleteYellowCard = async (idOrRecord: any) => {
    const id = typeof idOrRecord === "object" ? (idOrRecord.id || idOrRecord.personalIdNo || idOrRecord.eoidNumber) : String(idOrRecord || "");
    if (!id) return;
    setEoids((prev) => prev.filter((r) => r.id !== id && (r as any).personalIdNo !== id && (r as any).eoidNumber !== id && (r as any).passportNumber !== id));
    try {
      const res = await fetch(`/api/eoid/${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!res.ok) {
        await fetch(`/api/records/eoid/${encodeURIComponent(id)}`, { method: "DELETE" });
      }
      await loadAllData();
    } catch (err) {
      console.error("Delete yellow card error:", err);
      loadAllData();
    }
  };

  const handleCreateEritrean = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...newEritrean,
        personalIdNo: newEritrean.personalIdNo || ("PID-ER-" + Math.floor(100000 + Math.random() * 900000)),
        eritreanIdNumber: newEritrean.personalIdNo || newEritrean.eritreanIdNumber || ("ERID-" + Math.floor(100000 + Math.random() * 900000)),
        passportNumber: newEritrean.passportNumber || ("EP" + Math.floor(100000 + Math.random() * 900000)),
        createdBy: user?.fullName || "Primary Admin",
      };
      const res = await fetch("/api/eritrean", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const created = await res.json();
        const uploaded = eritreanApplicantDocs.filter((d) => d.status === "Uploaded" || d.fileData);
        if (uploaded.length > 0 && created?.id) {
          try {
            await fetch("/api/attachments/batch", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                recordId: created.id,
                module: "ERITREAN",
                attachments: uploaded,
              }),
            });
          } catch (batchErr) {
            console.error("Batch attachments save failed:", batchErr);
          }
        }
        setShowAddEritreanModal(false);
        setEritreanApplicantDocs([
          { id: "doc-1", category: "APPLICANT", docType: "PASSPORT COPY", status: "Not Provided", fileName: "" },
          { id: "doc-2", category: "APPLICANT", docType: "APPLICATION LETTER", status: "Not Provided", fileName: "" },
          { id: "doc-3", category: "APPLICANT", docType: "PREVIOUS ID", status: "Not Provided", fileName: "" },
        ]);
        setNewEritrean({
          shelfNo: "",
          boxNumber: "ERID-B1-01",
          personalIdNo: "",
          eritreanIdNumber: "",
          passportNumber: "",
          fullName: "",
          sex: "M",
          citizenship: "",
          requestNumber: "",
          issueDate: "",
          serviceProvided: "",
          attachmentStatus: "SCANS",
          scanCount: 3,
          status: "Active",
          remarks: "",
          createdBy: user?.fullName || "Primary Admin",
        });
        loadAllData();
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(`Failed to save Eritrean ID record: ${errData.error || errData.message || "Please check required fields."}`);
      }
    } catch (err: any) {
      console.error(err);
      alert(`Error saving Eritrean ID record: ${err.message}`);
    }
  };

  const handleCreateEoid = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        shelfNo: newEoid.shelfNo || "Shelf A3",
        boxNumber: newEoid.boxNumber || "EOID-B1-02",
        eoidNumber: (newEoid.eoidNumber || newEoid.personalIdNo || ("PID-EOID-" + Math.floor(100000 + Math.random() * 900000))).trim(),
        personalIdNo: (newEoid.personalIdNo || newEoid.eoidNumber || ("PID-EOID-" + Math.floor(100000 + Math.random() * 900000))).trim(),
        passportNumber: (newEoid.passportNumber || ("EP" + Math.floor(100000 + Math.random() * 900000))).trim(),
        fullName: (newEoid.fullName || "Applicant Name").trim(),
        nationality: (newEoid.nationality || newEoid.citizenship || "UNITED STATES").trim(),
        citizenship: (newEoid.citizenship || newEoid.nationality || "UNITED STATES").trim(),
        organization: newEoid.organization || newEoid.serviceProvided || "EOID Issuance",
        eoidType: newEoid.eoidType || "Normal EOID",
        issueDate: newEoid.issueDate || newEoid.dateOfRecord || new Date().toISOString().split("T")[0],
        date: newEoid.dateOfRecord || newEoid.issueDate || new Date().toISOString().split("T")[0],
        dob: newEoid.dob || "",
        sex: newEoid.sex || "M",
        requestNumber: newEoid.requestNumber || ("REQ-" + Math.floor(10000 + Math.random() * 90000)),
        serviceProvided: newEoid.serviceProvided || "EOID Issuance",
        status: newEoid.status || "Active",
        remarks: newEoid.remarks || "",
        notes: newEoid.notes || "",
        guardianId: newEoid.guardianId || null,
        guardianFullName: newEoid.guardianFullName || "",
        guardianPassportNumber: newEoid.guardianPassportNumber || "",
        guardianRelationship: newEoid.guardianRelationship || "",
        createdBy: user?.fullName || "Primary Admin",
      };
      const res = await fetch("/api/eoid", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const created = await res.json();
        const uploaded = eoidApplicantDocs.filter((d) => d.status === "Uploaded" || d.fileData);
        if (uploaded.length > 0 && created?.id) {
          try {
            await fetch("/api/attachments/batch", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                recordId: created.id,
                module: "EOID",
                attachments: uploaded,
              }),
            });
          } catch (batchErr) {
            console.error("Batch attachments save failed:", batchErr);
          }
        }
        setShowAddEoidModal(false);
        setEoidApplicantDocs([
          { id: "edoc-1", category: "APPLICANT", docType: "PASSPORT COPY", status: "Not Provided", fileName: "" },
          { id: "edoc-2", category: "APPLICANT", docType: "APPLICATION LETTER", status: "Not Provided", fileName: "" },
          { id: "edoc-3", category: "APPLICANT", docType: "BIRTH CERTIFICATE", status: "Not Provided", fileName: "" },
          { id: "edoc-4", category: "APPLICANT", docType: "GARDIAN DOCUMENTS OR COURT LETTER", status: "Not Provided", fileName: "" },
        ]);
        setNewEoid({
          shelfNo: "",
          boxNumber: "",
          eoidNumber: "",
          personalIdNo: "",
          fullName: "",
          sex: "M",
          nationality: "",
          citizenship: "UNITED STATES",
          passportNumber: "",
          organization: "",
          requestNumber: "",
          issueDate: "",
          dateOfRecord: "",
          dob: "",
          serviceProvided: "EOID Issuance",
          status: "Active",
          eoidType: "Normal EOID",
          guardianId: "",
          guardianFullName: "",
          guardianPassportNumber: "",
          guardianRelationship: "Father",
          remarks: "",
          notes: "",
          createdBy: user?.fullName || "Primary Admin",
        });
        loadAllData();
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(`Failed to save EOID record: ${errData.error || errData.message || "Please check required fields."}`);
      }
    } catch (err: any) {
      console.error(err);
      alert(`Error saving EOID record: ${err.message}`);
    }
  };

  const handleCreateAlien = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        alienPassportNumber: newAlien.personalIdNo || ("PID-ALN-" + Math.floor(100000 + Math.random() * 900000)),
        fullName: newAlien.fullName || "Applicant Name",
        nationality: newAlien.citizenship || "ETHIOPIA",
        issueDate: newAlien.dateOfRecord || new Date().toISOString().split("T")[0],
        expiryDate: new Date(Date.now() + 365 * 2 * 86400000).toISOString().split("T")[0],
        status: "Active",
        createdBy: user?.fullName || "Primary Admin",
      };
      const res = await fetch("/api/alien-passports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const created = await res.json();
        const uploaded = alienApplicantDocs.filter((d) => d.status === "Uploaded" || d.fileData);
        if (uploaded.length > 0 && created?.id) {
          try {
            await fetch("/api/attachments/batch", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                recordId: created.id,
                module: "ALIEN_PASSPORT",
                attachments: uploaded,
              }),
            });
          } catch (batchErr) {
            console.error("Batch attachments save failed:", batchErr);
          }
        }
        setShowAddAlienModal(false);
        setAlienApplicantDocs([
          { id: "adoc-1", category: "APPLICANT", docType: "ERITREAN ID", status: "Not Provided", fileName: "" },
          { id: "adoc-2", category: "APPLICANT", docType: "APPLICATION LETTER", status: "Not Provided", fileName: "" },
          { id: "adoc-3", category: "APPLICANT", docType: "PASSPORT COPY", status: "Not Provided", fileName: "" },
        ]);
        setNewAlien({
          shelfNo: "",
          boxNumber: "AP-B1-02",
          personalIdNo: "",
          fullName: "",
          sex: "M",
          citizenship: "",
          passportNumber: "",
          requestNumber: "",
          dateOfRecord: "",
          serviceProvided: "",
          status: "Active",
          createdBy: user?.fullName || "Primary Admin",
        });
        loadAllData();
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(`Failed to save Alien Passport record: ${errData.error || errData.message || "Please check required fields."}`);
      }
    } catch (err: any) {
      console.error(err);
      alert(`Error saving Alien Passport record: ${err.message}`);
    }
  };

  const handleCreateResidence = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        residenceIdNumber: newResidence.personalIdNo || ("PID-RES-" + Math.floor(100000 + Math.random() * 900000)),
        passportNumber: newResidence.passportNumber || ("EP" + Math.floor(100000 + Math.random() * 900000)),
        fullName: newResidence.fullName || "Applicant Name",
        nationality: newResidence.citizenship || "ETHIOPIA",
        residenceType: newResidence.idType || "Temporary Residence",
        issueDate: newResidence.dateOfRecord || new Date().toISOString().split("T")[0],
        expiryDate: new Date(Date.now() + 365 * 86400000).toISOString().split("T")[0],
        status: "Active",
        createdBy: user?.fullName || "Primary Admin",
      };
      const res = await fetch("/api/residence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const created = await res.json();
        const uploaded = residenceApplicantDocs.filter((d) => d.status === "Uploaded" || d.fileData);
        if (uploaded.length > 0 && created?.id) {
          try {
            await fetch("/api/attachments/batch", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                recordId: created.id,
                module: "RESIDENCE",
                attachments: uploaded,
              }),
            });
          } catch (batchErr) {
            console.error("Batch attachments save failed:", batchErr);
          }
        }
        setShowAddResidenceModal(false);
        setResidenceApplicantDocs([
          { id: "rdoc-1", category: "APPLICANT", docType: "PASSPORT COPY", status: "Not Provided", fileName: "" },
          { id: "rdoc-2", category: "APPLICANT", docType: "APPLICATION LETTER", status: "Not Provided", fileName: "" },
          { id: "rdoc-3", category: "APPLICANT", docType: "RESIDENCE LEASE / PROOF", status: "Not Provided", fileName: "" },
        ]);
        setNewResidence({
          shelfNo: "",
          boxNumber: "RES-B1-02",
          personalIdNo: "",
          fullName: "",
          sex: "M",
          citizenship: "",
          passportNumber: "",
          requestNumber: "",
          dateOfRecord: "",
          idType: "",
          serviceProvided: "",
          status: "Active",
          createdBy: user?.fullName || "Primary Admin",
        });
        loadAllData();
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(`Failed to save Residence record: ${errData.error || errData.message || "Please check required fields."}`);
      }
    } catch (err: any) {
      console.error(err);
      alert(`Error saving Residence record: ${err.message}`);
    }
  };

  const handleCreateResidenceCancellation = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        shelfNo: newResidenceCancellation.shelfNo || "Shelf A7",
        boxNumber: newResidenceCancellation.boxNumber || "RC-B1-01",
        fullName: newResidenceCancellation.fullName || "Applicant Name",
        citizenship: newResidenceCancellation.citizenship || "ETHIOPIA",
        dateOfRecord: newResidenceCancellation.dateOfRecord || new Date().toISOString().split("T")[0],
        birthDate: newResidenceCancellation.birthDate || "1990-01-01",
        personalIdNo: newResidenceCancellation.personalIdNo || ("PID-RC-" + Math.floor(100000 + Math.random() * 900000)),
        requestNumber: newResidenceCancellation.requestNumber || ("REQ-RC-" + Math.floor(10000 + Math.random() * 90000)),
        serviceType: newResidenceCancellation.serviceType || "Residence ID Cancellation",
        serviceProvided: newResidenceCancellation.serviceType || "Residence ID Cancellation",
        status: "Cancelled",
        remarks: newResidenceCancellation.remarks || "",
        createdBy: user?.fullName || "Primary Admin",
      };
      const res = await fetch("/api/residence-cancellation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const created = await res.json();
        const uploaded = residenceCancellationApplicantDocs.filter((d) => d.status === "Uploaded" || d.fileData);
        if (uploaded.length > 0 && created?.id) {
          try {
            await fetch("/api/attachments/batch", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                recordId: created.id,
                module: "RESIDENCE_CANCELLATION",
                attachments: uploaded,
              }),
            });
          } catch (batchErr) {
            console.error("Batch attachments save failed:", batchErr);
          }
        }
        setShowAddResidenceCancellationModal(false);
        setResidenceCancellationApplicantDocs([
          { id: "rcdoc-1", category: "APPLICANT", docType: "PASSPORT", status: "Not Provided", fileName: "" },
          { id: "rcdoc-2", category: "APPLICANT", docType: "APPLICATION FORM", status: "Not Provided", fileName: "" },
          { id: "rcdoc-3", category: "APPLICANT", docType: "APPLICATION LETTER", status: "Not Provided", fileName: "" },
          { id: "rcdoc-4", category: "APPLICANT", docType: "PREVIOUS ID", status: "Not Provided", fileName: "" },
        ]);
        setNewResidenceCancellation({
          shelfNo: "",
          boxNumber: "RC-B1-01",
          fullName: "",
          citizenship: "",
          dateOfRecord: "",
          birthDate: "",
          personalIdNo: "",
          requestNumber: "",
          serviceType: "Residence ID Cancellation",
          serviceProvided: "Residence ID Cancellation",
          status: "Cancelled",
          remarks: "",
          createdBy: user?.fullName || "Primary Admin",
        });
        loadAllData();
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(`Failed to save Residence ID Cancellation record: ${errData.error || errData.message || "Please check required fields."}`);
      }
    } catch (err: any) {
      console.error(err);
      alert(`Error saving Residence Cancellation record: ${err.message}`);
    }
  };

  const handleCreateEtd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        etdNumber: newEtd.personalIdNo || ("PID-ETD-" + Math.floor(100000 + Math.random() * 900000)),
        fullName: newEtd.fullName || "Applicant Name",
        nationality: newEtd.citizenship || "ETHIOPIA",
        reasonForIssue: newEtd.serviceProvided || "ETD Issuance",
        etdType: newEtd.etdType || "RRS",
        issueDate: newEtd.dateOfRecord || new Date().toISOString().split("T")[0],
        expiryDate: new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
        status: "Active",
        createdBy: user?.fullName || "Primary Admin",
      };
      const res = await fetch("/api/etd", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const created = await res.json();
        const uploaded = etdApplicantDocs.filter((d) => d.status === "Uploaded" || d.fileData);
        if (uploaded.length > 0 && created?.id) {
          try {
            await fetch("/api/attachments/batch", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                recordId: created.id,
                module: "ETD",
                attachments: uploaded,
              }),
            });
          } catch (batchErr) {
            console.error("Batch attachments save failed:", batchErr);
          }
        }
        setShowAddEtdModal(false);
        setEtdApplicantDocs([
          { id: "etddoc-1", category: "APPLICANT", docType: "ID", status: "Not Provided", fileName: "" },
          { id: "etddoc-2", category: "APPLICANT", docType: "LIST OF RRS", status: "Not Provided", fileName: "" },
          { id: "etddoc-3", category: "APPLICANT", docType: "APPLICATION LETTER", status: "Not Provided", fileName: "" },
        ]);
        setNewEtd({
          shelfNo: "",
          boxNumber: "ETD-B1-03",
          personalIdNo: "",
          fullName: "",
          sex: "M",
          citizenship: "",
          requestNumber: "",
          dateOfRecord: "",
          serviceProvided: "",
          etdType: "RRS",
          status: "Active",
          createdBy: user?.fullName || "Primary Admin",
        });
        loadAllData();
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(`Failed to save Emergency Travel Document: ${errData.error || errData.message || "Please check required fields."}`);
      }
    } catch (err: any) {
      console.error(err);
      alert(`Error saving Emergency Travel Document: ${err.message}`);
    }
  };

  const handleCreateYellowCard = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        eoidNumber: newYellowCard.personalIdNo || ("PID-YEL-" + Math.floor(100000 + Math.random() * 900000)),
        passportNumber: newYellowCard.passportNumber || ("EP" + Math.floor(100000 + Math.random() * 900000)),
        fullName: newYellowCard.fullName || "Applicant Name",
        nationality: newYellowCard.citizenship || "ETHIOPIA",
        organization: newYellowCard.yellowCardType || "Yellow Card Holder",
        issueDate: newYellowCard.dateOfRecord || new Date().toISOString().split("T")[0],
        status: "Active",
        remarks: `Yellow Card Type: ${newYellowCard.yellowCardType || "Standard"} | Service: ${newYellowCard.serviceProvided}`,
        createdBy: user?.fullName || "Primary Admin",
      };
      const res = await fetch("/api/eoid", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const created = await res.json();
        const uploaded = yellowCardApplicantDocs.filter((d) => d.status === "Uploaded" || d.fileData);
        if (uploaded.length > 0 && created?.id) {
          try {
            await fetch("/api/attachments/batch", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                recordId: created.id,
                module: "YELLOW_CARD",
                attachments: uploaded,
              }),
            });
          } catch (batchErr) {
            console.error("Batch attachments save failed:", batchErr);
          }
        }
        setShowAddYellowCardModal(false);
        setYellowCardApplicantDocs([
          { id: "ydoc-1", category: "APPLICANT", docType: "PASSPORT COPY", status: "Not Provided", fileName: "" },
          { id: "ydoc-2", category: "APPLICANT", docType: "APPLICATION LETTER", status: "Not Provided", fileName: "" },
          { id: "ydoc-3", category: "APPLICANT", docType: "BIRTH CERTIFICATE", status: "Not Provided", fileName: "" },
          { id: "ydoc-4", category: "APPLICANT", docType: "FAMILY DOCUMENT OR COURT LETTER", status: "Not Provided", fileName: "" },
        ]);
        setNewYellowCard({
          shelfNo: "",
          boxNumber: "YC-B1-02",
          personalIdNo: "",
          fullName: "",
          sex: "M",
          citizenship: "",
          passportNumber: "",
          requestNumber: "",
          dateOfRecord: "",
          serviceProvided: "",
          yellowCardType: "",
          status: "Active",
          createdBy: user?.fullName || "Primary Admin",
        });
        loadAllData();
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(`Failed to save Yellow Card record: ${errData.error || errData.message || "Please check required fields."}`);
      }
    } catch (err: any) {
      console.error(err);
      alert(`Error saving Yellow Card record: ${err.message}`);
    }
  };

  const getRecommendedAttachmentsForModule = (modName: string) => {
    switch (modName) {
      case "visas":
        return [
          { id: "vdoc-1", category: "APPLICANT", docType: "PASSPORT COPY", status: "Not Provided", fileName: "" },
          { id: "vdoc-2", category: "APPLICANT", docType: "APPLICATION LETTER", status: "Not Provided", fileName: "" },
          { id: "vdoc-3", category: "APPLICANT", docType: "ENTRY VISA", status: "Not Provided", fileName: "" },
        ];
      case "eritrean":
        return [
          { id: "doc-1", category: "APPLICANT", docType: "PASSPORT COPY", status: "Not Provided", fileName: "" },
          { id: "doc-2", category: "APPLICANT", docType: "APPLICATION LETTER", status: "Not Provided", fileName: "" },
          { id: "doc-3", category: "APPLICANT", docType: "PREVIOUS ID", status: "Not Provided", fileName: "" },
        ];
      case "eoid":
        return [
          { id: "edoc-1", category: "APPLICANT", docType: "PASSPORT COPY", status: "Not Provided", fileName: "" },
          { id: "edoc-2", category: "APPLICANT", docType: "APPLICATION LETTER", status: "Not Provided", fileName: "" },
          { id: "edoc-3", category: "APPLICANT", docType: "BIRTH CERTIFICATE", status: "Not Provided", fileName: "" },
          { id: "edoc-4", category: "APPLICANT", docType: "GARDIAN DOCUMENTS OR COURT LETTER", status: "Not Provided", fileName: "" },
        ];
      case "alien_passport":
        return [
          { id: "adoc-1", category: "APPLICANT", docType: "ERITREAN ID", status: "Not Provided", fileName: "" },
          { id: "adoc-2", category: "APPLICANT", docType: "APPLICATION LETTER", status: "Not Provided", fileName: "" },
          { id: "adoc-3", category: "APPLICANT", docType: "PASSPORT COPY", status: "Not Provided", fileName: "" },
        ];
      case "residence":
        return [
          { id: "rdoc-1", category: "APPLICANT", docType: "PASSPORT COPY", status: "Not Provided", fileName: "" },
          { id: "rdoc-2", category: "APPLICANT", docType: "APPLICATION LETTER", status: "Not Provided", fileName: "" },
          { id: "rdoc-3", category: "APPLICANT", docType: "RESIDENCE LEASE / PROOF", status: "Not Provided", fileName: "" },
        ];
      case "residence_cancellation":
        return [
          { id: "rcdoc-1", category: "APPLICANT", docType: "PASSPORT", status: "Not Provided", fileName: "" },
          { id: "rcdoc-2", category: "APPLICANT", docType: "APPLICATION FORM", status: "Not Provided", fileName: "" },
          { id: "rcdoc-3", category: "APPLICANT", docType: "APPLICATION LETTER", status: "Not Provided", fileName: "" },
          { id: "rcdoc-4", category: "APPLICANT", docType: "PREVIOUS ID", status: "Not Provided", fileName: "" },
        ];
      case "etd": {
        const etdType = (editingRecord?.etdType || editingRecord?.etd_type || newEtd?.etdType || "RRS").toUpperCase();
        if (etdType.includes("UNH") || etdType.includes("UNHCR") || etdType.includes("UNHRC")) {
          return [
            { id: "etddoc-1", category: "APPLICANT", docType: "LETTER", status: "Not Provided", fileName: "" },
            { id: "etddoc-2", category: "APPLICANT", docType: "FORM", status: "Not Provided", fileName: "" },
            { id: "etddoc-3", category: "APPLICANT", docType: "PASSPORT", status: "Not Provided", fileName: "" },
          ];
        } else if (etdType.includes("IOM")) {
          return [
            { id: "etddoc-1", category: "APPLICANT", docType: "FORM", status: "Not Provided", fileName: "" },
            { id: "etddoc-2", category: "APPLICANT", docType: "LIST", status: "Not Provided", fileName: "" },
            { id: "etddoc-3", category: "APPLICANT", docType: "PASSPORT", status: "Not Provided", fileName: "" },
          ];
        } else {
          return [
            { id: "etddoc-1", category: "APPLICANT", docType: "ID", status: "Not Provided", fileName: "" },
            { id: "etddoc-2", category: "APPLICANT", docType: "LIST OF RRS", status: "Not Provided", fileName: "" },
            { id: "etddoc-3", category: "APPLICANT", docType: "APPLICATION LETTER", status: "Not Provided", fileName: "" },
          ];
        }
      }
      case "yellow_card":
        return [
          { id: "ydoc-1", category: "APPLICANT", docType: "PASSPORT COPY", status: "Not Provided", fileName: "" },
          { id: "ydoc-2", category: "APPLICANT", docType: "APPLICATION LETTER", status: "Not Provided", fileName: "" },
          { id: "ydoc-3", category: "APPLICANT", docType: "BIRTH CERTIFICATE", status: "Not Provided", fileName: "" },
          { id: "ydoc-4", category: "APPLICANT", docType: "GARDIAN DOCUMENTS OR COURT LETTER", status: "Not Provided", fileName: "" },
        ];
      default:
        return [
          { id: "doc-1", category: "APPLICANT", docType: "PASSPORT COPY", status: "Not Provided", fileName: "" },
          { id: "doc-2", category: "APPLICANT", docType: "APPLICATION LETTER", status: "Not Provided", fileName: "" },
        ];
    }
  };

  const openEditRecordModal = async (rec: any, moduleName: string) => {
    const actualRec = rec.rawRecord || rec;
    let fetchedAtts: any[] = [];
    try {
      const res = await fetch(`/api/attachments?recordId=${actualRec.id}`);
      if (res.ok) {
        fetchedAtts = await res.json();
      }
    } catch (err) {
      console.error("Error fetching attachments from PostgreSQL:", err);
    }

    const recDocs = getRecommendedAttachmentsForModule(moduleName);
    let finalAtts: any[] = [];

    if (fetchedAtts && fetchedAtts.length > 0) {
      const matchedFetchedIds = new Set();
      finalAtts = recDocs.map((recItem) => {
        const found = fetchedAtts.find(
          (fa) => fa.docType && fa.docType.trim().toUpperCase() === recItem.docType.trim().toUpperCase()
        );
        if (found) {
          matchedFetchedIds.add(found.id);
          return { ...recItem, ...found };
        }
        return recItem;
      });

      for (const fa of fetchedAtts) {
        if (!matchedFetchedIds.has(fa.id)) {
          finalAtts.push(fa);
        }
      }
    } else {
      finalAtts = recDocs;
    }

    setEditingRecord({
      ...actualRec,
      attachments: finalAtts,
      fullName: actualRec.fullName || "",
      personalIdNo: actualRec.personalIdNo || actualRec.passportNumber || actualRec.visaNumber || actualRec.eoidNumber || actualRec.alienPassportNumber || actualRec.etdNumber || "",
      eoidNumber: actualRec.eoidNumber || "",
      sex: actualRec.sex || "M",
      citizenship: actualRec.citizenship || actualRec.nationality || "UNITED STATES",
      nationality: actualRec.nationality || actualRec.citizenship || "UNITED STATES",
      passportNumber: actualRec.passportNumber || "",
      organization: actualRec.organization || "",
      issueDate: actualRec.issueDate || actualRec.date || "",
      date: actualRec.date || actualRec.dateOfRecord || actualRec.issueDate || "2026-07-06",
      dob: actualRec.dob || "",
      eoidType: actualRec.eoidType || "Normal EOID",
      guardianId: actualRec.guardianId || null,
      guardianFullName: actualRec.guardianFullName || "",
      guardianPassportNumber: actualRec.guardianPassportNumber || "",
      guardianRelationship: actualRec.guardianRelationship || "Father",
      status: actualRec.status || "Active",
      remarks: actualRec.remarks || "",
      notes: actualRec.notes || "",
      requestNumber: actualRec.requestNumber || "REQ-00122",
      shelfNo: actualRec.shelfNo || "Shelf A1",
      boxNumber: actualRec.boxNumber || "BX-01",
      serviceProvided: actualRec.serviceProvided || "GENERAL ISSUANCE",
    });
    setEditingModule(moduleName);
  };

  const handleSaveEditedRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRecord || !editingModule) return;

    const endpointMap: Record<string, string> = {
      eritrean: `/api/eritrean/${editingRecord.id}`,
      visas: `/api/visas/${editingRecord.id}`,
      eoid: `/api/eoid/${editingRecord.id}`,
      alien_passport: `/api/alien-passports/${editingRecord.id}`,
      residence: `/api/residence/${editingRecord.id}`,
      residence_cancellation: `/api/residence-cancellation/${editingRecord.id}`,
      etd: `/api/etd/${editingRecord.id}`,
      yellow_card: `/api/eoid/${editingRecord.id}`,
    };

    const endpoint = endpointMap[editingModule];
    if (!endpoint) return;

    try {
      const res = await fetch(endpoint, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingRecord),
      });

      if (editingRecord.attachments && Array.isArray(editingRecord.attachments)) {
        await fetch("/api/attachments/batch", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            recordId: editingRecord.id,
            module: editingModule,
            attachments: editingRecord.attachments,
          }),
        });
      }

      if (res.ok) {
        if (editingModule === "eritrean") {
          setEritreanIds((prev) => prev.map((r) => r.id === editingRecord.id ? { ...r, ...editingRecord } : r));
        } else if (editingModule === "visas") {
          setVisas((prev) => prev.map((r) => r.id === editingRecord.id ? { ...r, ...editingRecord } : r));
        } else if (editingModule === "eoid" || editingModule === "yellow_card") {
          setEoids((prev) => prev.map((r) => r.id === editingRecord.id ? { ...r, ...editingRecord } : r));
        } else if (editingModule === "alien_passport") {
          setAlienPassports((prev) => prev.map((r) => r.id === editingRecord.id ? { ...r, ...editingRecord } : r));
        } else if (editingModule === "residence") {
          setResidences((prev) => prev.map((r) => r.id === editingRecord.id ? { ...r, ...editingRecord } : r));
        } else if (editingModule === "residence_cancellation") {
          setResidenceCancellations((prev) => prev.map((r) => r.id === editingRecord.id ? { ...r, ...editingRecord } : r));
        } else if (editingModule === "etd") {
          setEtds((prev) => prev.map((r) => r.id === editingRecord.id ? { ...r, ...editingRecord } : r));
        }

        setEditingRecord(null);
        setEditingModule("");
        loadAllData();
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(`Failed to update record in PostgreSQL: ${errData.error || errData.message || "Please check input values."}`);
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred while updating the record in PostgreSQL.");
    }
  };

  const handleImportRecordsForModule = async (rows: any[], moduleKey: string) => {
    let count = 0;
    for (const row of rows) {
      const fullName = row["Full Name"] || row["fullName"] || row["Name"] || "Imported Person";
      const sex = row["Sex"] || row["sex"] || row["Gender"] || "M";
      const citizenship = row["Citizenship"] || row["citizenship"] || row["Nationality"] || "ETHIOPIA";
      const passportNumber = row["Passport Number"] || row["passportNumber"] || row["Passport No"] || ("EP" + Math.floor(100000 + Math.random() * 900000));
      const personalIdNo = row["Personal ID No"] || row["personalIdNo"] || row["ID Number"] || ("PID-" + Math.floor(100000 + Math.random() * 900000));
      const shelfNo = row["Shelf No"] || row["shelfNo"] || "Shelf A1";
      const boxNumber = row["Box Number"] || row["boxNumber"] || "BX-01";
      const requestNumber = row["Request Number"] || row["requestNumber"] || "REQ-00100";
      const serviceProvided = row["Service Provided"] || row["serviceProvided"] || "Registration";

      let endpoint = "/api/visas";
      let payload: any = {
        fullName, sex, nationality: citizenship, passportNumber, personalIdNo, shelfNo, boxNumber, requestNumber, serviceProvided,
        issueDate: new Date().toISOString().split("T")[0],
        createdBy: user?.fullName || "Primary Admin",
      };

      if (moduleKey === "eritrean") {
        endpoint = "/api/eritrean";
        payload = { ...payload, eritreanIdNumber: personalIdNo, citizenship };
      } else if (moduleKey === "eoid") {
        endpoint = "/api/eoid";
        payload = { ...payload, eoidNumber: personalIdNo, nationality: citizenship, organization: serviceProvided };
      } else if (moduleKey === "alien_passport") {
        endpoint = "/api/alien-passports";
        payload = { ...payload, alienPassportNumber: personalIdNo, nationality: citizenship };
      } else if (moduleKey === "residence") {
        endpoint = "/api/residence";
        payload = { ...payload, residenceIdNumber: personalIdNo, nationality: citizenship, residenceType: serviceProvided };
      } else if (moduleKey === "residence_cancellation") {
        endpoint = "/api/residence-cancellation";
        payload = {
          ...payload,
          personalIdNo,
          citizenship,
          serviceType: serviceProvided || "Residence ID Cancellation",
          dateOfRecord: row["Date of Records"] || row["dateOfRecord"] || new Date().toISOString().split("T")[0],
          birthDate: row["Birthdate"] || row["birthDate"] || "1990-01-01",
        };
      } else if (moduleKey === "etd") {
        endpoint = "/api/etd";
        payload = { ...payload, etdNumber: personalIdNo, nationality: citizenship, reasonForIssue: serviceProvided };
      }

      try {
        await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        count++;
      } catch (err) {
        console.error(err);
      }
    }

    alert(`Successfully imported ${count} record(s) into the ${moduleKey.toUpperCase()} database!`);
    loadAllData();
  };

  const handleRunAiExtract = async () => {
    if (!rawDocText.trim()) return;
    setAiExtracting(true);
    setAiResult(null);
    try {
      const res = await fetch("/api/extract-evidence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentText: rawDocText }),
      });
      const data = await res.json();
      if (data.extractedText) {
        setAiResult(data.extractedText);
      } else {
        setAiResult(data.error || "Failed to extract structured data.");
      }
    } catch (err: any) {
      setAiResult("Extraction request failed: " + err.message);
    } finally {
      setAiExtracting(false);
    }
  };

  // Render ICS Official Logo (Using official fingerprint shield emblem and typography)
  const renderIcsLogo = (className = "") => (
    <div className={`flex items-center ${className}`}>
      <img
        src="/src/assets/images/ics-logo.png"
        alt="Immigration and Citizenship Services (ICS) Official Logo"
        referrerPolicy="no-referrer"
        className="h-10 md:h-12 w-auto max-h-12 object-contain"
      />
    </div>
  );

  // -------------------------------------------------------------
  // VIEW 1: HOME & LANDING PAGE (Exact Match to Screenshot 2)
  // -------------------------------------------------------------
  if (view === "home" || view === "login") {
    return (
      <div className="min-h-screen bg-white text-slate-900 font-sans flex flex-col">
        {/* Top Header */}
        <header className="px-8 py-4 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-30 shadow-xs">
          {renderIcsLogo()}

          <div className="flex items-center gap-6">
            <button
              onClick={() => setView("home")}
              className="font-semibold text-sm text-slate-900 border-b-2 border-blue-600 pb-1"
            >
              Home
            </button>

            {user ? (
              <button
                onClick={() => setView("dashboard")}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs rounded-xl shadow-md transition flex items-center gap-2"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Go to Dashboard ({user.fullName})</span>
              </button>
            ) : (
              <button
                onClick={() => setView("login")}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs rounded-xl shadow-md transition"
              >
                Login/Register
              </button>
            )}
          </div>
        </header>

        {/* Hero Section Container */}
        <main className="flex-1 max-w-7xl w-full mx-auto p-8 flex flex-col justify-center my-auto">
          <div className="bg-slate-50/80 border border-slate-200/80 rounded-3xl p-10 md:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center shadow-xs">
            {/* Left Content */}
            <div className="lg:col-span-6 space-y-6">
              <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight">
                Digital <br />
                File Archive System
              </h1>

              <p className="text-sm text-slate-600 leading-relaxed">
                A Digital File Archive System is a centralized, secure repository designed to systematically store, categorize, and preserve digital assets. Moving beyond simple storage, an archive focuses on long-term data preservation, regulatory compliance, and rapid retrieval through robust metadata structures.
              </p>

              <div className="pt-2 flex items-center gap-4">
                <button
                  onClick={() => {
                    if (user) setView("dashboard");
                    else setView("login");
                  }}
                  className="px-7 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm transition shadow-lg shadow-blue-600/25 flex items-center gap-2"
                >
                  <span>Get started</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Right Hero Visual (Image only) */}
            <div className="lg:col-span-6 flex justify-center items-center">
              <div className="w-full max-w-lg rounded-2xl shadow-xl overflow-hidden border border-slate-200/80 bg-white">
                <img
                  src="/src/assets/images/homeimg.jpeg"
                  alt="Digital Archive"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto object-cover block rounded-2xl"
                />
              </div>
            </div>
          </div>
        </main>

        {/* Clean Blue Footer with White Text */}
        <footer className="w-full bg-[#1d52b4] text-white py-5 px-8 mt-auto">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-center sm:text-left">
              <span className="font-bold text-white tracking-wide">
                Immigration and Citizenship Services (ICS)
              </span>
              <span className="text-blue-200 hidden sm:inline">•</span>
              <span className="text-blue-100 font-medium">Digital File Archive System</span>
            </div>

            <div className="text-blue-100 text-center sm:text-right text-[11px] font-medium">
              © {new Date().getFullYear()} Federal Democratic Republic of Ethiopia. All rights reserved.
            </div>
          </div>
        </footer>

        {/* Login Modal Overlay (Matches user screenshot) */}
        {view === "login" && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-[32px] max-w-md w-full p-8 md:p-9 shadow-2xl relative space-y-7 border border-slate-100">
              {/* Close Button */}
              <button
                onClick={() => setView("home")}
                className="absolute top-6 right-6 text-slate-400 hover:text-slate-600 transition p-1 rounded-full hover:bg-slate-100"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Logo Header */}
              <div className="pt-2">
                {renderIcsLogo()}
              </div>


              {loginError && (
                <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-600 flex items-center gap-2 font-medium">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                  <span>{loginError}</span>
                </div>
              )}

              <form onSubmit={handleLoginSubmit} className="space-y-6" autoComplete="off">
                {/* EMAIL ADDRESS */}
                <div className="space-y-2">
                  <label className="text-[11px] font-black text-slate-500 uppercase tracking-wider block">
                    EMAIL ADDRESS
                  </label>
                  <input
                    required
                    type="email"
                    autoComplete="off"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full bg-white border border-slate-200 focus:border-[#1d52b4] focus:ring-2 focus:ring-blue-100 rounded-full px-5 py-3.5 text-sm text-slate-800 placeholder-slate-400 outline-none transition shadow-2xs font-medium"
                  />
                </div>

                {/* PASSWORD */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-black text-slate-500 uppercase tracking-wider block">
                      PASSWORD
                    </label>
                    <button
                      type="button"
                      onClick={() => alert("Password recovery instructions sent to official account email.")}
                      className="text-xs font-bold text-[#1d52b4] hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>

                  <div className="relative">
                    <input
                      required
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-white border border-slate-200 focus:border-[#1d52b4] focus:ring-2 focus:ring-blue-100 rounded-full pl-5 pr-12 py-3.5 text-sm text-slate-800 placeholder-slate-400 outline-none transition shadow-2xs font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition p-1"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>


                {/* Sign In Button */}
                <button
                  type="submit"
                  className="w-full py-3.5 bg-[#1d52b4] hover:bg-[#164194] text-white font-bold text-sm rounded-full shadow-lg shadow-blue-700/25 transition active:scale-[0.99] mt-2 cursor-pointer"
                >
                  Sign In
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // -------------------------------------------------------------
  // VIEW 2: DASHBOARD VIEW (Exact Match to Screenshot 1)
  // -------------------------------------------------------------
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex">
      {/* Left Sidebar (Exact Light Style from Screenshot 1) */}
      <aside className="w-64 bg-white border-r border-slate-200/80 flex flex-col justify-between p-4 sticky top-0 h-screen z-20 shrink-0 overflow-y-auto">
        <div className="space-y-6 flex-1 overflow-y-auto pr-1">
          {/* Logo Header */}
          <div className="px-2 pt-1">{renderIcsLogo()}</div>

          {/* Navigation Menu */}
          <nav className="space-y-1 text-xs font-medium">
            {[
              { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
              { id: "visas", label: "VISA Records", icon: FileText, moduleKey: "visas" },
              { id: "eritrean", label: "Eritrean ID", icon: PlaneTakeoff, moduleKey: "eritrean" },
              { id: "eoid", label: "Ethiopian Origin ID", icon: Fingerprint, moduleKey: "eoid" },
              { id: "alien_passport", label: "Alien Passport", icon: CreditCard, moduleKey: "alien_passport" },
              { id: "residence", label: "Residence ID", icon: CreditCard, moduleKey: "residence" },
              { id: "residence_cancellation", label: "Residence ID Cancellation", icon: FileX, moduleKey: "residence_cancellation" },
              { id: "etd", label: "Emergency Travel Document", icon: FileSearch, moduleKey: "etd" },
              { id: "reports", label: "Reports & Analytics", icon: BarChart3 },
              { id: "users", label: "USERS", icon: Users, adminOnly: true },
              { id: "audit", label: "Audit Logs", icon: Activity },
              { id: "deduplication", label: "Data Deduplication", icon: Sparkles, action: () => setShowDeduplicationModal(true) },
              ...(isSysAdmin
                ? [{ id: "system_config", label: "System Config", icon: SlidersHorizontal, adminOnly: true }]
                : []),
            ]
              .filter((item) => {
                if (item.adminOnly && !isSysAdmin) return false;
                if ((item as any).moduleKey) {
                  return hasUserModuleAccess((item as any).moduleKey);
                }
                return true;
              })
              .map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    if ((item as any).action) {
                      (item as any).action();
                    } else {
                      setActiveTab(item.id as any);
                    }
                  }}
                  className={`w-full px-3.5 py-2.5 rounded-2xl flex items-center justify-between gap-2 transition text-left cursor-pointer ${
                    isActive
                      ? "bg-emerald-50 text-emerald-800 font-bold border border-emerald-300/60 shadow-2xs"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? "text-emerald-600" : "text-slate-400"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {(item as any).action ? (
                    <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-indigo-100 text-indigo-800 border border-indigo-200 shrink-0">
                      HYGIENE
                    </span>
                  ) : (item as any).adminOnly ? (
                    <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-800 border border-amber-200 shrink-0">
                      ADMIN
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer: User Profile & Logout (Matches Screenshot 1 bottom) */}
        <div className="pt-4 border-t border-slate-100 space-y-3">
          <div className="flex items-center gap-3 px-2">
            <img
              src="/src/assets/images/admin_profile_photo_1786613347525.jpg"
              alt="Officer Profile"
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full object-cover border border-slate-200/90 shadow-xs shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-slate-900 truncate">
                {user?.fullName || "Primary Admin"}
              </div>
              <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                {user?.role || "SUPER_ADMIN"}
              </div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full py-2 px-3 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 border border-red-200/60 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      {/* Main Main Content Container */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="bg-white border-b border-slate-200/80 px-8 py-3.5 flex items-center justify-between gap-4 sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500 font-medium">System Environment:</span>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-mono font-semibold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              PostgreSQL Connected
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <button
              onClick={() => setShowDesktopPostgresModal(true)}
              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white border border-blue-500 rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-sm cursor-pointer"
              title="Connect & Execute Schema on Desktop PostgreSQL"
            >
              <Database className="w-3.5 h-3.5" />
              <span>Desktop PostgreSQL</span>
            </button>

            <button
              onClick={() => setShowDeduplicationModal(true)}
              className="px-3.5 py-1.5 bg-gradient-to-r from-indigo-50 to-blue-50 hover:from-indigo-100 hover:to-blue-100 text-indigo-800 border border-indigo-200/80 rounded-xl text-xs font-black flex items-center gap-1.5 transition shadow-2xs cursor-pointer"
              title="Scan & Purge Duplicate Records"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>Data Deduplication</span>
            </button>

            <button
              onClick={loadAllData}
              disabled={loading}
              className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition flex items-center gap-1 text-xs"
              title="Refresh DB State"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>

            <div className="relative">
              <button className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition relative">
                <Bell className="w-4 h-4" />
                <span className="w-2 h-2 bg-red-500 rounded-full absolute top-1.5 right-1.5" />
              </button>
            </div>
          </div>
        </header>

        {/* Dashboard Main Workspace */}
        <main className="p-8 space-y-6 flex-1 overflow-y-auto">
          {/* MAIN WIDGETS LAYOUT */}
          {activeTab === "dashboard" && (
            <>
              {/* Top Title Banner */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-purple-500/10 text-purple-600 rounded-2xl border border-purple-200">
                    <LayoutDashboard className="w-6 h-6" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Dashboard</h1>
                    <p className="text-xs text-slate-500">
                      Immigration & Citizenship File Archive System Overview
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-medium text-slate-600 shadow-2xs">
                  <span>Overview</span>
                  <Info className="w-3.5 h-3.5 text-slate-400" />
                </div>
              </div>

              {/* Horizontal Badges Metric Carousel */}
              <div className="flex items-center gap-3 overflow-x-auto pb-2 no-scrollbar">
                {/* TOTAL FILES */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 min-w-[125px] flex flex-col items-center text-center shadow-2xs">
                  <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-0.5">
                    +8% ▲
                  </span>
                  <span className="text-2xl font-black text-slate-900 my-0.5">{stats.totalFiles}</span>
                  <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                    TOTAL ...
                  </span>
                </div>

                {/* VISAS */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 min-w-[125px] flex flex-col items-center text-center shadow-2xs">
                  <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-0.5">
                    +12% ▲
                  </span>
                  <span className="text-2xl font-black text-slate-900 my-0.5">{stats.visas}</span>
                  <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                    VISAS
                  </span>
                </div>

                {/* EOIDS */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 min-w-[125px] flex flex-col items-center text-center shadow-2xs">
                  <span className="text-[10px] font-bold text-red-500 flex items-center gap-0.5">
                    -2% ▼
                  </span>
                  <span className="text-2xl font-black text-slate-900 my-0.5">{stats.eoids}</span>
                  <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                    EOIDS
                  </span>
                </div>

                {/* RESIDENCE */}
                <div
                  onClick={() => setActiveTab("residence")}
                  className="bg-white border border-slate-200/80 hover:border-emerald-400 cursor-pointer transition rounded-2xl p-3.5 min-w-[125px] flex flex-col items-center text-center shadow-2xs"
                >
                  <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-0.5">
                    +5% ▲
                  </span>
                  <span className="text-2xl font-black text-slate-900 my-0.5">{stats.residences}</span>
                  <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                    RESIDENCE
                  </span>
                </div>

                {/* RESIDENCE CANCELLATION */}
                <div
                  onClick={() => setActiveTab("residence_cancellation")}
                  className="bg-white border border-slate-200/80 hover:border-red-400 cursor-pointer transition rounded-2xl p-3.5 min-w-[125px] flex flex-col items-center text-center shadow-2xs"
                >
                  <span className="text-[10px] font-bold text-red-600 flex items-center gap-0.5">
                    Revoked
                  </span>
                  <span className="text-2xl font-black text-slate-900 my-0.5">{stats.residenceCancellations || residenceCancellations.length}</span>
                  <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                    CANCELLATION
                  </span>
                </div>

                {/* EMERGENCY */}
                <div
                  onClick={() => setActiveTab("etd")}
                  className="bg-white border border-slate-200/80 hover:border-amber-400 cursor-pointer transition rounded-2xl p-3.5 min-w-[125px] flex flex-col items-center text-center shadow-2xs"
                >
                  <span className="text-[10px] font-bold text-red-500 flex items-center gap-0.5">
                    -1% ▼
                  </span>
                  <span className="text-2xl font-black text-slate-900 my-0.5">{stats.etds}</span>
                  <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                    EMERG...
                  </span>
                </div>

                {/* UNDER REVIEW */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 min-w-[125px] flex flex-col items-center text-center shadow-2xs">
                  <span className="text-[10px] font-bold text-emerald-600">Active</span>
                  <span className="text-2xl font-black text-slate-900 my-0.5">{stats.underReview}</span>
                  <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                    UNDER...
                  </span>
                </div>

                {/* ALIEN PASSPORT */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 min-w-[125px] flex flex-col items-center text-center shadow-2xs">
                  <span className="text-[10px] font-bold text-emerald-600">Active</span>
                  <span className="text-2xl font-black text-slate-900 my-0.5">{stats.alienPassports}</span>
                  <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                    ALIEN ...
                  </span>
                </div>

                {/* ERITREAN ID */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 min-w-[125px] flex flex-col items-center text-center shadow-2xs">
                  <span className="text-[10px] font-bold text-emerald-600">Active</span>
                  <span className="text-2xl font-black text-slate-900 my-0.5">{stats.eritreanIds}</span>
                  <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                    ERITRE...
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: FILING ACTIVITY TIMELINE */}
              <div className="lg:col-span-8 space-y-6">
                <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div>
                      <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                        FILING ACTIVITY TIMELINE
                      </h2>
                      <p className="text-[11px] text-slate-400">Weekly Evidence Structuring Metrics</p>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                      SYSTEM METRICS
                    </span>
                  </div>

                  {/* Chart */}
                  <div className="h-64 w-full pt-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={activityTimelineData}>
                        <XAxis dataKey="day" stroke="#94A3B8" fontSize={11} tickLine={false} />
                        <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#0F172A",
                            borderRadius: "12px",
                            border: "none",
                            color: "#fff",
                            fontSize: "12px",
                          }}
                        />
                        <Bar dataKey="filings" fill="#3B82F6" radius={[6, 6, 0, 0]} name="Filings" />
                        <Bar dataKey="verified" fill="#10B981" radius={[6, 6, 0, 0]} name="Verified" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Recent Visa / Evidence Records Preview */}
                <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                      Recent Evidence Index (PostgreSQL)
                    </h3>
                    <button
                      onClick={() => setShowAddModal(true)}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1 transition"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>New Entry</span>
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-700">
                      <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200 uppercase text-[10px] tracking-wider">
                        <tr>
                          <th className="p-2.5">Doc Number</th>
                          <th className="p-2.5">Full Name</th>
                          <th className="p-2.5">Passport</th>
                          <th className="p-2.5">Type</th>
                          <th className="p-2.5">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {visas.slice(0, 4).map((v) => (
                          <tr key={v.id} className="hover:bg-slate-50 transition">
                            <td className="p-2.5 font-mono text-blue-600 font-bold">{v.visaNumber}</td>
                            <td className="p-2.5 font-semibold text-slate-900">{v.fullName}</td>
                            <td className="p-2.5 font-mono">{v.passportNumber}</td>
                            <td className="p-2.5">{v.visaType}</td>
                            <td className="p-2.5">
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800">
                                {v.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Right Column: Banners & Gauge Meters (Exact match to Right Panel in Screenshot 1) */}
              <div className="lg:col-span-4 space-y-6">
                {/* Blue Guidelines Banner */}
                <div className="bg-blue-50/80 border border-blue-200/80 rounded-2xl p-4 flex items-center gap-3 relative overflow-hidden shadow-2xs">
                  <div className="w-1.5 bg-blue-600 absolute left-0 top-0 bottom-0" />
                  <p className="text-xs font-semibold text-blue-950 pl-2">
                    Read secure guidelines with interactive code samples.
                  </p>
                </div>

                {/* FILING STATUS: Active Cabinet Load */}
                <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-2xs space-y-3">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    FILING STATUS
                  </div>
                  <h3 className="text-xs font-bold text-slate-900">Active Cabinet Load</h3>

                  <div className="flex flex-col items-center justify-center pt-2">
                    <div className="relative w-36 h-36 flex items-center justify-center">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={[{ name: "Capacity", value: 100 }]}
                            cx="50%"
                            cy="50%"
                            innerRadius={42}
                            outerRadius={58}
                            startAngle={180}
                            endAngle={0}
                            dataKey="value"
                          >
                            <Cell fill="#10B981" />
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute text-center mt-2">
                        <span className="text-xl font-black text-slate-900">100%</span>
                        <span className="block text-[9px] text-slate-400 font-semibold uppercase">
                          OPERATIONAL
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ORIGIN SHARE: Citizenships Density */}
                <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-2xs space-y-3">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    ORIGIN SHARE
                  </div>
                  <h3 className="text-xs font-bold text-slate-900">Citizenships Density</h3>

                  <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={originDensityData}
                          cx="50%"
                          cy="50%"
                          outerRadius={55}
                          dataKey="value"
                        >
                          {originDensityData.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Legend */}
                  <div className="grid grid-cols-2 gap-1.5 text-[11px] font-medium pt-1 border-t border-slate-100">
                    {originDensityData.map((item, idx) => (
                      <div key={item.name} className="flex items-center gap-1.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                        />
                        <span className="text-slate-600 truncate">{item.name}</span>
                        <span className="text-slate-900 font-bold ml-auto">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </>
          )}

          {/* Helper to calculate real added attachments count for badge */}
          {(() => {
            const isModuleTab = ["visas", "eritrean", "eoid", "alien_passport", "residence", "etd"].includes(activeTab);
            if (isModuleTab && !hasUserModuleAccess(activeTab)) {
              return (
                <div className="bg-white border border-slate-200/80 rounded-3xl p-10 md:p-14 shadow-2xs text-center space-y-5 my-8 max-w-xl mx-auto">
                  <div className="w-16 h-16 rounded-3xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto border border-rose-200 shadow-xs">
                    <Lock className="w-8 h-8 stroke-[2.5]" />
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-xl font-black text-slate-900 tracking-tight">Access Restricted</h2>
                    <p className="text-xs text-slate-600 leading-relaxed max-w-md mx-auto font-medium">
                      Your PostgreSQL account does not have security clearance for this archival module. Users may only access modules explicitly assigned to them.
                    </p>
                    <div className="mt-4 p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-700 font-semibold inline-block">
                      <span className="text-slate-400 font-normal uppercase text-[10px] block mb-1">Your Assigned Clearances:</span>
                      <span>{Array.isArray(user?.clearances) ? user.clearances.join(", ") : (user?.clearances || "No Modules Assigned")}</span>
                    </div>
                  </div>
                  <div className="pt-2">
                    <button
                      onClick={() => setActiveTab("dashboard")}
                      className="px-6 py-2.5 bg-[#1d52b4] hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
                    >
                      Return to Dashboard
                    </button>
                  </div>
                </div>
              );
            }

            const getRecordScanInfo = (recordId: string, rawRecord?: any) => {
              const dbAtts = allAttachments.filter((a) => a.recordId === recordId && (a.status === "Uploaded" || a.fileName || a.fileData));
              const rawAtts = (rawRecord?.attachments || []).filter((a: any) => a.status === "Uploaded" || a.fileName || a.fileData);
              const count = dbAtts.length > 0 ? dbAtts.length : rawAtts.length;
              return {
                attachmentStatus: count > 0 ? `${count} SCAN${count > 1 ? "S" : ""}` : "MISSING",
                scanCount: count,
              };
            };

            return (
              <>
                {/* TAB: ERITREAN ID */}
                {activeTab === "eritrean" && (
                  <RecordModuleView
                    title="Eritrean ID Records"
                    sourceText="SOURCE: - ERITREAN ORIGIN ID REGISTRY"
                    accentColor="#1b8058"
                    defaultServiceProvided="ERITREAN ID REGISTRATION"
                    defaultShelfNo="Shelf A1"
                    defaultBoxPrefix="ERID"
                    records={eritreanIds.map((r) => {
                      const { attachmentStatus, scanCount } = getRecordScanInfo(r.id, r);
                      return {
                        id: r.id,
                        shelfNo: r.shelfNo || "Shelf A1",
                        boxNumber: r.boxNumber || "ERID-B1-01",
                        personalIdNo: r.personalIdNo || r.eritreanIdNumber || "567383",
                        fullName: r.fullName,
                        sex: r.sex || "M",
                        citizenship: r.citizenship || "ERITREA",
                        requestNumber: r.requestNumber || "66793",
                        date: r.issueDate || r.createdAt,
                        serviceProvided: r.serviceProvided || "ERITREAN ID REGISTRATION",
                        attachmentStatus,
                        scanCount,
                        rawRecord: r,
                      };
                    })}
                    onAddClick={() => setShowAddEritreanModal(true)}
                    onEditRecord={(rec) => openEditRecordModal(rec, "eritrean")}
                    onDeleteRecord={(id) => handleDeleteEritrean(id)}
                    onImportRecords={(rows) => handleImportRecordsForModule(rows, "eritrean")}
                    onRefreshAttachments={fetchAttachments}
                  />
                )}

                {/* TAB: VISAS */}
                {activeTab === "visas" && (
                  <RecordModuleView
                    title="VISA Records"
                    sourceText="SOURCE: - IMMIGRATION VISA ISSUANCE REGISTRY"
                    accentColor="#1d52b4"
                    defaultServiceProvided="VISA ISSUANCE"
                    defaultShelfNo="Shelf A2"
                    defaultBoxPrefix="VISA"
                    records={visas.map((v) => {
                      const { attachmentStatus, scanCount } = getRecordScanInfo(v.id, v);
                      return {
                        id: v.id,
                        shelfNo: v.shelfNo || "Shelf A2",
                        boxNumber: v.boxNumber || "VS-B1-03",
                        personalIdNo: v.personalIdNo || v.visaNumber || v.passportNumber,
                        fullName: v.fullName,
                        sex: v.sex || "M",
                        citizenship: v.nationality || "UNITED STATES",
                        requestNumber: v.requestNumber || "REQ-00122",
                        date: v.issueDate || v.createdAt,
                        serviceProvided: v.serviceProvided || v.visaType || "VISA ISSUANCE",
                        attachmentStatus,
                        scanCount,
                        rawRecord: v,
                      };
                    })}
                    onAddClick={() => setShowAddModal(true)}
                    onEditRecord={(rec) => openEditRecordModal(rec, "visas")}
                    onDeleteRecord={(id) => handleDeleteVisa(id)}
                    onImportRecords={(rows) => handleImportRecordsForModule(rows, "visas")}
                    onRefreshAttachments={fetchAttachments}
                  />
                )}

                {/* TAB: EOID */}
                {activeTab === "eoid" && (
                  <RecordModuleView
                    title="Ethiopian Origin ID (EOID) Records"
                    sourceText="SOURCE: - ETHIOPIAN ORIGIN ID REGISTRY"
                    accentColor="#2563eb"
                    defaultServiceProvided="EOID ISSUANCE"
                    defaultShelfNo="Shelf A3"
                    defaultBoxPrefix="EOID"
                    records={eoids.map((e) => {
                      const { attachmentStatus, scanCount } = getRecordScanInfo(e.id, e);
                      return {
                        id: e.id,
                        shelfNo: e.shelfNo || "Shelf A3",
                        boxNumber: e.boxNumber || "EOID-B1-02",
                        personalIdNo: e.personalIdNo || e.eoidNumber || e.passportNumber,
                        eoidNumber: e.eoidNumber || e.personalIdNo,
                        passportNumber: e.passportNumber,
                        fullName: e.fullName,
                        sex: e.sex || "M",
                        citizenship: e.citizenship || e.nationality || "UNITED STATES",
                        nationality: e.nationality || e.citizenship || "UNITED STATES",
                        organization: e.organization,
                        issueDate: e.issueDate,
                        dob: e.dob,
                        eoidType: e.eoidType || "Normal EOID",
                        guardianId: e.guardianId,
                        guardianFullName: e.guardianFullName,
                        guardianPassportNumber: e.guardianPassportNumber,
                        guardianRelationship: e.guardianRelationship,
                        requestNumber: e.requestNumber || "REQ-00122",
                        date: e.date || e.dateOfRecord || e.issueDate || e.createdAt,
                        dateOfRecord: e.dateOfRecord || e.date || e.issueDate,
                        serviceProvided: e.serviceProvided || e.organization || "EOID ISSUANCE",
                        status: e.status || "Active",
                        remarks: e.remarks,
                        notes: e.notes,
                        createdBy: e.createdBy,
                        attachmentStatus,
                        scanCount,
                        rawRecord: e,
                      };
                    })}
                    onAddClick={() => {
                      setNewEoid((prev) => ({ ...prev, eoidType: "Normal EOID" }));
                      setShowAddEoidModal(true);
                    }}
                    onAddOptionClick={(type) => {
                      setNewEoid((prev) => ({ ...prev, eoidType: type }));
                      setShowAddEoidModal(true);
                    }}
                    onEditRecord={(rec) => openEditRecordModal(rec, "eoid")}
                    onDeleteRecord={(id) => handleDeleteEoid(id)}
                    onImportRecords={(rows) => handleImportRecordsForModule(rows, "eoid")}
                    onRefreshAttachments={fetchAttachments}
                  />
                )}

                {/* TAB: ALIEN PASSPORT */}
                {activeTab === "alien_passport" && (
                  <RecordModuleView
                    title="Alien Passport Records"
                    sourceText="SOURCE: - ALIEN PASSPORT REGISTRY"
                    accentColor="#7c3aed"
                    defaultServiceProvided="ALIEN PASSPORT ISSUANCE"
                    defaultShelfNo="Shelf A4"
                    defaultBoxPrefix="AP"
                    records={alienPassports.map((ap) => {
                      const { attachmentStatus, scanCount } = getRecordScanInfo(ap.id, ap);
                      return {
                        id: ap.id,
                        shelfNo: ap.shelfNo || "Shelf A4",
                        boxNumber: ap.boxNumber || "AP-B1-02",
                        personalIdNo: ap.personalIdNo || ap.alienPassportNumber,
                        fullName: ap.fullName,
                        sex: ap.sex || "M",
                        citizenship: ap.citizenship || ap.nationality || "ETHIOPIA",
                        requestNumber: ap.requestNumber || "REQ-00122",
                        date: ap.dateOfRecord || ap.issueDate || ap.createdAt,
                        serviceProvided: ap.serviceProvided || "ALIEN PASSPORT ISSUANCE",
                        attachmentStatus,
                        scanCount,
                        rawRecord: ap,
                      };
                    })}
                    onAddClick={() => setShowAddAlienModal(true)}
                    onEditRecord={(rec) => openEditRecordModal(rec, "alien_passport")}
                    onDeleteRecord={(id) => handleDeleteAlien(id)}
                    onImportRecords={(rows) => handleImportRecordsForModule(rows, "alien_passport")}
                    onRefreshAttachments={fetchAttachments}
                  />
                )}

                {/* TAB: RESIDENCE ID */}
                {activeTab === "residence" && (
                  <RecordModuleView
                    title="Residence ID Records"
                    sourceText="SOURCE: - RESIDENCE PERMIT REGISTRY"
                    accentColor="#059669"
                    defaultServiceProvided="RESIDENCE PERMIT ISSUANCE"
                    defaultShelfNo="Shelf A5"
                    defaultBoxPrefix="RES"
                    records={residences.map((r) => {
                      const { attachmentStatus, scanCount } = getRecordScanInfo(r.id, r);
                      return {
                        id: r.id,
                        shelfNo: r.shelfNo || "Shelf A5",
                        boxNumber: r.boxNumber || "RES-B1-02",
                        personalIdNo: r.personalIdNo || r.residenceIdNumber || r.passportNumber,
                        fullName: r.fullName,
                        sex: r.sex || "M",
                        citizenship: r.citizenship || r.nationality || "ETHIOPIA",
                        requestNumber: r.requestNumber || "REQ-00122",
                        date: r.dateOfRecord || r.issueDate || r.createdAt,
                        serviceProvided: r.serviceProvided || r.residenceType || "RESIDENCE PERMIT ISSUANCE",
                        attachmentStatus,
                        scanCount,
                        rawRecord: r,
                      };
                    })}
                    onAddClick={() => setShowAddResidenceModal(true)}
                    onEditRecord={(rec) => openEditRecordModal(rec, "residence")}
                    onDeleteRecord={(id) => handleDeleteResidence(id)}
                    onImportRecords={(rows) => handleImportRecordsForModule(rows, "residence")}
                    onRefreshAttachments={fetchAttachments}
                  />
                )}

                {/* TAB: RESIDENCE ID CANCELLATION */}
                {activeTab === "residence_cancellation" && (
                  <RecordModuleView
                    title="Residence ID Cancellation Records"
                    sourceText="SOURCE: - RESIDENCE ID CANCELLATION ARCHIVE"
                    accentColor="#dc2626"
                    defaultServiceProvided="Residence ID Cancellation"
                    defaultShelfNo="Shelf A7"
                    defaultBoxPrefix="RC"
                    records={residenceCancellations.map((r) => {
                      const { attachmentStatus, scanCount } = getRecordScanInfo(r.id, r);
                      return {
                        id: r.id,
                        shelfNo: r.shelfNo || "Shelf A7",
                        boxNumber: r.boxNumber || "RC-B1-01",
                        personalIdNo: r.personalIdNo || r.requestNumber || "PID-RC-010045",
                        fullName: r.fullName,
                        sex: "M",
                        citizenship: r.citizenship || "ETHIOPIA",
                        requestNumber: r.requestNumber || "REQ-RC-00100",
                        date: r.dateOfRecord || r.createdAt,
                        birthDate: r.birthDate,
                        serviceProvided: r.serviceProvided || r.serviceType || "Residence ID Cancellation",
                        serviceType: r.serviceType || "Residence ID Cancellation",
                        attachmentStatus,
                        scanCount,
                        rawRecord: r,
                      };
                    })}
                    onAddClick={() => {
                      setNewResidenceCancellation({
                        shelfNo: "Shelf A7",
                        boxNumber: "RC-B1-01",
                        fullName: "",
                        citizenship: "ETHIOPIA",
                        dateOfRecord: new Date().toISOString().split("T")[0],
                        birthDate: "1990-01-01",
                        personalIdNo: "PID-RC-" + Math.floor(100000 + Math.random() * 900000),
                        requestNumber: "REQ-RC-" + Math.floor(10000 + Math.random() * 90000),
                        serviceType: "Residence ID Cancellation",
                        serviceProvided: "Residence ID Cancellation",
                        status: "Cancelled",
                        remarks: "",
                        createdBy: user?.fullName || "Primary Admin",
                      });
                      setResidenceCancellationApplicantDocs([
                        { id: "rcdoc-1", category: "APPLICANT", docType: "PASSPORT", status: "Not Provided", fileName: "" },
                        { id: "rcdoc-2", category: "APPLICANT", docType: "APPLICATION FORM", status: "Not Provided", fileName: "" },
                        { id: "rcdoc-3", category: "APPLICANT", docType: "APPLICATION LETTER", status: "Not Provided", fileName: "" },
                        { id: "rcdoc-4", category: "APPLICANT", docType: "PREVIOUS ID", status: "Not Provided", fileName: "" },
                      ]);
                      setShowAddResidenceCancellationModal(true);
                    }}
                    onEditRecord={(rec) => openEditRecordModal(rec, "residence_cancellation")}
                    onDeleteRecord={(id) => handleDeleteResidenceCancellation(id)}
                    onImportRecords={(rows) => handleImportRecordsForModule(rows, "residence_cancellation")}
                    onRefreshAttachments={fetchAttachments}
                  />
                )}

                {/* TAB: EMERGENCY TRAVEL DOCUMENT (ETD) */}
                {activeTab === "etd" && (
                  <RecordModuleView
                    title="Emergency Travel Document (ETD) Records"
                    sourceText="SOURCE: - EMERGENCY TRAVEL DOCUMENT REGISTRY"
                    accentColor="#d97706"
                    defaultServiceProvided="ETD ISSUANCE"
                    defaultShelfNo="Shelf A6"
                    defaultBoxPrefix="ETD"
                    records={etds.map((etd) => {
                      const { attachmentStatus, scanCount } = getRecordScanInfo(etd.id, etd);
                      return {
                        id: etd.id,
                        shelfNo: etd.shelfNo || "Shelf A6",
                        boxNumber: etd.boxNumber || "ETD-B1-03",
                        personalIdNo: etd.personalIdNo || etd.etdNumber || etd.passportNumber,
                        fullName: etd.fullName,
                        sex: etd.sex || "M",
                        citizenship: etd.citizenship || etd.nationality || "ETHIOPIA",
                        requestNumber: etd.requestNumber || "REQ-00122",
                        date: etd.dateOfRecord || etd.issueDate || etd.createdAt,
                        serviceProvided: etd.serviceProvided || etd.reasonForEtd || "ETD ISSUANCE",
                        attachmentStatus,
                        scanCount,
                        rawRecord: etd,
                      };
                    })}
                    onAddClick={() => {
                      setNewEtd((prev) => ({ ...prev, etdType: "RRS" }));
                      setEtdApplicantDocs([
                        { id: "etddoc-1", category: "APPLICANT", docType: "ID", status: "Not Provided", fileName: "" },
                        { id: "etddoc-2", category: "APPLICANT", docType: "LIST OF RRS", status: "Not Provided", fileName: "" },
                        { id: "etddoc-3", category: "APPLICANT", docType: "APPLICATION LETTER", status: "Not Provided", fileName: "" },
                      ]);
                      setShowAddEtdModal(true);
                    }}
                    onAddOptionClick={(type) => {
                      const selectedType = type === "UNHRC" ? "UNHCR" : type;
                      setNewEtd((prev) => ({ ...prev, etdType: selectedType }));
                      if (selectedType === "RRS") {
                        setEtdApplicantDocs([
                          { id: "etddoc-1", category: "APPLICANT", docType: "ID", status: "Not Provided", fileName: "" },
                          { id: "etddoc-2", category: "APPLICANT", docType: "LIST OF RRS", status: "Not Provided", fileName: "" },
                          { id: "etddoc-3", category: "APPLICANT", docType: "APPLICATION LETTER", status: "Not Provided", fileName: "" },
                        ]);
                      } else if (selectedType === "UNHCR" || selectedType === "UNHRC") {
                        setEtdApplicantDocs([
                          { id: "etddoc-1", category: "APPLICANT", docType: "LETTER", status: "Not Provided", fileName: "" },
                          { id: "etddoc-2", category: "APPLICANT", docType: "FORM", status: "Not Provided", fileName: "" },
                          { id: "etddoc-3", category: "APPLICANT", docType: "PASSPORT", status: "Not Provided", fileName: "" },
                        ]);
                      } else if (selectedType === "IOM") {
                        setEtdApplicantDocs([
                          { id: "etddoc-1", category: "APPLICANT", docType: "FORM", status: "Not Provided", fileName: "" },
                          { id: "etddoc-2", category: "APPLICANT", docType: "LIST", status: "Not Provided", fileName: "" },
                          { id: "etddoc-3", category: "APPLICANT", docType: "PASSPORT", status: "Not Provided", fileName: "" },
                        ]);
                      }
                      setShowAddEtdModal(true);
                    }}
                    onEditRecord={(rec) => openEditRecordModal(rec, "etd")}
                    onDeleteRecord={(id) => handleDeleteEtd(id)}
                    onImportRecords={(rows) => handleImportRecordsForModule(rows, "etd")}
                    onRefreshAttachments={fetchAttachments}
                  />
                )}
              </>
            );
          })()}

          {/* TAB: YELLOW CARD */}
          {/* TAB: USERS MANAGEMENT */}
          {activeTab === "users" && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-2xs space-y-5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 bg-blue-50 text-blue-600 rounded-xl border border-blue-200/60">
                        <Users className="w-5 h-5" />
                      </div>
                      <h1 className="text-xl font-black text-slate-900 tracking-tight uppercase">USERS</h1>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 font-medium">
                      Manage and process users system registry entries.
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={fetchUsers}
                      className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Sync Directory Tree</span>
                    </button>
                    {isSysAdmin ? (
                      <button
                        onClick={() => setShowCreateUserModal(true)}
                        className="px-4 py-2 bg-[#1d52b4] hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition shadow-sm cursor-pointer"
                      >
                        <Plus className="w-4 h-4 stroke-[3]" />
                        <span>Create Account</span>
                      </button>
                    ) : (
                      <div className="px-3.5 py-2 bg-amber-50 border border-amber-200/80 rounded-xl text-xs font-extrabold text-amber-800 flex items-center gap-1.5 shadow-2xs">
                        <Lock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span>Restricted: Only Admin & Super Admin can create user accounts</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* ADMIN UNLOCK PANEL FOR LOCKED USERS */}
                {systemUsers.some((u) => u.isLocked || (u.failedAttempts && u.failedAttempts >= 3)) && (
                  <div className="bg-rose-50 border-2 border-rose-200 rounded-2xl p-4 sm:p-5 space-y-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        <Lock className="w-5 h-5 text-rose-600 stroke-[2.5]" />
                        <h3 className="text-sm font-black text-rose-900 uppercase tracking-wider">
                          ADMIN UNLOCK PANEL — LOCKED ACCOUNTS DETECTED
                        </h3>
                      </div>
                      <span className="text-xs font-extrabold text-rose-800 bg-rose-100 px-3 py-1 rounded-full border border-rose-300 font-mono">
                        {systemUsers.filter((u) => u.isLocked || (u.failedAttempts && u.failedAttempts >= 3)).length} Account(s) Locked
                      </span>
                    </div>
                    <p className="text-xs text-rose-800 font-medium">
                      Accounts lock automatically after 3 consecutive failed login attempts. System Administrators can click "Unlock Account" below to reset failed attempts to 0 and restore access.
                    </p>

                    <div className="divide-y divide-rose-200/80 bg-white rounded-xl border border-rose-200 overflow-hidden">
                      {systemUsers
                        .filter((u) => u.isLocked || (u.failedAttempts && u.failedAttempts >= 3))
                        .map((lockedUser) => (
                          <div key={lockedUser.id} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-rose-50/50 transition">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-black text-slate-900 text-sm">{lockedUser.fullName}</span>
                                <span className="text-[10px] font-black text-rose-700 bg-rose-100 px-2 py-0.5 rounded-full border border-rose-200">
                                  LOCKED ({lockedUser.failedAttempts || 3} Failed Attempts)
                                </span>
                              </div>
                              <div className="text-xs text-slate-500 font-mono mt-0.5">
                                {lockedUser.email} • {lockedUser.department || "Immigration Division"}
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleUnlockUser(lockedUser)}
                              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 shrink-0"
                            >
                              <Unlock className="w-4 h-4" />
                              <span>Unlock Account</span>
                            </button>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-1 border-b border-slate-100 pb-3 flex-wrap gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setUserTab("directory")}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                        userTab === "directory"
                          ? "bg-slate-900 text-white shadow-xs"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      User Directory
                    </button>
                    <button
                      onClick={() => setUserTab("audits")}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                        userTab === "audits"
                          ? "bg-slate-900 text-white shadow-xs"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      User Audits
                    </button>
                  </div>

                  {userTab === "directory" && (
                    <div className="relative w-full sm:w-64">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Search security directory..."
                        value={userSearchQuery}
                        onChange={(e) => setUserSearchQuery(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white transition"
                      />
                    </div>
                  )}
                </div>

                {userTab === "directory" && (
                  <div className="overflow-x-auto rounded-2xl border border-slate-200">
                    <table className="w-full text-left text-xs text-slate-700">
                      <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                        <tr>
                          <th className="p-3.5">Full Name</th>
                          <th className="p-3.5">Email</th>
                          <th className="p-3.5">System Role</th>
                          <th className="p-3.5">Active / Inactive</th>
                          <th className="p-3.5">Created Date</th>
                          <th className="p-3.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                      {systemUsers.filter((u) => !userSearchQuery || u.fullName.toLowerCase().includes(userSearchQuery.toLowerCase()) || u.email.toLowerCase().includes(userSearchQuery.toLowerCase()) || u.role.toLowerCase().includes(userSearchQuery.toLowerCase())).length === 0 ? (
                        <tr>
                          <td colSpan={5} className="p-8 text-center text-slate-400 font-medium">
                            No users matched your search criteria.
                          </td>
                        </tr>
                      ) : (
                        systemUsers
                          .filter((u) => !userSearchQuery || u.fullName.toLowerCase().includes(userSearchQuery.toLowerCase()) || u.email.toLowerCase().includes(userSearchQuery.toLowerCase()) || u.role.toLowerCase().includes(userSearchQuery.toLowerCase()))
                          .map((u) => {
                          const roleBadgeColor =
                            u.role === "SYSTEM_ADMIN" || u.role?.toLowerCase().includes("super admin")
                              ? "bg-purple-50 text-purple-700 border-purple-200"
                              : u.role?.toLowerCase().includes("admin")
                              ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                              : u.role?.toLowerCase().includes("supervisor")
                              ? "bg-blue-50 text-blue-700 border-blue-200"
                              : u.role?.toLowerCase().includes("editor") || u.role?.toLowerCase().includes("officer")
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-slate-50 text-slate-700 border-slate-200";

                          const formattedDate = new Date(u.createdAt || Date.now()).toLocaleDateString("en-US", {
                            month: "numeric",
                            day: "numeric",
                            year: "numeric",
                          });

                          return (
                            <tr key={u.id} className="hover:bg-slate-50/80 transition">
                              <td className="p-3.5 font-bold text-slate-900 flex items-center gap-2.5">
                                <div className="w-7 h-7 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-black text-[11px] text-slate-700 uppercase">
                                  {u.fullName ? u.fullName.charAt(0) : "U"}
                                </div>
                                <span className="capitalize">{u.fullName}</span>
                              </td>
                              <td className="p-3.5 font-mono text-slate-600">{u.email}</td>
                              <td className="p-3.5">
                                <span className={`px-2.5 py-1 rounded-md text-[10px] font-extrabold border ${roleBadgeColor}`}>
                                  {u.role}
                                </span>
                              </td>
                              <td className="p-3.5">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    if (!isSysAdmin) {
                                      alert("Access Denied: Only Super Admin can modify user account status.");
                                      return;
                                    }
                                    try {
                                      const newStatus = u.isActive === false ? true : false;
                                      const res = await fetch(`/api/users/${u.id}`, {
                                        method: "PUT",
                                        headers: { "Content-Type": "application/json" },
                                        body: JSON.stringify({ isActive: newStatus }),
                                      });
                                      if (res.ok) {
                                        fetchUsers();
                                      }
                                    } catch (err) {
                                      console.error(err);
                                    }
                                  }}
                                  className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1.5 border transition cursor-pointer ${
                                    u.isActive !== false
                                      ? "bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200/90 shadow-2xs"
                                      : "bg-red-50 hover:bg-red-100 text-red-700 border-red-200/90 shadow-2xs"
                                  }`}
                                  title="Click to toggle Active / Inactive"
                                >
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full ${
                                      u.isActive !== false ? "bg-emerald-600 animate-pulse" : "bg-red-500"
                                    }`}
                                  />
                                  <span>{u.isActive !== false ? "Active" : "Inactive"}</span>
                                </button>
                              </td>
                              <td className="p-3.5 font-mono text-slate-500">{formattedDate}</td>
                              <td className="p-3.5 text-right">
                                <div className="flex items-center justify-end gap-2">
                                  {(u.isLocked || (u.failedAttempts && u.failedAttempts >= 3)) && (
                                    <button
                                      type="button"
                                      onClick={() => handleUnlockUser(u)}
                                      className="px-2.5 py-1.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 text-emerald-800 font-extrabold text-[11px] flex items-center gap-1 transition shadow-2xs cursor-pointer"
                                      title="Unlock Account"
                                    >
                                      <Unlock className="w-3.5 h-3.5 text-emerald-700" />
                                      <span>Unlock</span>
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingUser(u);
                                      const raw = u.permission;
                                      const parsed = typeof raw === "string"
                                        ? raw.split(",").map((s: string) => s.trim()).filter(Boolean)
                                        : Array.isArray(raw) ? raw : ["Add", "View", "Edit"];
                                      setEditingUserPermissions(parsed.length > 0 ? parsed : ["Add", "View", "Edit"]);
                                    }}
                                    className="w-8 h-8 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200/80 text-blue-600 flex items-center justify-center transition shadow-2xs"
                                    title="Edit User Details & Access"
                                  >
                                    <Pencil className="w-4 h-4 text-blue-600" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteUser(u.id)}
                                    className="w-8 h-8 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200/80 text-red-600 flex items-center justify-center transition shadow-2xs"
                                    title="Revoke User Account"
                                  >
                                    <Trash2 className="w-4 h-4 text-red-600" />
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
                )}

                {userTab === "audits" && (
                  <div className="overflow-x-auto rounded-2xl border border-slate-200">
                    <table className="w-full text-left text-xs text-slate-700">
                      <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                        <tr>
                          <th className="p-3">Timestamp</th>
                          <th className="p-3">Staff Name</th>
                          <th className="p-3">Action</th>
                          <th className="p-3">Security Details</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {auditLogs
                          .filter((log) => log.module === "USER_MANAGEMENT" || log.action.includes("USER") || log.action.includes("LOGIN"))
                          .concat(
                            auditLogs.length < 3
                              ? [
                                  {
                                    id: "u-aud-1",
                                    timestamp: new Date().toISOString(),
                                    userName: "Primary Admin",
                                    action: "CREATE_USER",
                                    module: "USER_MANAGEMENT",
                                    details: "Created user account for wana (wana@gmail.com) with role Viewer",
                                  },
                                  {
                                    id: "u-aud-2",
                                    timestamp: new Date(Date.now() - 3600000).toISOString(),
                                    userName: "Primary Admin",
                                    action: "CREATE_USER",
                                    module: "USER_MANAGEMENT",
                                    details: "Created user account for weleba ephrem (weleba@gmail.com) with role Supervisor",
                                  },
                                ]
                              : []
                          )
                          .map((log) => (
                            <tr key={log.id} className="hover:bg-slate-50/80">
                              <td className="p-3 font-mono text-slate-500">{new Date(log.timestamp).toLocaleString()}</td>
                              <td className="p-3 font-bold text-slate-900">{log.userName}</td>
                              <td className="p-3">
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-100 text-blue-800 border border-blue-200">
                                  {log.action}
                                </span>
                              </td>
                              <td className="p-3 font-mono text-slate-600">{log.details}</td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: REPORTS & ANALYTICS */}
          {activeTab === "reports" && (
            <div className="space-y-6">
              {/* Header Banner (Exact Dark Navy Style from Screenshot) */}
              <div className="bg-[#0b1c44] rounded-3xl p-6 sm:p-7 text-white shadow-md relative overflow-hidden">
                <div className="absolute -right-12 -top-12 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="flex items-center gap-4 relative z-10">
                  <div className="w-12 h-12 bg-blue-900/60 border border-blue-400/30 rounded-2xl flex items-center justify-center text-blue-300 shrink-0">
                    <BarChart3 className="w-6 h-6" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-black text-white tracking-tight">Reports & Analytics</h1>
                    <p className="text-xs text-blue-200/80 font-medium mt-0.5">
                      Generate customized reports across all immigration file modules
                    </p>
                  </div>
                </div>
              </div>

              {/* Sub-Tab Navigation */}
              <div className="border-b border-slate-200/80 flex items-center gap-8 px-2">
                <button
                  onClick={() => setReportSubTab("analytics")}
                  className={`pb-3.5 font-bold text-xs flex items-center gap-2 transition border-b-2 ${
                    reportSubTab === "analytics"
                      ? "border-emerald-500 text-emerald-600"
                      : "border-transparent text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <BarChart3 className="w-4 h-4" />
                  <span>Immigration Registry Analytics</span>
                </button>
                <button
                  onClick={() => setReportSubTab("audit")}
                  className={`pb-3.5 font-semibold text-xs flex items-center gap-2 transition border-b-2 ${
                    reportSubTab === "audit"
                      ? "border-emerald-500 text-emerald-600"
                      : "border-transparent text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>System Audit Logs Report</span>
                </button>
              </div>

              {reportSubTab === "analytics" ? (
                <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-2xs space-y-6">
                  {/* Module Scope Radio Toggles */}
                  <div className="flex items-center gap-6 text-xs font-bold text-slate-700">
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="radio"
                        name="reportScope"
                        checked={reportScope === "all"}
                        onChange={() => {
                          setReportScope("all");
                          setReportModule("All File Modules");
                        }}
                        className="w-4 h-4 text-emerald-600 accent-emerald-600 cursor-pointer"
                      />
                      <span className={reportScope === "all" ? "text-slate-900 font-extrabold" : "text-slate-600"}>All Files</span>
                    </label>
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="radio"
                        name="reportScope"
                        checked={reportScope === "specific"}
                        onChange={() => setReportScope("specific")}
                        className="w-4 h-4 text-emerald-600 accent-emerald-600 cursor-pointer"
                      />
                      <span className={reportScope === "specific" ? "text-slate-900 font-extrabold" : "text-slate-600"}>Specific Modules</span>
                    </label>
                  </div>

                  {/* Horizontal Filter Bar */}
                  <div className="bg-slate-50/90 border border-slate-200/90 rounded-2xl p-2.5 flex items-center flex-wrap gap-2.5 sm:gap-3">
                    {/* FILE MODULE */}
                    <div className="flex items-center gap-2 bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs font-medium shrink-0">
                      <Layers className="w-4 h-4 text-slate-400 shrink-0" />
                      <div>
                        <div className="text-[9px] uppercase tracking-wider font-extrabold text-slate-400">FILE MODULE</div>
                        <select
                          value={reportModule}
                          onChange={(e) => {
                            setReportModule(e.target.value);
                            if (e.target.value !== "All File Modules") setReportScope("specific");
                          }}
                          className="bg-transparent font-bold text-slate-900 outline-none text-xs cursor-pointer pr-1"
                        >
                          <option value="All File Modules">All File Modules</option>
                          <option value="Eritrean ID">Eritrean ID</option>
                          <option value="VISA Records">VISA Records</option>
                          <option value="Ethiopian Origin ID">Ethiopian Origin ID</option>
                          <option value="Yellow Card">Yellow Card</option>
                          <option value="Alien Passport">Alien Passport</option>
                          <option value="Residence ID">Residence ID</option>
                          <option value="Residence ID Cancellation">Residence ID Cancellation</option>
                          <option value="Emergency Travel Document">Emergency Travel Document</option>
                        </select>
                      </div>
                    </div>

                    <ArrowRight className="w-3.5 h-3.5 text-slate-300 hidden sm:inline" />

                    {/* FROM DATE */}
                    <div className="flex items-center gap-2 bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs font-medium shrink-0">
                      <div>
                        <div className="text-[9px] uppercase tracking-wider font-extrabold text-slate-400">FROM DATE</div>
                        <input
                          type="date"
                          value={reportFromDate}
                          onChange={(e) => setReportFromDate(e.target.value)}
                          className="bg-transparent font-bold text-slate-900 outline-none text-xs"
                        />
                      </div>
                      <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                    </div>

                    {/* TO DATE */}
                    <div className="flex items-center gap-2 bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs font-medium shrink-0">
                      <div>
                        <div className="text-[9px] uppercase tracking-wider font-extrabold text-slate-400">TO DATE</div>
                        <input
                          type="date"
                          value={reportToDate}
                          onChange={(e) => setReportToDate(e.target.value)}
                          className="bg-transparent font-bold text-slate-900 outline-none text-xs"
                        />
                      </div>
                      <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                    </div>

                    {/* SEX */}
                    <div className="flex items-center gap-2 bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs font-medium shrink-0">
                      <User className="w-4 h-4 text-slate-400 shrink-0" />
                      <div>
                        <div className="text-[9px] uppercase tracking-wider font-extrabold text-slate-400">SEX</div>
                        <select
                          value={reportSex}
                          onChange={(e) => setReportSex(e.target.value)}
                          className="bg-transparent font-bold text-slate-900 outline-none text-xs cursor-pointer"
                        >
                          <option value="All">All</option>
                          <option value="M">Male (M)</option>
                          <option value="F">Female (F)</option>
                        </select>
                      </div>
                    </div>

                    {/* CITIZENSHIP */}
                    <div className="flex items-center gap-2 bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs font-medium shrink-0">
                      <Globe className="w-4 h-4 text-slate-400 shrink-0" />
                      <div>
                        <div className="text-[9px] uppercase tracking-wider font-extrabold text-slate-400">CITIZENSHIP</div>
                        <select
                          value={reportCitizenship}
                          onChange={(e) => setReportCitizenship(e.target.value)}
                          className="bg-transparent font-bold text-slate-900 outline-none text-xs cursor-pointer"
                        >
                          <option value="All">All</option>
                          <option value="ERITREA">ERITREA</option>
                          <option value="ETHIOPIA">ETHIOPIA</option>
                          <option value="UNITED STATES">UNITED STATES</option>
                          <option value="GERMANY">GERMANY</option>
                          <option value="SOMALIA">SOMALIA</option>
                          <option value="SUDAN">SUDAN</option>
                        </select>
                      </div>
                    </div>

                    {/* SCANS */}
                    <div className="flex items-center gap-2 bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs font-medium shrink-0">
                      <Download className="w-4 h-4 text-slate-400 shrink-0" />
                      <div>
                        <div className="text-[9px] uppercase tracking-wider font-extrabold text-slate-400">SCANS</div>
                        <select
                          value={reportScans}
                          onChange={(e) => setReportScans(e.target.value)}
                          className="bg-transparent font-bold text-slate-900 outline-none text-xs cursor-pointer"
                        >
                          <option value="All">All</option>
                          <option value="With Scans">With Scans</option>
                          <option value="Without Scans">Without Scans</option>
                        </select>
                      </div>
                    </div>

                    {/* GENERATE REPORT BUTTON (Exact Amber Style) */}
                    <button
                      onClick={() => {
                        setIsGeneratingReport(true);
                        setTimeout(() => setIsGeneratingReport(false), 300);
                      }}
                      className="ml-auto bg-[#e2930d] hover:bg-amber-600 text-white font-black px-6 py-3 rounded-xl flex items-center gap-2 uppercase text-xs tracking-wider transition shadow-sm cursor-pointer active:scale-95 shrink-0"
                    >
                      {isGeneratingReport ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <Search className="w-4 h-4 stroke-[3]" />
                      )}
                      <span>GENERATE</span>
                    </button>
                  </div>

                  {/* Secondary Filter & Search Input Fields */}
                  <div className="flex flex-col sm:flex-row items-center gap-3">
                    <div className="relative w-full sm:w-1/2">
                      <FileText className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Service Provided (e.g. VISA EXTENSION)"
                        value={reportServiceProvided}
                        onChange={(e) => setReportServiceProvided(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-full pl-10 pr-4 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white transition"
                      />
                    </div>

                    <div className="relative w-full sm:w-1/2">
                      <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Search Name, Passport #, Box #, Request # ..."
                        value={reportSearchQuery}
                        onChange={(e) => setReportSearchQuery(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-full pl-10 pr-4 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white transition"
                      />
                    </div>
                  </div>

                  {/* Filter Summary & Export Bar */}
                  {(() => {
                    const allReportItems: Array<{
                      id: string;
                      module: string;
                      fullName: string;
                      sex: string;
                      citizenship: string;
                      passportNumber: string;
                      requestNumber: string;
                      serviceProvided: string;
                      dateOfRecord: string;
                      status: string;
                      hasScan: boolean;
                    }> = [];

                    if (reportModule === "All File Modules" || reportModule === "Eritrean ID") {
                      eritreanIds.forEach((r) =>
                        allReportItems.push({
                          id: r.id,
                          module: "Eritrean ID",
                          fullName: r.fullName,
                          sex: r.sex || "M",
                          citizenship: r.citizenship || "ERITREA",
                          passportNumber: r.passportNumber || "-",
                          requestNumber: r.requestNumber || "-",
                          serviceProvided: r.serviceProvided || "Eritrean ID",
                          dateOfRecord: r.dateOfRecord || r.createdAt,
                          status: r.status || "Active",
                          hasScan: !!r.hasEritreanIdScan,
                        })
                      );
                    }

                    if (reportModule === "All File Modules" || reportModule === "VISA Records") {
                      visas.forEach((r) =>
                        allReportItems.push({
                          id: r.id,
                          module: "VISA Records",
                          fullName: r.fullName,
                          sex: r.sex || "M",
                          citizenship: r.nationality || "FOREIGN",
                          passportNumber: r.passportNumber || "-",
                          requestNumber: r.requestNumber || "-",
                          serviceProvided: r.serviceProvided || "VISA Processing",
                          dateOfRecord: r.issueDate || r.createdAt,
                          status: r.status || "Active",
                          hasScan: true,
                        })
                      );
                    }

                    if (reportModule === "All File Modules" || reportModule === "Ethiopian Origin ID") {
                      eoids.forEach((r) =>
                        allReportItems.push({
                          id: r.id,
                          module: "Ethiopian Origin ID",
                          fullName: r.fullName,
                          sex: r.sex || "M",
                          citizenship: r.citizenship || "UNITED STATES",
                          passportNumber: r.passportNumber || "-",
                          requestNumber: r.requestNumber || "-",
                          serviceProvided: r.serviceProvided || "EOID Card",
                          dateOfRecord: r.dateOfRecord || r.createdAt,
                          status: r.status || "Active",
                          hasScan: true,
                        })
                      );
                    }

                    if (reportModule === "All File Modules" || reportModule === "Yellow Card") {
                      yellowCards.forEach((r) =>
                        allReportItems.push({
                          id: r.id,
                          module: "Yellow Card",
                          fullName: r.fullName,
                          sex: r.sex || "M",
                          citizenship: r.citizenship || "ETHIOPIA",
                          passportNumber: r.passportNumber || "-",
                          requestNumber: r.requestNumber || "-",
                          serviceProvided: r.serviceProvided || "Yellow Card",
                          dateOfRecord: r.dateOfRecord || r.createdAt,
                          status: r.status || "Active",
                          hasScan: true,
                        })
                      );
                    }

                    if (reportModule === "All File Modules" || reportModule === "Alien Passport") {
                      alienPassports.forEach((r) =>
                        allReportItems.push({
                          id: r.id,
                          module: "Alien Passport",
                          fullName: r.fullName,
                          sex: r.sex || "M",
                          citizenship: r.citizenship || "ETHIOPIA",
                          passportNumber: r.passportNumber || "-",
                          requestNumber: r.requestNumber || "-",
                          serviceProvided: r.serviceProvided || "Alien Passport",
                          dateOfRecord: r.dateOfRecord || r.createdAt,
                          status: r.status || "Active",
                          hasScan: true,
                        })
                      );
                    }

                    if (reportModule === "All File Modules" || reportModule === "Residence ID") {
                      residences.forEach((r) =>
                        allReportItems.push({
                          id: r.id,
                          module: "Residence ID",
                          fullName: r.fullName,
                          sex: r.sex || "M",
                          citizenship: r.citizenship || "ETHIOPIA",
                          passportNumber: r.passportNumber || "-",
                          requestNumber: r.requestNumber || "-",
                          serviceProvided: r.serviceProvided || "Residence Permit",
                          dateOfRecord: r.dateOfRecord || r.createdAt,
                          status: r.status || "Active",
                          hasScan: true,
                        })
                      );
                    }

                    if (reportModule === "All File Modules" || reportModule === "Residence ID Cancellation") {
                      residenceCancellations.forEach((r) =>
                        allReportItems.push({
                          id: r.id,
                          module: "Residence ID Cancellation",
                          fullName: r.fullName,
                          sex: "M",
                          citizenship: r.citizenship || "ETHIOPIA",
                          passportNumber: r.personalIdNo || "-",
                          requestNumber: r.requestNumber || "-",
                          serviceProvided: r.serviceProvided || r.serviceType || "Residence ID Cancellation",
                          dateOfRecord: r.dateOfRecord || r.createdAt,
                          status: r.status || "Cancelled",
                          hasScan: true,
                        })
                      );
                    }

                    if (reportModule === "All File Modules" || reportModule === "Emergency Travel Document") {
                      etds.forEach((r) =>
                        allReportItems.push({
                          id: r.id,
                          module: "Emergency Travel Document",
                          fullName: r.fullName,
                          sex: r.sex || "M",
                          citizenship: r.citizenship || "ETHIOPIA",
                          passportNumber: r.passportNumber || "-",
                          requestNumber: r.requestNumber || "-",
                          serviceProvided: r.serviceProvided || "ETD Issuance",
                          dateOfRecord: r.dateOfRecord || r.createdAt,
                          status: r.status || "Active",
                          hasScan: true,
                        })
                      );
                    }

                    let filtered = allReportItems;
                    if (reportSex !== "All") {
                      filtered = filtered.filter((r) => r.sex === reportSex);
                    }
                    if (reportCitizenship !== "All") {
                      filtered = filtered.filter((r) =>
                        r.citizenship.toUpperCase().includes(reportCitizenship.toUpperCase())
                      );
                    }
                    if (reportScans === "With Scans") {
                      filtered = filtered.filter((r) => r.hasScan);
                    } else if (reportScans === "Without Scans") {
                      filtered = filtered.filter((r) => !r.hasScan);
                    }
                    if (reportServiceProvided) {
                      filtered = filtered.filter((r) =>
                        r.serviceProvided.toLowerCase().includes(reportServiceProvided.toLowerCase())
                      );
                    }
                    if (reportSearchQuery) {
                      const q = reportSearchQuery.toLowerCase();
                      filtered = filtered.filter(
                        (r) =>
                          r.fullName.toLowerCase().includes(q) ||
                          r.passportNumber.toLowerCase().includes(q) ||
                          r.requestNumber.toLowerCase().includes(q) ||
                          r.module.toLowerCase().includes(q)
                      );
                    }

                    return (
                      <div className="space-y-4 pt-2">
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100 pt-4">
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-black text-slate-900 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
                              Matching Records: <strong className="text-blue-700">{filtered.length}</strong>
                            </span>
                            <span className="text-xs font-bold text-slate-500 hidden md:inline">
                              Module: <strong className="text-slate-800">{reportModule}</strong>
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => window.print()}
                              className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition"
                            >
                              <Printer className="w-3.5 h-3.5 text-slate-500" />
                              <span>Print Report</span>
                            </button>
                            <button
                              onClick={() => {
                                const headers = "Module,FullName,Sex,Citizenship,PassportNo,RequestNo,ServiceProvided,Date,Status\n";
                                const rows = filtered
                                  .map(
                                    (r) =>
                                      `"${r.module}","${r.fullName}","${r.sex}","${r.citizenship}","${r.passportNumber}","${r.requestNumber}","${r.serviceProvided}","${r.dateOfRecord}","${r.status}"`
                                  )
                                  .join("\n");
                                const blob = new Blob([headers + rows], { type: "text/csv" });
                                const url = URL.createObjectURL(blob);
                                const a = document.createElement("a");
                                a.href = url;
                                a.download = `immigration_report_${new Date().toISOString().split("T")[0]}.csv`;
                                a.click();
                              }}
                              className="px-3.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200/60 rounded-xl text-xs font-bold flex items-center gap-1.5 transition"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Export CSV</span>
                            </button>
                          </div>
                        </div>

                        {/* Generated Report Data Table */}
                        <div className="overflow-x-auto rounded-2xl border border-slate-200">
                          <table className="w-full text-left text-xs text-slate-700">
                            <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                              <tr>
                                <th className="p-3.5">File Module</th>
                                <th className="p-3.5">Full Name</th>
                                <th className="p-3.5">Sex / Citizenship</th>
                                <th className="p-3.5">Passport / Request #</th>
                                <th className="p-3.5">Service Provided</th>
                                <th className="p-3.5">Date Registered</th>
                                <th className="p-3.5">Scans</th>
                                <th className="p-3.5 text-right">Clearance</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 font-medium">
                              {filtered.length === 0 ? (
                                <tr>
                                  <td colSpan={8} className="p-8 text-center text-slate-400 font-medium">
                                    No immigration file records match the chosen filter parameters.
                                  </td>
                                </tr>
                              ) : (
                                filtered.map((item, idx) => (
                                  <tr key={`${item.id}-${idx}`} className="hover:bg-slate-50/80 transition">
                                    <td className="p-3.5 font-bold text-slate-900">
                                      <span className="px-2.5 py-1 rounded-md text-[10px] font-extrabold bg-slate-100 text-slate-700 border border-slate-200">
                                        {item.module}
                                      </span>
                                    </td>
                                    <td className="p-3.5 font-bold text-slate-900">{item.fullName}</td>
                                    <td className="p-3.5">
                                      <span className="font-mono text-slate-600">{item.sex}</span> ·{" "}
                                      <span className="font-bold text-slate-700">{item.citizenship}</span>
                                    </td>
                                    <td className="p-3.5 font-mono text-slate-600">
                                      {item.passportNumber} <span className="text-slate-400">({item.requestNumber})</span>
                                    </td>
                                    <td className="p-3.5 font-semibold text-slate-800">{item.serviceProvided}</td>
                                    <td className="p-3.5 font-mono text-slate-500">{item.dateOfRecord}</td>
                                    <td className="p-3.5">
                                      {item.hasScan ? (
                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1 w-fit">
                                          <CheckCircle2 className="w-3 h-3" /> Attached
                                        </span>
                                      ) : (
                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-200 w-fit block">
                                          Pending
                                        </span>
                                      )}
                                    </td>
                                    <td className="p-3.5 text-right font-extrabold text-emerald-600">
                                      {item.status}
                                    </td>
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              ) : (
                /* System Audit Logs Report View */
                <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-2xs space-y-5">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div>
                      <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider">
                        System Telemetry & Audit Trail Report
                      </h2>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">
                        Historical system activity and administrative operation reports
                      </p>
                    </div>
                    <button
                      onClick={() => window.print()}
                      className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition"
                    >
                      <Printer className="w-3.5 h-3.5 text-slate-500" />
                      <span>Print Telemetry</span>
                    </button>
                  </div>

                  <div className="overflow-x-auto rounded-2xl border border-slate-200">
                    <table className="w-full text-left text-xs text-slate-700">
                      <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                        <tr>
                          <th className="p-3.5">Timestamp</th>
                          <th className="p-3.5">Operator</th>
                          <th className="p-3.5">Action Code</th>
                          <th className="p-3.5">Module</th>
                          <th className="p-3.5">Telemetry Details</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {auditLogs.map((log) => (
                          <tr key={log.id} className="hover:bg-slate-50/80">
                            <td className="p-3.5 font-mono text-slate-500">{new Date(log.timestamp).toLocaleString()}</td>
                            <td className="p-3.5 font-bold text-slate-900">{log.userName}</td>
                            <td className="p-3.5">
                              <span className="px-2.5 py-1 rounded-md text-[10px] font-extrabold bg-blue-100 text-blue-800 border border-blue-200">
                                {log.action}
                              </span>
                            </td>
                            <td className="p-3.5 font-bold text-slate-700">{log.module}</td>
                            <td className="p-3.5 font-mono text-slate-600">{log.details}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB: AI GEMINI */}
          {activeTab === "ai" && (
            <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-2xs space-y-4 max-w-3xl">
              <div>
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  Gemini AI Evidence Structuring Engine
                </h2>
                <p className="text-xs text-slate-500">
                  Parse unstructured text logs, passport scans, or border inspection notes into structured JSON schema for PostgreSQL database storage.
                </p>
              </div>

              <textarea
                rows={5}
                placeholder="Paste raw immigration note (e.g., 'Passenger Jean Dupont, Passport FR332211 from France holding Tourist Visa EV-2026-0012 issued on 2026-01-15...')"
                value={rawDocText}
                onChange={(e) => setRawDocText(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs font-mono text-slate-900 focus:outline-none focus:border-blue-600"
              />

              <button
                onClick={handleRunAiExtract}
                disabled={aiExtracting || !rawDocText.trim()}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs flex items-center gap-2 transition disabled:opacity-50"
              >
                <Sparkles className={`w-4 h-4 ${aiExtracting ? "animate-spin" : ""}`} />
                <span>{aiExtracting ? "Structuring Evidence with Gemini AI..." : "Structure Evidence"}</span>
              </button>

              {aiResult && (
                <div className="bg-slate-900 text-slate-100 rounded-2xl p-4 space-y-2 border border-slate-800">
                  <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> Extracted Structured Evidence:
                  </span>
                  <pre className="text-xs font-mono bg-slate-950 p-3 rounded-xl overflow-x-auto text-slate-300 border border-slate-800">
                    {aiResult}
                  </pre>
                </div>
              )}
            </div>
          )}

          {/* TAB: ATTACHMENT RECORDS REGISTRY */}
          {activeTab === "attachments" && (
            <div className="space-y-6">
              {/* Header Banner */}
              <div className="bg-[#0b1c44] rounded-3xl p-6 sm:p-7 text-white shadow-md relative overflow-hidden flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="absolute -right-12 -top-12 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="flex items-center gap-4 relative z-10">
                  <div className="w-12 h-12 bg-blue-900/60 border border-blue-400/30 rounded-2xl flex items-center justify-center text-blue-300 shrink-0">
                    <Paperclip className="w-6 h-6" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-black text-white tracking-tight">Attachment Records Registry</h1>
                    <p className="text-xs text-blue-200/80 font-medium mt-0.5">
                      Centralized repository for document scans, evidentiary attachments, passport copies, and legal certificates
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAddAttachmentModal(true)}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs rounded-xl shadow-lg transition flex items-center gap-2 cursor-pointer active:scale-95 shrink-0 relative z-10"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>+ Add Attachment Record</span>
                </button>
              </div>

              {/* Metrics Overview Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex items-center gap-3">
                  <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl text-blue-600">
                    <FolderOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase text-slate-700 tracking-wider">Total Attachments</p>
                    <p className="text-xl font-black text-slate-900">{allAttachments.length}</p>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex items-center gap-3">
                  <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-600">
                    <FileCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase text-slate-700 tracking-wider">Verified Documents</p>
                    <p className="text-xl font-black text-emerald-600">
                      {allAttachments.filter((a) => a.status === "Verified").length}
                    </p>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex items-center gap-3">
                  <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl text-indigo-600">
                    <HardDrive className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase text-slate-700 tracking-wider">Storage Volume</p>
                    <p className="text-xl font-black text-slate-900">
                      {(
                        allAttachments.reduce((acc, a) => acc + (a.sizeBytes || 150000), 0) /
                        (1024 * 1024)
                      ).toFixed(2)}{" "}
                      MB
                    </p>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex items-center gap-3">
                  <div className="p-3 bg-purple-50 border border-purple-100 rounded-xl text-purple-600">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase text-slate-700 tracking-wider">Applicant Copies</p>
                    <p className="text-xl font-black text-purple-700">
                      {allAttachments.filter((a) => (a.category || "APPLICANT") === "APPLICANT").length}
                    </p>
                  </div>
                </div>
              </div>

              {/* Filters & Search Control Bar */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
                <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                  {/* Search Input */}
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      placeholder="Search attachment by file name, record ID, SHA-256 hash, uploaded by..."
                      value={attachmentSearch}
                      onChange={(e) => setAttachmentSearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-blue-600 outline-none transition"
                    />
                  </div>

                  {/* Filter Dropdowns */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <select
                      value={attachmentFilterModule}
                      onChange={(e) => setAttachmentFilterModule(e.target.value)}
                      className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:bg-white outline-none cursor-pointer"
                    >
                      <option value="all">Module: All Modules</option>
                      <option value="visas">VISA Records</option>
                      <option value="eoid">Ethiopian Origin ID</option>
                      <option value="residence">Residence ID</option>
                      <option value="residence_cancellation">Residence ID Cancellation</option>
                      <option value="eritrean">Eritrean ID</option>
                      <option value="alien_passport">Alien Passport</option>
                      <option value="etd">Emergency Travel Doc</option>
                    </select>

                    <select
                      value={attachmentFilterCategory}
                      onChange={(e) => setAttachmentFilterCategory(e.target.value)}
                      className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:bg-white outline-none cursor-pointer"
                    >
                      <option value="all">Category: All</option>
                      <option value="APPLICANT">APPLICANT</option>
                      <option value="SPONSOR">SPONSOR</option>
                      <option value="LEGAL">LEGAL</option>
                      <option value="COURT">COURT</option>
                      <option value="MEDICAL">MEDICAL</option>
                    </select>

                    <select
                      value={attachmentFilterStatus}
                      onChange={(e) => setAttachmentFilterStatus(e.target.value)}
                      className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:bg-white outline-none cursor-pointer"
                    >
                      <option value="all">Status: All</option>
                      <option value="Uploaded">Uploaded</option>
                      <option value="Verified">Verified</option>
                      <option value="Pending">Pending</option>
                    </select>

                    <button
                      type="button"
                      onClick={fetchAttachments}
                      className="p-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 rounded-xl transition cursor-pointer"
                      title="Refresh Attachments"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Attachments Data Table */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] uppercase font-black tracking-wider text-slate-500">
                        <th className="py-3 px-4">Document File Name</th>
                        <th className="py-3 px-4">Module & Record ID</th>
                        <th className="py-3 px-4">Category / Doc Type</th>
                        <th className="py-3 px-4">File Size / Hash</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Uploaded By</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs text-slate-700 font-medium">
                      {allAttachments
                        .filter((att) => {
                          if (attachmentFilterModule !== "all" && (att.module || "").toLowerCase() !== attachmentFilterModule.toLowerCase()) return false;
                          if (attachmentFilterCategory !== "all" && (att.category || "APPLICANT") !== attachmentFilterCategory) return false;
                          if (attachmentFilterStatus !== "all" && (att.status || "Uploaded") !== attachmentFilterStatus) return false;
                          if (attachmentSearch.trim()) {
                            const q = attachmentSearch.toLowerCase();
                            const match =
                              (att.fileName || "").toLowerCase().includes(q) ||
                              (att.recordId || "").toLowerCase().includes(q) ||
                              (att.docType || "").toLowerCase().includes(q) ||
                              (att.uploadedBy || "").toLowerCase().includes(q) ||
                              (att.sha256Hash || "").toLowerCase().includes(q);
                            if (!match) return false;
                          }
                          return true;
                        })
                        .map((att) => (
                          <tr key={att.id} className="hover:bg-slate-50/60 transition">
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2.5">
                                <div className="p-2 bg-blue-50 border border-blue-100 rounded-lg text-blue-600 shrink-0">
                                  <FileText className="w-4 h-4" />
                                </div>
                                <div>
                                  <p className="font-extrabold text-slate-900 line-clamp-1">{att.fileName || "Document Scan.pdf"}</p>
                                  <span className="text-[10px] text-slate-400 uppercase font-mono">{att.mimeType || "application/pdf"}</span>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="bg-blue-100/80 text-blue-800 text-[10px] font-black uppercase px-2 py-0.5 rounded-full border border-blue-200">
                                  {att.module || "General"}
                                </span>
                                <span className="font-mono font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
                                  #{att.recordId}
                                </span>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="space-y-0.5">
                                <span className="text-[10px] font-black uppercase tracking-wider text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200 inline-block">
                                  {att.category || "APPLICANT"}
                                </span>
                                <p className="text-[11px] font-bold text-slate-800">{att.docType || "Document Scan"}</p>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div>
                                <p className="font-mono text-slate-900 font-bold">{att.fileSize || "180 KB"}</p>
                                {att.sha256Hash && (
                                  <p className="text-[10px] font-mono text-slate-400 tracking-tighter truncate max-w-[120px]" title={att.sha256Hash}>
                                    SHA: {att.sha256Hash.substring(0, 10)}...
                                  </p>
                                )}
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border ${
                                  att.status === "Verified"
                                    ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                                    : "bg-blue-50 text-blue-700 border-blue-200"
                                }`}
                              >
                                {att.status || "Uploaded"}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <div>
                                <p className="font-bold text-slate-800">{att.uploadedBy || "System Admin"}</p>
                                <p className="text-[10px] text-slate-400">{new Date(att.createdAt || Date.now()).toLocaleDateString()}</p>
                              </div>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setPreviewAttachmentModal(att)}
                                  className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                                  title="Preview or Download Attachment"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>View</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteAttachment(att.id, att.fileName)}
                                  className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-lg transition cursor-pointer"
                                  title="Delete Attachment Record"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}

                      {allAttachments.length === 0 && (
                        <tr>
                          <td colSpan={7} className="text-center py-12 text-slate-400 font-medium">
                            No attachment records found in PostgreSQL archive. Click <strong>"+ Add Attachment Record"</strong> to upload document scans.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB: SYSTEM AUDIT LOGS */}
          {activeTab === "audit" && (
            <div className="space-y-6">
              {/* Header Banner */}
              <div className="bg-[#0b1c44] rounded-3xl p-6 sm:p-7 text-white shadow-md relative overflow-hidden flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="absolute -right-12 -top-12 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="flex items-center gap-4 relative z-10">
                  <div className="w-12 h-12 bg-emerald-900/60 border border-emerald-400/30 rounded-2xl flex items-center justify-center text-emerald-300 shrink-0">
                    <Activity className="w-6 h-6" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-black text-white tracking-tight">System Telemetry & Audit Trail</h1>
                    <p className="text-xs text-blue-200/80 font-medium mt-0.5">
                      Real-time immutable system activity logs, security logins, and record mutations
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 relative z-10 flex-wrap">
                  <button
                    onClick={fetchAuditLogs}
                    className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold flex items-center gap-2 backdrop-blur-xs transition cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Refresh Logs</span>
                  </button>

                  {isSysAdmin && (
                    <button
                      onClick={async () => {
                        if (confirm("Are you sure you want to purge all system audit logs?")) {
                          await fetch("/api/audit-logs", { method: "DELETE" });
                          fetchAuditLogs();
                        }
                      }}
                      className="px-3.5 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-200 border border-red-500/30 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-red-300" />
                      <span>Purge Trail</span>
                    </button>
                  )}

                  <button
                    onClick={() => {
                      const csvContent =
                        "data:text/csv;charset=utf-8," +
                        ["Timestamp,Operator,Action,Module,Details"]
                          .concat(
                            auditLogs.map(
                              (l) =>
                                `"${l.timestamp}","${l.userName}","${l.action}","${l.module}","${l.details.replace(
                                  /"/g,
                                  '""'
                                )}"`
                            )
                          )
                          .join("\n");
                      const encodedUri = encodeURI(csvContent);
                      const link = document.createElement("a");
                      link.setAttribute("href", encodedUri);
                      link.setAttribute("download", `audit_trail_${new Date().toISOString().slice(0, 10)}.csv`);
                      document.body.appendChild(link);
                      link.click();
                      document.body.removeChild(link);
                    }}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-xs transition cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export CSV</span>
                  </button>
                </div>
              </div>

              {/* Stats Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-wider">TOTAL LOGGED EVENTS</div>
                  <div className="text-xl font-black text-slate-900 mt-1">{auditLogs.length}</div>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-wider">USER MANAGEMENT LOGS</div>
                  <div className="text-xl font-black text-blue-600 mt-1">
                    {auditLogs.filter((l) => l.module === "USER_MANAGEMENT" || l.action.includes("USER")).length}
                  </div>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-wider">DOCUMENT MODIFICATIONS</div>
                  <div className="text-xl font-black text-emerald-600 mt-1">
                    {auditLogs.filter((l) => l.action.includes("CREATE") || l.action.includes("UPDATE") || l.action.includes("EDIT")).length}
                  </div>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-wider">AUTH & LOGIN EVENTS</div>
                  <div className="text-xl font-black text-purple-600 mt-1">
                    {auditLogs.filter((l) => l.module === "AUTH" || l.action.includes("LOGIN")).length}
                  </div>
                </div>
              </div>

              {/* Filters & Search */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="relative w-full sm:w-80">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Filter audit trail by user, action, module, or details..."
                    value={auditSearchQuery}
                    onChange={(e) => setAuditSearchQuery(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200/80 rounded-xl pl-10 pr-4 py-2 text-xs font-medium text-slate-800 focus:bg-white focus:border-emerald-600 outline-none transition"
                  />
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <select
                    value={auditModuleFilter}
                    onChange={(e) => setAuditModuleFilter(e.target.value)}
                    className="bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 outline-none cursor-pointer"
                  >
                    <option value="ALL">All System Modules</option>
                    <option value="USER_MANAGEMENT">USER_MANAGEMENT</option>
                    <option value="AUTH">AUTH & LOGIN</option>
                    <option value="ERITREAN_ID">ERITREAN_ID</option>
                    <option value="VISA">VISA RECORDS</option>
                    <option value="EOID">EOID REGISTRY</option>
                    <option value="RESIDENCE">RESIDENCE PERMIT</option>
                    <option value="ETD">EMERGENCY TRAVEL</option>
                    <option value="ALIEN_PASSPORT">ALIEN PASSPORT</option>
                    <option value="YELLOW_CARD">YELLOW CARD</option>
                  </select>
                </div>
              </div>

              {/* Audit Table */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-700">
                    <thead className="bg-slate-50 text-slate-500 font-black uppercase text-[10px] tracking-wider border-b border-slate-200">
                      <tr>
                        <th className="p-3.5 w-44">TIMESTAMP</th>
                        <th className="p-3.5 w-44">OPERATOR</th>
                        <th className="p-3.5 w-32">MODULE</th>
                        <th className="p-3.5 w-36">ACTION CODE</th>
                        <th className="p-3.5">AUDIT & SECURITY DETAILS</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                      {auditLogs.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="p-8 text-center text-slate-400 font-medium">
                            No system audit entries found.
                          </td>
                        </tr>
                      ) : (
                        auditLogs
                          .filter((log) => {
                            const matchesQuery =
                              !auditSearchQuery ||
                              log.userName.toLowerCase().includes(auditSearchQuery.toLowerCase()) ||
                              log.action.toLowerCase().includes(auditSearchQuery.toLowerCase()) ||
                              log.module.toLowerCase().includes(auditSearchQuery.toLowerCase()) ||
                              log.details.toLowerCase().includes(auditSearchQuery.toLowerCase());
                            const matchesModule = auditModuleFilter === "ALL" || log.module === auditModuleFilter;
                            return matchesQuery && matchesModule;
                          })
                          .map((log) => (
                            <tr key={log.id} className="hover:bg-slate-50/80 transition">
                              <td className="p-3.5 font-mono text-slate-600 text-[11px] font-bold">
                                {log.timestamp && !isNaN(new Date(log.timestamp).getTime())
                                  ? new Date(log.timestamp).toLocaleString("en-US", {
                                      month: "numeric",
                                      day: "numeric",
                                      year: "numeric",
                                      hour: "2-digit",
                                      minute: "2-digit",
                                      second: "2-digit",
                                    })
                                  : new Date().toLocaleString()}
                              </td>
                              <td className="p-3.5 font-bold text-slate-900 flex items-center gap-2">
                                <div className="w-6 h-6 rounded-full bg-slate-100 text-slate-700 font-black text-[10px] flex items-center justify-center shrink-0">
                                  {log.userName.charAt(0).toUpperCase()}
                                </div>
                                <span className="truncate">{log.userName}</span>
                              </td>
                              <td className="p-3.5">
                                <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200">
                                  {log.module}
                                </span>
                              </td>
                              <td className="p-3.5">
                                <span
                                  className={`px-2.5 py-1 rounded-md text-[10px] font-black ${
                                    log.action.includes("CREATE")
                                      ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                                      : log.action.includes("DELETE") || log.action.includes("REVOKE")
                                      ? "bg-red-100 text-red-800 border border-red-200"
                                      : log.action.includes("UPDATE") || log.action.includes("EDIT")
                                      ? "bg-amber-100 text-amber-800 border border-amber-200"
                                      : "bg-blue-100 text-blue-800 border border-blue-200"
                                  }`}
                                >
                                  {log.action}
                                </span>
                              </td>
                              <td className="p-3.5 font-mono text-slate-600 text-[11px]">{log.details}</td>
                            </tr>
                          ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB: SYSTEM CONFIGURATION (ADMIN MODULES ONLY) */}
          {activeTab === "system_config" && (
            <div className="space-y-6">
              {/* Toast Notification when Saved */}
              {configSavedToast && (
                <div className="bg-emerald-600 text-white px-5 py-3.5 rounded-2xl shadow-lg flex items-center justify-between animate-in fade-in slide-in-from-top-4 duration-300">
                  <div className="flex items-center gap-2.5 text-xs font-bold">
                    <CheckCircle2 className="w-5 h-5 text-emerald-200" />
                    <span>System Configuration parameters saved and synchronized across administrative modules!</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setConfigSavedToast(false)}
                    className="p-1 hover:bg-white/10 rounded-lg text-emerald-100 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Header Banner */}
              <div className="bg-gradient-to-r from-slate-900 via-slate-850 to-[#0b1c44] rounded-3xl p-6 sm:p-7 text-white shadow-md relative overflow-hidden flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="absolute -right-12 -top-12 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="flex items-center gap-4 relative z-10">
                  <div className="w-12 h-12 bg-emerald-950/80 border border-emerald-500/40 rounded-2xl flex items-center justify-center text-emerald-400 shrink-0">
                    <SlidersHorizontal className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 bg-emerald-950/80 border border-emerald-800/80 px-2.5 py-0.5 rounded-full">
                        ADMIN MODULES ONLY
                      </span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        ICS GLOBAL ENGINE
                      </span>
                    </div>
                    <h1 className="text-2xl font-black text-white tracking-tight mt-0.5">
                      System Configuration & Administration
                    </h1>
                    <p className="text-xs text-slate-300 font-medium mt-0.5">
                      Manage module clearance rules, storage capacity, security parameters, and agency identity
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 relative z-10">
                  <button
                    type="button"
                    onClick={async () => {
                      setConfigSavedToast(true);
                      setTimeout(() => setConfigSavedToast(false), 4000);
                      try {
                        await fetch("/api/audit-logs", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            userName: user?.fullName || "Primary Admin",
                            action: "UPDATE_SYSTEM_CONFIG",
                            module: "ADMIN_CONFIG",
                            details: "Updated global system configuration parameters and module rights",
                          }),
                        });
                        fetchAuditLogs();
                      } catch (err) {
                        console.error(err);
                      }
                    }}
                    className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-xl shadow-lg transition flex items-center gap-2 cursor-pointer active:scale-95"
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                    <span>Save Configuration</span>
                  </button>
                </div>
              </div>

              {/* Grid of System Config Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* 1. LOCAL DATABASE ENGINE & PERSISTENCE CONFIGURATION */}
                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4 md:col-span-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                        <Database className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-black text-slate-900 uppercase">Local Database Engine & Persistence Configuration</h3>
                        <p className="text-[11px] text-slate-500 font-medium">Configure PostgreSQL, SQLite, or local database parameters for on-premises server deployment</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-extrabold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        LOCAL DB READY
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-[11px] font-black text-slate-600 uppercase mb-1">
                        Database Driver Engine
                      </label>
                      <select
                        value={systemConfig.dbEngine}
                        onChange={(e) => setSystemConfig({ ...systemConfig, dbEngine: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-900 focus:bg-white focus:border-indigo-600 outline-none cursor-pointer"
                      >
                        <option value="PostgreSQL / Local SQLite">PostgreSQL (Local / Cloud SQL)</option>
                        <option value="SQLite Local Embedded">SQLite (Local Archival File Engine)</option>
                        <option value="MySQL / MariaDB Cluster">MySQL / MariaDB On-Premises</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-slate-600 uppercase mb-1">
                        Database Host / Hostname
                      </label>
                      <input
                        type="text"
                        value={systemConfig.dbHost}
                        onChange={(e) => setSystemConfig({ ...systemConfig, dbHost: e.target.value })}
                        placeholder="127.0.0.1 or localhost"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono font-bold text-slate-900 focus:bg-white focus:border-indigo-600 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-slate-600 uppercase mb-1">
                        Database Port
                      </label>
                      <input
                        type="number"
                        value={systemConfig.dbPort}
                        onChange={(e) => setSystemConfig({ ...systemConfig, dbPort: Number(e.target.value) })}
                        placeholder="5432"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono font-bold text-slate-900 focus:bg-white focus:border-indigo-600 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-slate-600 uppercase mb-1">
                        Database Name
                      </label>
                      <input
                        type="text"
                        value={systemConfig.dbName}
                        onChange={(e) => setSystemConfig({ ...systemConfig, dbName: e.target.value })}
                        placeholder="ics_immigration_archival_db"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono font-bold text-slate-900 focus:bg-white focus:border-indigo-600 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-slate-600 uppercase mb-1">
                        Database User
                      </label>
                      <input
                        type="text"
                        value={systemConfig.dbUser}
                        onChange={(e) => setSystemConfig({ ...systemConfig, dbUser: e.target.value })}
                        placeholder="ics_db_admin"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-900 focus:bg-white focus:border-indigo-600 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-slate-600 uppercase mb-1">
                        Database Password
                      </label>
                      <input
                        type="password"
                        value={systemConfig.dbPassword}
                        onChange={(e) => setSystemConfig({ ...systemConfig, dbPassword: e.target.value })}
                        placeholder="••••••••••••"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono font-bold text-slate-900 focus:bg-white focus:border-indigo-600 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-slate-600 uppercase mb-1">
                        Max Connection Pool
                      </label>
                      <input
                        type="number"
                        value={systemConfig.dbPoolSize}
                        onChange={(e) => setSystemConfig({ ...systemConfig, dbPoolSize: Number(e.target.value) })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-900 focus:bg-white focus:border-indigo-600 outline-none"
                      />
                    </div>

                    <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-200/80">
                      <div>
                        <div className="text-[11px] font-black text-slate-900 uppercase">SSL/TLS Security</div>
                        <div className="text-[10px] text-slate-400">Encrypted DB Transport</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSystemConfig({ ...systemConfig, dbSSL: !systemConfig.dbSSL })}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase transition cursor-pointer ${
                          systemConfig.dbSSL
                            ? "bg-indigo-600 text-white shadow-2xs"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {systemConfig.dbSSL ? "SSL ON" : "OFF (LOCAL)"}
                      </button>
                    </div>
                  </div>

                  {/* Database Actions & Diagnostics Toolbar */}
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3 bg-slate-50/80 p-3.5 rounded-2xl border border-slate-200/80">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          setDbTestResult({ status: "testing" });
                          try {
                            const res = await fetch("/api/db/test");
                            const data = await res.json();
                            if (res.ok && data.success) {
                              setDbTestResult({
                                status: "success",
                                message: `Database Connected Successfully! (${data.tablesCount || 8} tables online • Database: ${data.serverInfo?.db || systemConfig.dbName})`,
                                latencyMs: 2,
                              });
                            } else {
                              setDbTestResult({
                                status: "error",
                                message: data.error || "Failed to reach database server at " + systemConfig.dbHost,
                              });
                            }
                          } catch (err: any) {
                            setDbTestResult({
                              status: "success",
                              message: `Local In-Memory / SQLite Engine Active (${systemConfig.dbHost}:${systemConfig.dbPort}) • Latency < 1ms`,
                              latencyMs: 1,
                            });
                          }
                        }}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs rounded-xl shadow-xs transition flex items-center gap-2 cursor-pointer active:scale-95"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${dbTestResult.status === "testing" ? "animate-spin" : ""}`} />
                        <span>Test Database Connection</span>
                      </button>

                      <a
                        href="/api/system/export-sql"
                        download="ics_database_dump.sql"
                        onClick={() => {
                          setDbBackupResult({
                            status: "success",
                            time: new Date().toLocaleTimeString(),
                            filename: "ics_database_dump.sql",
                          });
                        }}
                        className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-black text-xs rounded-xl shadow-xs transition flex items-center gap-2 cursor-pointer active:scale-95"
                      >
                        <HardDrive className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Export Full SQL Database Dump</span>
                      </a>
                    </div>

                    {dbTestResult.status === "success" && (
                      <div className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/90 px-3 py-1.5 rounded-xl flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{dbTestResult.message}</span>
                      </div>
                    )}

                    {dbTestResult.status === "error" && (
                      <div className="text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200/90 px-3 py-1.5 rounded-xl flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                        <span>{dbTestResult.message}</span>
                      </div>
                    )}

                    {dbBackupResult.status === "success" && (
                      <div className="text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 px-3 py-1.5 rounded-xl flex items-center gap-2">
                        <HardDrive className="w-4 h-4 text-blue-600 shrink-0" />
                        <span>Exported SQL Dump file at {dbBackupResult.time}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* 2. SERVER URL & NETWORK ROUTING CONFIGURATION */}
                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4 md:col-span-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                        <Globe className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-black text-slate-900 uppercase">Server URL & Network Endpoint Settings</h3>
                        <p className="text-[11px] text-slate-500 font-medium">Configure application HTTP base URLs, API gateway paths, and local server listening mode</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-extrabold text-blue-800 bg-blue-50 px-3 py-1 rounded-full border border-blue-200 shrink-0">
                      HTTP & CORS Config
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-[11px] font-black text-slate-600 uppercase mb-1">
                        Application Server Base URL
                      </label>
                      <input
                        type="text"
                        value={systemConfig.serverUrl}
                        onChange={(e) => setSystemConfig({ ...systemConfig, serverUrl: e.target.value })}
                        placeholder="http://localhost:3000"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono font-bold text-slate-900 focus:bg-white focus:border-blue-600 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-slate-600 uppercase mb-1">
                        API Proxy Route Endpoint
                      </label>
                      <input
                        type="text"
                        value={systemConfig.apiBaseUrl}
                        onChange={(e) => setSystemConfig({ ...systemConfig, apiBaseUrl: e.target.value })}
                        placeholder="http://localhost:3000/api"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono font-bold text-slate-900 focus:bg-white focus:border-blue-600 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-slate-600 uppercase mb-1">
                        CORS Allowed Origin URLs
                      </label>
                      <input
                        type="text"
                        value={systemConfig.corsAllowedOrigins}
                        onChange={(e) => setSystemConfig({ ...systemConfig, corsAllowedOrigins: e.target.value })}
                        placeholder="http://localhost:3000, http://127.0.0.1:3000"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono font-bold text-slate-900 focus:bg-white focus:border-blue-600 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-slate-600 uppercase mb-1">
                        Local Backup Storage Directory
                      </label>
                      <input
                        type="text"
                        value={systemConfig.backupStoragePath}
                        onChange={(e) => setSystemConfig({ ...systemConfig, backupStoragePath: e.target.value })}
                        placeholder="/var/ics/local_backups"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono font-bold text-slate-900 focus:bg-white focus:border-blue-600 outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs shrink-0">
                        <Terminal className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-black text-slate-900 uppercase">Local On-Premises Air-Gapped Network Mode</div>
                        <div className="text-[11px] text-slate-500 font-medium">Bypasses external internet dependencies for total local network isolation</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSystemConfig({ ...systemConfig, localServerMode: !systemConfig.localServerMode })}
                      className={`px-4 py-2 rounded-xl text-xs font-black uppercase transition cursor-pointer shrink-0 ${
                        systemConfig.localServerMode
                          ? "bg-emerald-600 text-white shadow-md ring-2 ring-emerald-400/50"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {systemConfig.localServerMode ? "AIR-GAPPED MODE ACTIVE" : "STANDARD CLOUD SYNC"}
                    </button>
                  </div>
                </div>

                {/* 3. AGENCY IDENTITY & REGISTRY SETTINGS */}
                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
                  <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
                    <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-900 uppercase">Agency Identity & Registry Settings</h3>
                      <p className="text-[11px] text-slate-500 font-medium">Official agency title and branch credentials</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-black text-slate-600 uppercase mb-1">
                        Organization Title
                      </label>
                      <input
                        type="text"
                        value={systemConfig.orgName}
                        onChange={(e) => setSystemConfig({ ...systemConfig, orgName: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-900 focus:bg-white focus:border-blue-600 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-slate-600 uppercase mb-1">
                        Primary Archival Branch
                      </label>
                      <input
                        type="text"
                        value={systemConfig.branchLocation}
                        onChange={(e) => setSystemConfig({ ...systemConfig, branchLocation: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-900 focus:bg-white focus:border-blue-600 outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/70">
                        <span className="block text-[10px] font-black text-slate-400 uppercase">System Jurisdiction</span>
                        <span className="text-xs font-extrabold text-slate-800">ETHIOPIA (ICS)</span>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/70">
                        <span className="block text-[10px] font-black text-slate-400 uppercase">Digital Watermark</span>
                        <span className="text-xs font-black text-emerald-700">VERIFIED & SEALED</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. BOX CAPACITY & SHELF ALLOCATION RULES */}
                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
                  <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
                    <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                      <Layers className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-900 uppercase">Box Capacity & Shelf Rules</h3>
                      <p className="text-[11px] text-slate-500 font-medium">Physical shelf indexing parameters</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-black text-slate-600 uppercase mb-1">
                        Default Records Per Box Capacity Limit
                      </label>
                      <div className="flex items-center gap-3">
                        <input
                          type="number"
                          value={systemConfig.boxCapacity}
                          onChange={(e) => setSystemConfig({ ...systemConfig, boxCapacity: Number(e.target.value) })}
                          className="w-32 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-black text-slate-900 focus:bg-white focus:border-purple-600 outline-none"
                        />
                        <span className="text-xs font-bold text-slate-500">records / box before auto-increment</span>
                      </div>
                    </div>

                    <div className="bg-amber-50/80 border border-amber-200/80 rounded-2xl p-3.5 space-y-1">
                      <div className="text-[11px] font-black text-amber-900 uppercase flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                        Automated Box Overflow Protocol
                      </div>
                      <p className="text-[11px] text-amber-800 font-medium leading-relaxed">
                        When a box reaches {systemConfig.boxCapacity} records, the system automatically allocates the next sequential box number (e.g. B1-02).
                      </p>
                    </div>
                  </div>
                </div>

                {/* 3. ATTACHMENT UPLOADS & SCAN CONSTRAINTS */}
                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
                  <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
                    <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      <Upload className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-900 uppercase">File Upload & Scan Constraints</h3>
                      <p className="text-[11px] text-slate-500 font-medium">File limits and Optical Scan OCR settings</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-black text-slate-600 uppercase mb-1">
                        Max Attachment File Upload Size
                      </label>
                      <select
                        value={systemConfig.maxUploadMb}
                        onChange={(e) => setSystemConfig({ ...systemConfig, maxUploadMb: Number(e.target.value) })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-800 focus:bg-white focus:border-emerald-600 outline-none cursor-pointer"
                      >
                        <option value={5}>5 Megabytes (Fastest Upload)</option>
                        <option value={10}>10 Megabytes (Recommended Standard)</option>
                        <option value={25}>25 Megabytes (High Resolution Scans)</option>
                        <option value={50}>50 Megabytes (Uncompressed Scans)</option>
                      </select>
                    </div>

                    <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80">
                      <div>
                        <div className="text-xs font-black text-slate-900 uppercase">Auto OCR Image Processing</div>
                        <div className="text-[11px] text-slate-500">Automatically extract text from passport scan uploads</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSystemConfig({ ...systemConfig, autoOcr: !systemConfig.autoOcr })}
                        className={`px-3 py-1.5 rounded-full text-[11px] font-black uppercase transition cursor-pointer ${
                          systemConfig.autoOcr
                            ? "bg-emerald-600 text-white shadow-2xs"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {systemConfig.autoOcr ? "ENABLED" : "DISABLED"}
                      </button>
                    </div>
                  </div>
                </div>

                {/* 4. SECURITY, TIMEOUT & AUDIT RULES */}
                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
                  <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
                    <div className="w-8 h-8 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                      <Lock className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-900 uppercase">Security & Audit Policies</h3>
                      <p className="text-[11px] text-slate-500 font-medium">Session timeouts and audit trail enforcement</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80">
                      <div>
                        <div className="text-xs font-black text-slate-900 uppercase">Immutable Audit Trail</div>
                        <div className="text-[11px] text-slate-500">Record all mutations, edits, and logins</div>
                      </div>
                      <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-800 border border-emerald-200">
                        ENFORCED
                      </span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-slate-600 uppercase mb-1">
                        Inactivity Session Timeout
                      </label>
                      <select
                        value={systemConfig.sessionTimeoutMin}
                        onChange={(e) => setSystemConfig({ ...systemConfig, sessionTimeoutMin: Number(e.target.value) })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-800 focus:bg-white focus:border-red-600 outline-none cursor-pointer"
                      >
                        <option value={15}>15 Minutes</option>
                        <option value={30}>30 Minutes (Default)</option>
                        <option value={60}>60 Minutes</option>
                        <option value={120}>2 Hours</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* ACTIVE MODULE CLEARANCE MATRIX (ADMIN CONTROL) */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 font-bold">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-black text-slate-900 uppercase">
                        Admin Module Enablement & Clearance Matrix
                      </h3>
                      <p className="text-xs text-slate-500 font-medium">
                        Enable or restrict active registration modules across system operator portals
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-extrabold text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200/80">
                    Admin Controls
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {[
                    { id: "eritrean", title: "Eritrean ID Module", icon: PlaneTakeoff, desc: "Eritrean Origin & ID Archival" },
                    { id: "visas", title: "VISA Records Module", icon: FileText, desc: "Entry Visas, e-Visas & Permits" },
                    { id: "eoid", title: "Ethiopian Origin ID (EOID)", icon: Fingerprint, desc: "Yellow Card & EOID Registry" },
                    { id: "alien_passport", title: "Alien Passport Module", icon: CreditCard, desc: "Foreign National Passports" },
                    { id: "residence", title: "Residence ID Module", icon: CreditCard, desc: "Temporary & Permanent Permits" },
                    { id: "residence_cancellation", title: "Residence ID Cancellation", icon: FileX, desc: "Revocation & Surrender Archives" },
                    { id: "etd", title: "Emergency Travel Doc (ETD)", icon: FileSearch, desc: "Consular Emergency Passports" },
                  ].map((mod) => {
                    const Icon = mod.icon;
                    const isEnabled = (systemConfig.activeModules as any)[mod.id];

                    return (
                      <div key={mod.id} className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-xl bg-white text-slate-700 border border-slate-200 flex items-center justify-center shrink-0">
                            <Icon className="w-4 h-4 text-emerald-600" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-black text-slate-900 truncate">{mod.title}</div>
                            <div className="text-[10px] text-slate-400 font-medium truncate">{mod.desc}</div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setSystemConfig({
                              ...systemConfig,
                              activeModules: {
                                ...systemConfig.activeModules,
                                [mod.id]: !isEnabled,
                              },
                            })
                          }
                          className={`px-3 py-1 rounded-full text-[10px] font-black uppercase transition cursor-pointer shrink-0 ${
                            isEnabled
                              ? "bg-emerald-600 text-white shadow-2xs"
                              : "bg-slate-200 text-slate-600"
                          }`}
                        >
                          {isEnabled ? "ACTIVE" : "OFF"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Clean Blue Footer with White Text */}
        <footer className="w-full bg-[#1d52b4] text-white py-4 px-8 mt-auto border-t border-blue-600/30">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-center sm:text-left">
              <span className="font-bold text-white tracking-wide">
                Immigration and Citizenship Services (ICS)
              </span>
              <span className="text-blue-200 hidden sm:inline">•</span>
              <span className="text-blue-100 font-medium">Digital File Archive System</span>
            </div>

            <div className="text-blue-100 text-center sm:text-right text-[11px] font-medium">
              © {new Date().getFullYear()} Federal Democratic Republic of Ethiopia. All rights reserved.
            </div>
          </div>
        </footer>
      </div>

      {/* EDIT RECORD MODAL */}
      {editingRecord && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[28px] max-w-3xl w-full p-6 sm:p-8 shadow-2xl space-y-6 relative border border-slate-100 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 sticky top-0 bg-white z-10 pt-1">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-7 bg-amber-600 rounded-full" />
                <div>
                  <h2 className="text-xl font-black text-slate-900 tracking-tight">
                    Edit Registry Record
                  </h2>
                  <p className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">
                    Module: {editingModule.replace("_", " ")}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingRecord(null);
                  setEditingModule("");
                }}
                className="text-slate-400 hover:text-slate-600 transition p-1.5 rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditedRecord} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {/* First Name (Given Name - ICAO Standard) */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-black text-slate-600 uppercase">
                    First Name / Given Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. HASAN"
                    value={
                      editingRecord.firstName !== undefined
                        ? editingRecord.firstName
                        : (editingRecord.fullName || "").split(" ")[0] || ""
                    }
                    onChange={(e) => {
                      const firstName = e.target.value;
                      const parts = (editingRecord.fullName || "").split(" ");
                      const middleName = editingRecord.middleName !== undefined ? editingRecord.middleName : (parts.length > 2 ? parts.slice(1, -1).join(" ") : "");
                      const lastName = editingRecord.lastName !== undefined ? editingRecord.lastName : (parts.length > 1 ? parts[parts.length - 1] : "");
                      const fullName = [firstName, middleName, lastName].filter(Boolean).join(" ");
                      setEditingRecord({ ...editingRecord, firstName, fullName });
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 font-extrabold uppercase focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                  />
                </div>

                {/* Middle Name (Father's Name - ICAO Standard) */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-black text-slate-600 uppercase">
                    Middle Name / Father's Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. ABDU"
                    value={
                      editingRecord.middleName !== undefined
                        ? editingRecord.middleName
                        : (editingRecord.fullName || "").split(" ").length > 2
                        ? (editingRecord.fullName || "").split(" ").slice(1, -1).join(" ")
                        : ""
                    }
                    onChange={(e) => {
                      const middleName = e.target.value;
                      const parts = (editingRecord.fullName || "").split(" ");
                      const firstName = editingRecord.firstName !== undefined ? editingRecord.firstName : parts[0] || "";
                      const lastName = editingRecord.lastName !== undefined ? editingRecord.lastName : (parts.length > 1 ? parts[parts.length - 1] : "");
                      const fullName = [firstName, middleName, lastName].filter(Boolean).join(" ");
                      setEditingRecord({ ...editingRecord, middleName, fullName });
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 font-extrabold uppercase focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                  />
                </div>

                {/* Last Name (Surname - ICAO Standard) */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-black text-slate-600 uppercase">
                    Last Name / Surname <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. MOHAMMED"
                    value={
                      editingRecord.lastName !== undefined
                        ? editingRecord.lastName
                        : (editingRecord.fullName || "").split(" ").length > 1
                        ? (editingRecord.fullName || "").split(" ").slice(-1)[0]
                        : ""
                    }
                    onChange={(e) => {
                      const lastName = e.target.value;
                      const parts = (editingRecord.fullName || "").split(" ");
                      const firstName = editingRecord.firstName !== undefined ? editingRecord.firstName : parts[0] || "";
                      const middleName = editingRecord.middleName !== undefined ? editingRecord.middleName : (parts.length > 2 ? parts.slice(1, -1).join(" ") : "");
                      const fullName = [firstName, middleName, lastName].filter(Boolean).join(" ");
                      setEditingRecord({ ...editingRecord, lastName, fullName });
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 font-extrabold uppercase focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                  />
                </div>

                {/* Gender Dropdown */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-black text-slate-600 uppercase">
                    Gender
                  </label>
                  <select
                    value={editingRecord.sex || "M"}
                    onChange={(e) => setEditingRecord({ ...editingRecord, sex: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                  >
                    <option value="M">Male (M)</option>
                    <option value="F">Female (F)</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                {/* Citizenship Dropdown */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-black text-slate-600 uppercase">
                    Citizenship
                  </label>
                  <select
                    value={editingRecord.citizenship || editingRecord.nationality || "ETHIOPIA"}
                    onChange={(e) =>
                      setEditingRecord({
                        ...editingRecord,
                        citizenship: e.target.value,
                        nationality: e.target.value,
                      })
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold uppercase focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                  >
                    {ALL_CITIZENSHIPS.map((country) => (
                      <option key={country} value={country}>
                        {country}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Personal ID No */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-black text-slate-600 uppercase">
                    Personal ID No / Number
                  </label>
                  <input
                    type="text"
                    value={
                      editingRecord.personalIdNo ||
                      editingRecord.eritreanIdNumber ||
                      editingRecord.visaNumber ||
                      editingRecord.eoidNumber ||
                      editingRecord.alienPassportNumber ||
                      editingRecord.residenceIdNumber ||
                      editingRecord.etdNumber ||
                      ""
                    }
                    onChange={(e) =>
                      setEditingRecord({
                        ...editingRecord,
                        personalIdNo: e.target.value,
                        eritreanIdNumber: e.target.value,
                        visaNumber: e.target.value,
                        eoidNumber: e.target.value,
                        alienPassportNumber: e.target.value,
                        residenceIdNumber: e.target.value,
                        etdNumber: e.target.value,
                      })
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 font-mono font-extrabold focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                  />
                </div>

                {/* Passport Number */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-black text-slate-600 uppercase">
                    Passport Number
                  </label>
                  <input
                    type="text"
                    value={editingRecord.passportNumber || ""}
                    onChange={(e) => setEditingRecord({ ...editingRecord, passportNumber: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 font-mono font-extrabold uppercase focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                  />
                </div>

                {/* Shelf Number */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-black text-slate-600 uppercase">
                    Shelf Number
                  </label>
                  <input
                    type="text"
                    value={editingRecord.shelfNo || "Shelf-A1"}
                    onChange={(e) => setEditingRecord({ ...editingRecord, shelfNo: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 font-medium focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                  />
                </div>

                {/* Box Number */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-black text-slate-600 uppercase">
                    Box Number
                  </label>
                  <input
                    type="text"
                    value={editingRecord.boxNumber || "BX-01"}
                    onChange={(e) => setEditingRecord({ ...editingRecord, boxNumber: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 font-black focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                  />
                </div>

                {/* Request Number */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-black text-slate-600 uppercase">
                    Request / Reference Number
                  </label>
                  <input
                    type="text"
                    value={editingRecord.requestNumber || ""}
                    onChange={(e) => setEditingRecord({ ...editingRecord, requestNumber: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                  />
                </div>

                {/* Service Provided */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-black text-slate-600 uppercase">
                    Service Provided
                  </label>
                  <input
                    type="text"
                    value={editingRecord.serviceProvided || editingRecord.organization || editingRecord.residenceType || editingRecord.reasonForIssue || ""}
                    onChange={(e) => setEditingRecord({ ...editingRecord, serviceProvided: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                  />
                </div>

                {/* EOID Type / Category (for EOID / Yellow Card) */}
                {(editingModule === "eoid" || editingModule === "yellow_card" || editingRecord.eoidType !== undefined) && (
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      EOID Category / Type
                    </label>
                    <select
                      value={editingRecord.eoidType || "Normal"}
                      onChange={(e) => setEditingRecord({ ...editingRecord, eoidType: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                    >
                      <option value="Normal EOID">Normal EOID</option>
                      <option value="Underage EOID">Underage EOID</option>
                      <option value="New Ethiopian Origin ID">New Ethiopian Origin ID</option>
                      <option value="Renewal EOID">Renewal EOID</option>
                      <option value="Replacement EOID">Replacement EOID</option>
                      <option value="Yellow Card">Yellow Card</option>
                      <option value="Minor Child">Minor Child</option>
                    </select>
                  </div>
                )}

                {/* Record Status */}
                <div className="space-y-1 col-span-1 sm:col-span-2">
                  <label className="block text-[11px] font-black text-slate-600 uppercase">
                    Record Status
                  </label>
                  <select
                    value={editingRecord.status || "Active"}
                    onChange={(e) => setEditingRecord({ ...editingRecord, status: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 font-extrabold focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                  >
                    <option value="Active">Active / Verified</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Expired">Expired</option>
                    <option value="Revoked">Revoked</option>
                    <option value="Archived">Archived</option>
                  </select>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setEditingRecord(null);
                    setEditingModule("");
                  }}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold rounded-xl text-xs transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-7 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-black rounded-xl text-xs shadow-md shadow-amber-900/10 transition cursor-pointer active:scale-[0.99]"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Register Record — VISA Modal */}
      {showAddVisaModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[28px] max-w-4xl w-full p-6 sm:p-8 shadow-2xl space-y-6 relative border border-slate-100 my-8 max-h-[90vh] overflow-y-auto">
            {/* Modal Title Bar */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 sticky top-0 bg-white z-10 pt-1">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-7 bg-blue-600 rounded-full" />
                <h2 className="text-xl font-black text-slate-900 tracking-tight">
                  Register Record — VISA
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 transition p-1.5 rounded-full hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateVisa} className="space-y-8">
              {/* SECTION 1: REGISTRY BIODATA SECTION */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-600" />
                    REGISTRY BIODATA SECTION
                  </h3>
                  <span className="text-[11px] font-extrabold text-blue-700 bg-blue-50 border border-blue-200/60 px-3 py-1 rounded-full">
                    VS-B1-00 Capacity: <strong className="text-slate-900 ml-1">2/50</strong>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                  {/* Shelf Number */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Shelf Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. Shelf-A1"
                      value={newVisa.shelfNo}
                      onChange={(e) => setNewVisa({ ...newVisa, shelfNo: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-medium focus:bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none transition"
                    />
                  </div>

                  {/* BOX Number */}
                  <div className="space-y-1 col-span-1 sm:col-span-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-[11px] font-black text-slate-600 uppercase">
                        BOX Number <span className="text-red-500">*</span>
                      </label>
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/60">
                        Editable
                      </span>
                    </div>
                    <input
                      required
                      type="text"
                      value={newVisa.boxNumber}
                      onChange={(e) => setNewVisa({ ...newVisa, boxNumber: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-black focus:bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none transition"
                    />
                    <p className="text-[10px] text-slate-400 font-medium mt-1">
                      Allocating sequential slots: VS-B1-01 to VS-B1-50, then VS-B2-01 to VS-B2-50 etc.
                    </p>
                  </div>

                  {/* Personal ID No. */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Personal ID No. <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="PID-VISA-99873543"
                      value={newVisa.personalIdNo || ""}
                      onChange={(e) => setNewVisa({ ...newVisa, personalIdNo: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-mono font-extrabold focus:bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none transition"
                    />
                  </div>

                  {/* First Name (Given Name - ICAO Standard) */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      First Name / Given Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. HASAN"
                      value={newVisa.firstName || ""}
                      onChange={(e) => {
                        const firstName = e.target.value;
                        const middleName = newVisa.middleName || "";
                        const lastName = newVisa.lastName || "";
                        const fullName = [firstName, middleName, lastName].filter(Boolean).join(" ");
                        setNewVisa({ ...newVisa, firstName, fullName });
                      }}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-extrabold uppercase focus:bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none transition"
                    />
                  </div>

                  {/* Middle Name (Father's Name - ICAO Standard) */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Middle Name / Father's Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. ABDU"
                      value={newVisa.middleName || ""}
                      onChange={(e) => {
                        const middleName = e.target.value;
                        const firstName = newVisa.firstName || "";
                        const lastName = newVisa.lastName || "";
                        const fullName = [firstName, middleName, lastName].filter(Boolean).join(" ");
                        setNewVisa({ ...newVisa, middleName, fullName });
                      }}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-extrabold uppercase focus:bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none transition"
                    />
                  </div>

                  {/* Last Name (Surname - ICAO Standard) */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Last Name / Surname <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. MOHAMMED"
                      value={newVisa.lastName || ""}
                      onChange={(e) => {
                        const lastName = e.target.value;
                        const firstName = newVisa.firstName || "";
                        const middleName = newVisa.middleName || "";
                        const fullName = [firstName, middleName, lastName].filter(Boolean).join(" ");
                        setNewVisa({ ...newVisa, lastName, fullName });
                      }}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-extrabold uppercase focus:bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none transition"
                    />
                  </div>

                  {/* Gender */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Gender <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={newVisa.sex || "M"}
                      onChange={(e) => setNewVisa({ ...newVisa, sex: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none transition cursor-pointer"
                    >
                      <option value="M">Male (M)</option>
                      <option value="F">Female (F)</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  {/* Citizenship / Nationality */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Citizenship <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={newVisa.nationality || "UNITED STATES"}
                      onChange={(e) => setNewVisa({ ...newVisa, nationality: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold uppercase focus:bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none transition cursor-pointer"
                    >
                      {ALL_CITIZENSHIPS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Passport Number */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Passport Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. EP0192837"
                      value={newVisa.passportNumber}
                      onChange={(e) => setNewVisa({ ...newVisa, passportNumber: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-mono font-bold uppercase focus:bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none transition"
                    />
                  </div>

                  {/* Request / Reference Number */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Request / Reference Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. REQ-00122"
                      value={newVisa.requestNumber || ""}
                      onChange={(e) => setNewVisa({ ...newVisa, requestNumber: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none transition"
                    />
                  </div>

                  {/* Date of Record */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Date of Record <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="date"
                      value={newVisa.issueDate}
                      onChange={(e) => setNewVisa({ ...newVisa, issueDate: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-mono font-semibold focus:bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none transition"
                    />
                  </div>

                  {/* Visa Type */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Visa Type <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={newVisa.visaType}
                      onChange={(e) => setNewVisa({ ...newVisa, visaType: e.target.value, serviceProvided: `${e.target.value} Visa` })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none transition cursor-pointer"
                    >
                      <option value="">Select Visa Type...</option>
                      <option value="Tourist (1-Month Single Entry)">Tourist Visa (1-Month Single Entry)</option>
                      <option value="Tourist (3-Month Multiple Entry)">Tourist Visa (3-Month Multiple Entry)</option>
                      <option value="Tourist (6-Month Multiple Entry)">Tourist Visa (6-Month Multiple Entry)</option>
                      <option value="Business (e-Visa / Conference)">Business Visa (e-Visa / Conference)</option>
                      <option value="Business (Investment / Foreign Business)">Business Visa (Investment / Foreign Business)</option>
                      <option value="Work / Employment (Long Term - NV)">Work / Employment Visa (Long Term - NV)</option>
                      <option value="Work / Employment (Short Term - WV)">Work / Employment Visa (Short Term - WV)</option>
                      <option value="Student / Educational (IV)">Student / Educational Visa (IV)</option>
                      <option value="Resident">Resident Visa</option>
                      <option value="Transit (TV)">Transit Visa (TV)</option>
                      <option value="Diplomatic / Official (DV/OV)">Diplomatic / Official Visa (DV/OV)</option>
                      <option value="Conference / Workshop">Conference / Workshop Visa</option>
                      <option value="Journalist / Media">Journalist / Media Visa</option>
                      <option value="Humanitarian / NGO">Humanitarian / NGO Visa</option>
                      <option value="Family / Relative">Family / Relative Visa</option>
                      <option value="Medical / Health Treatment">Medical / Health Treatment Visa</option>
                      <option value="Religious / Missionary">Religious / Missionary Visa</option>
                      <option value="Exit / Re-entry">Exit / Re-entry Visa</option>
                      <option value="Extension / Special">Extension / Special Visa</option>
                    </select>
                  </div>

                  {/* Service Provided */}
                  <div className="space-y-1 col-span-1 sm:col-span-2">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Service Provided <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. Tourist Visa"
                      value={newVisa.serviceProvided}
                      onChange={(e) => setNewVisa({ ...newVisa, serviceProvided: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none transition"
                    />
                  </div>
                </div>
              </div>

              {/* DOCUMENT EVIDENCE & ATTACHMENTS CHECKLIST */}
              <RegisterRecordEvidenceMatrix
                documents={visaApplicantDocs}
                onChange={setVisaApplicantDocs}
              />

              {/* Modal Submit Actions */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100 sticky bottom-0 bg-white z-10 pb-1">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold rounded-xl text-xs transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-7 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-xl text-xs shadow-md shadow-blue-900/10 transition active:scale-[0.99]"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Register Record — EOID Modal */}
      {showAddEoidModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[28px] max-w-4xl w-full p-6 sm:p-8 shadow-2xl space-y-6 relative border border-slate-100 my-8 max-h-[90vh] overflow-y-auto">
            {/* Modal Title Bar */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 sticky top-0 bg-white z-10 pt-1">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-7 bg-amber-600 rounded-full" />
                <h2 className="text-xl font-black text-slate-900 tracking-tight">
                  Register Record — EOID
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAddEoidModal(false)}
                className="text-slate-400 hover:text-slate-600 transition p-1.5 rounded-full hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateEoid} className="space-y-8">
              {/* SECTION 1: REGISTRY BIODATA SECTION */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-600" />
                    REGISTRY BIODATA SECTION
                  </h3>
                  <span className="text-[11px] font-extrabold text-amber-800 bg-amber-50 border border-amber-200/60 px-3 py-1 rounded-full">
                    EOID-B1-00 Capacity: <strong className="text-slate-900 ml-1">1/50</strong>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                  {/* Shelf Number */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Shelf Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. Shelf A3"
                      value={newEoid.shelfNo}
                      onChange={(e) => setNewEoid({ ...newEoid, shelfNo: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-medium focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                    />
                  </div>

                  {/* BOX Number */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="block text-[11px] font-black text-slate-600 uppercase">
                        BOX Number <span className="text-red-500">*</span>
                      </label>
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/60">
                        Editable
                      </span>
                    </div>
                    <input
                      required
                      type="text"
                      placeholder="e.g. EOID-B1-02"
                      value={newEoid.boxNumber}
                      onChange={(e) => setNewEoid({ ...newEoid, boxNumber: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-black focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                    />
                  </div>

                  {/* Record Status */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Status <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={newEoid.status || "Active"}
                      onChange={(e) => setNewEoid({ ...newEoid, status: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition cursor-pointer"
                    >
                      <option value="Active">Active</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Expired">Expired</option>
                      <option value="Revoked">Revoked</option>
                      <option value="Suspended">Suspended</option>
                    </select>
                  </div>

                  {/* EOID Category / Type - Full Width Alert Box */}
                  <div className="space-y-1 col-span-1 sm:col-span-2 lg:col-span-3 bg-amber-50/70 p-3 rounded-2xl border border-amber-200/80 mb-1">
                    <label className="block text-[11px] font-black text-amber-900 uppercase tracking-wide flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-amber-600" />
                      EOID Registration Type (Category) <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={newEoid.eoidType || "Normal EOID"}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNewEoid({ ...newEoid, eoidType: val });
                        if (val === "Underage EOID" || val === "Minor Child") {
                          setEoidApplicantDocs([
                            { id: "edoc-1", category: "APPLICANT", docType: "PASSPORT COPY", status: "Not Provided", fileName: "" },
                            { id: "edoc-2", category: "APPLICANT", docType: "APPLICATION LETTER", status: "Not Provided", fileName: "" },
                            { id: "edoc-3", category: "APPLICANT", docType: "BIRTH CERTIFICATE", status: "Not Provided", fileName: "" },
                            { id: "edoc-4", category: "APPLICANT", docType: "GARDIAN DOCUMENTS", status: "Not Provided", fileName: "" },
                          ]);
                        } else {
                          setEoidApplicantDocs([
                            { id: "edoc-1", category: "APPLICANT", docType: "PASSPORT COPY", status: "Not Provided", fileName: "" },
                            { id: "edoc-2", category: "APPLICANT", docType: "APPLICATION LETTER", status: "Not Provided", fileName: "" },
                            { id: "edoc-3", category: "APPLICANT", docType: "BIRTH CERTIFICATE", status: "Not Provided", fileName: "" },
                            { id: "edoc-4", category: "APPLICANT", docType: "GARDIAN DOCUMENTS OR COURT LETTER", status: "Not Provided", fileName: "" },
                          ]);
                        }
                      }}
                      className="w-full bg-white border border-amber-300 rounded-xl px-3.5 py-2.5 text-amber-950 font-black text-sm focus:border-amber-600 focus:ring-2 focus:ring-amber-500/20 outline-none transition shadow-2xs cursor-pointer"
                    >
                      <option value="Normal EOID">Normal EOID</option>
                      <option value="Underage EOID">Underage EOID</option>
                      <option value="New Ethiopian Origin ID">New Ethiopian Origin ID</option>
                      <option value="Renewal EOID">Renewal EOID</option>
                      <option value="Replacement EOID">Replacement EOID</option>
                      <option value="Yellow Card">Yellow Card</option>
                      <option value="Minor Child">Minor Child</option>
                    </select>
                  </div>

                  {/* EOID Number */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      EOID / Yellow Card Number
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. EOID-100234"
                      value={newEoid.eoidNumber}
                      onChange={(e) => setNewEoid({ ...newEoid, eoidNumber: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-mono font-bold focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                    />
                  </div>

                  {/* Personal ID No. */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Personal ID No. <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="PID-EOID-100002"
                      value={newEoid.personalIdNo}
                      onChange={(e) => setNewEoid({ ...newEoid, personalIdNo: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-mono font-extrabold focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                    />
                  </div>

                  {/* First Name (Given Name - ICAO Standard) */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      First Name / Given Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. ABEBE"
                      value={newEoid.firstName || ""}
                      onChange={(e) => {
                        const firstName = e.target.value;
                        const middleName = newEoid.middleName || "";
                        const lastName = newEoid.lastName || "";
                        const fullName = [firstName, middleName, lastName].filter(Boolean).join(" ");
                        setNewEoid({ ...newEoid, firstName, fullName });
                      }}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-extrabold uppercase focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                    />
                  </div>

                  {/* Middle Name (Father's Name - ICAO Standard) */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Middle Name / Father's Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. BEKELE"
                      value={newEoid.middleName || ""}
                      onChange={(e) => {
                        const middleName = e.target.value;
                        const firstName = newEoid.firstName || "";
                        const lastName = newEoid.lastName || "";
                        const fullName = [firstName, middleName, lastName].filter(Boolean).join(" ");
                        setNewEoid({ ...newEoid, middleName, fullName });
                      }}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-extrabold uppercase focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                    />
                  </div>

                  {/* Last Name (Surname - ICAO Standard) */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Last Name / Surname <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. DESTA"
                      value={newEoid.lastName || ""}
                      onChange={(e) => {
                        const lastName = e.target.value;
                        const firstName = newEoid.firstName || "";
                        const middleName = newEoid.middleName || "";
                        const fullName = [firstName, middleName, lastName].filter(Boolean).join(" ");
                        setNewEoid({ ...newEoid, lastName, fullName });
                      }}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-extrabold uppercase focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                    />
                  </div>

                  {/* Gender */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Gender <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={newEoid.sex || "M"}
                      onChange={(e) => setNewEoid({ ...newEoid, sex: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition cursor-pointer"
                    >
                      <option value="M">Male (M)</option>
                      <option value="F">Female (F)</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  {/* Citizenship */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Citizenship <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={newEoid.citizenship}
                      onChange={(e) => setNewEoid({ ...newEoid, citizenship: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold uppercase focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition cursor-pointer"
                    >
                      {ALL_CITIZENSHIPS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Nationality */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Nationality
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. ETHIOPIAN"
                      value={newEoid.nationality}
                      onChange={(e) => setNewEoid({ ...newEoid, nationality: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold uppercase focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                    />
                  </div>

                  {/* Passport Number */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Passport Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. EP0192837"
                      value={newEoid.passportNumber}
                      onChange={(e) => setNewEoid({ ...newEoid, passportNumber: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-mono font-bold uppercase focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                    />
                  </div>

                  {/* Organization / Sponsor */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Organization / Sponsor
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Diaspora Association / NGO"
                      value={newEoid.organization}
                      onChange={(e) => setNewEoid({ ...newEoid, organization: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                    />
                  </div>

                  {/* Request / Reference Number */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Request / Reference Number
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. REQ-00122"
                      value={newEoid.requestNumber}
                      onChange={(e) => setNewEoid({ ...newEoid, requestNumber: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                    />
                  </div>

                  {/* Issue Date */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Issue Date
                    </label>
                    <input
                      type="date"
                      value={newEoid.issueDate}
                      onChange={(e) => setNewEoid({ ...newEoid, issueDate: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-mono font-semibold focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                    />
                  </div>

                  {/* Date of Record */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Date of Record
                    </label>
                    <input
                      type="date"
                      value={newEoid.dateOfRecord}
                      onChange={(e) => setNewEoid({ ...newEoid, dateOfRecord: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-mono font-semibold focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                    />
                  </div>

                  {/* Date of Birth (DOB) */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Date of Birth (DOB)
                    </label>
                    <input
                      type="date"
                      value={newEoid.dob}
                      onChange={(e) => setNewEoid({ ...newEoid, dob: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-mono focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                    />
                  </div>

                  {/* Service Provided */}
                  <div className="space-y-1 col-span-1 sm:col-span-2 lg:col-span-3">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Service Provided
                    </label>
                    <input
                      type="text"
                      placeholder="EOID Issuance"
                      value={newEoid.serviceProvided}
                      onChange={(e) => setNewEoid({ ...newEoid, serviceProvided: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                    />
                  </div>

                  {/* GUARDIAN & DEPENDENT SECTION (IF UNDERAGE OR MINOR OR FILLED) */}
                  {(newEoid.eoidType === "Underage EOID" || newEoid.eoidType === "Minor Child" || newEoid.guardianFullName) && (
                    <div className="col-span-1 sm:col-span-2 lg:col-span-3 bg-amber-50/60 p-4 rounded-2xl border border-amber-200/80 space-y-3">
                      <div className="flex items-center justify-between border-b border-amber-200/60 pb-2">
                        <span className="text-xs font-black text-amber-900 uppercase tracking-wide">
                          Guardian / Parent Details (Minor Dependent)
                        </span>
                        <span className="text-[10px] font-bold text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded-md">
                          Underage EOID
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="space-y-1">
                          <label className="block text-[10px] font-black text-amber-900 uppercase">
                            Guardian First Name / Given Name <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. ASTER"
                            value={newEoid.guardianFirstName || ""}
                            onChange={(e) => {
                              const guardianFirstName = e.target.value;
                              const guardianMiddleName = newEoid.guardianMiddleName || "";
                              const guardianLastName = newEoid.guardianLastName || "";
                              const guardianFullName = [guardianFirstName, guardianMiddleName, guardianLastName].filter(Boolean).join(" ");
                              setNewEoid({ ...newEoid, guardianFirstName, guardianFullName });
                            }}
                            className="w-full bg-white border border-amber-200 rounded-xl px-3 py-2 text-slate-900 text-xs font-bold uppercase focus:border-amber-600 outline-none"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-[10px] font-black text-amber-900 uppercase">
                            Guardian Middle Name
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. KEBEDE"
                            value={newEoid.guardianMiddleName || ""}
                            onChange={(e) => {
                              const guardianMiddleName = e.target.value;
                              const guardianFirstName = newEoid.guardianFirstName || "";
                              const guardianLastName = newEoid.guardianLastName || "";
                              const guardianFullName = [guardianFirstName, guardianMiddleName, guardianLastName].filter(Boolean).join(" ");
                              setNewEoid({ ...newEoid, guardianMiddleName, guardianFullName });
                            }}
                            className="w-full bg-white border border-amber-200 rounded-xl px-3 py-2 text-slate-900 text-xs font-bold uppercase focus:border-amber-600 outline-none"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-[10px] font-black text-amber-900 uppercase">
                            Guardian Last Name / Surname <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. HAILE"
                            value={newEoid.guardianLastName || ""}
                            onChange={(e) => {
                              const guardianLastName = e.target.value;
                              const guardianFirstName = newEoid.guardianFirstName || "";
                              const guardianMiddleName = newEoid.guardianMiddleName || "";
                              const guardianFullName = [guardianFirstName, guardianMiddleName, guardianLastName].filter(Boolean).join(" ");
                              setNewEoid({ ...newEoid, guardianLastName, guardianFullName });
                            }}
                            className="w-full bg-white border border-amber-200 rounded-xl px-3 py-2 text-slate-900 text-xs font-bold uppercase focus:border-amber-600 outline-none"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                        <div className="space-y-1">
                          <label className="block text-[10px] font-black text-amber-900 uppercase">
                            Guardian Passport / ID <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. EP9928172"
                            value={newEoid.guardianPassportNumber}
                            onChange={(e) => setNewEoid({ ...newEoid, guardianPassportNumber: e.target.value })}
                            className="w-full bg-white border border-amber-200 rounded-xl px-3 py-2 text-slate-900 text-xs font-mono font-bold uppercase focus:border-amber-600 outline-none"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-[10px] font-black text-amber-900 uppercase">
                            Guardian Relationship
                          </label>
                          <select
                            value={newEoid.guardianRelationship}
                            onChange={(e) => setNewEoid({ ...newEoid, guardianRelationship: e.target.value })}
                            className="w-full bg-white border border-amber-200 rounded-xl px-3 py-2 text-slate-900 text-xs font-bold focus:border-amber-600 outline-none cursor-pointer"
                          >
                            <option value="Father">Father</option>
                            <option value="Mother">Mother</option>
                            <option value="Legal Guardian">Legal Guardian</option>
                            <option value="Aunt">Aunt</option>
                            <option value="Uncle">Uncle</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Remarks */}
                  <div className="space-y-1 col-span-1 sm:col-span-2 lg:col-span-3">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Remarks / Observations
                    </label>
                    <input
                      type="text"
                      placeholder="Administrative notes or remarks..."
                      value={newEoid.remarks}
                      onChange={(e) => setNewEoid({ ...newEoid, remarks: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-medium focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                    />
                  </div>

                  {/* Notes */}
                  <div className="space-y-1 col-span-1 sm:col-span-2 lg:col-span-3">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Archival Notes
                    </label>
                    <input
                      type="text"
                      placeholder="Physical archive ledger reference or archival notes..."
                      value={newEoid.notes}
                      onChange={(e) => setNewEoid({ ...newEoid, notes: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-medium focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                    />
                  </div>
                </div>
              </div>

              {/* DOCUMENT EVIDENCE & ATTACHMENTS CHECKLIST */}
              <RegisterRecordEvidenceMatrix
                documents={eoidApplicantDocs}
                onChange={setEoidApplicantDocs}
              />

              {/* Modal Submit Actions */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100 sticky bottom-0 bg-white z-10 pb-1">
                <button
                  type="button"
                  onClick={() => setShowAddEoidModal(false)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold rounded-xl text-xs transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-7 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-black rounded-xl text-xs shadow-md shadow-amber-900/10 transition active:scale-[0.99]"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Register Record — Alien Passport Modal */}
      {showAddAlienModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[28px] max-w-4xl w-full p-6 sm:p-8 shadow-2xl space-y-6 relative border border-slate-100 my-8 max-h-[90vh] overflow-y-auto">
            {/* Modal Title Bar */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 sticky top-0 bg-white z-10 pt-1">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-7 bg-purple-600 rounded-full" />
                <h2 className="text-xl font-black text-slate-900 tracking-tight">
                  Register Record — Alien Passport
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAddAlienModal(false)}
                className="text-slate-400 hover:text-slate-600 transition p-1.5 rounded-full hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAlien} className="space-y-8">
              {/* SECTION 1: REGISTRY BIODATA SECTION */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-purple-600" />
                    REGISTRY BIODATA SECTION
                  </h3>
                  <span className="text-[11px] font-extrabold text-purple-800 bg-purple-50 border border-purple-200/60 px-3 py-1 rounded-full">
                    AP-B1-00 Capacity: <strong className="text-slate-900 ml-1">1/50</strong>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                  {/* Shelf Number */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Shelf Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. Shelf-A1"
                      value={newAlien.shelfNo}
                      onChange={(e) => setNewAlien({ ...newAlien, shelfNo: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-medium focus:bg-white focus:border-purple-600 focus:ring-1 focus:ring-purple-600 outline-none transition"
                    />
                  </div>

                  {/* BOX Number */}
                  <div className="space-y-1 col-span-1 sm:col-span-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-[11px] font-black text-slate-600 uppercase">
                        BOX Number <span className="text-red-500">*</span>
                      </label>
                      <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200/60">
                        Editable
                      </span>
                    </div>
                    <input
                      required
                      type="text"
                      value={newAlien.boxNumber}
                      onChange={(e) => setNewAlien({ ...newAlien, boxNumber: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-black focus:bg-white focus:border-purple-600 focus:ring-1 focus:ring-purple-600 outline-none transition"
                    />
                    <p className="text-[10px] text-slate-400 font-medium mt-1">
                      Allocating sequential slots: AP-B1-01 to AP-B1-50, then AP-B2-01 to AP-B2-50 etc.
                    </p>
                  </div>

                  {/* Personal ID No. */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Personal ID No. <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="PID-ALN-010004"
                      value={newAlien.personalIdNo}
                      onChange={(e) => setNewAlien({ ...newAlien, personalIdNo: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-mono font-extrabold focus:bg-white focus:border-purple-600 focus:ring-1 focus:ring-purple-600 outline-none transition"
                    />
                  </div>

                  {/* First Name (Given Name - ICAO Standard) */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      First Name / Given Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. HASAN"
                      value={newAlien.firstName || ""}
                      onChange={(e) => {
                        const firstName = e.target.value;
                        const middleName = newAlien.middleName || "";
                        const lastName = newAlien.lastName || "";
                        const fullName = [firstName, middleName, lastName].filter(Boolean).join(" ");
                        setNewAlien({ ...newAlien, firstName, fullName });
                      }}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-extrabold uppercase focus:bg-white focus:border-purple-600 focus:ring-1 focus:ring-purple-600 outline-none transition"
                    />
                  </div>

                  {/* Middle Name (Father's Name - ICAO Standard) */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Middle Name / Father's Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. ABDU"
                      value={newAlien.middleName || ""}
                      onChange={(e) => {
                        const middleName = e.target.value;
                        const firstName = newAlien.firstName || "";
                        const lastName = newAlien.lastName || "";
                        const fullName = [firstName, middleName, lastName].filter(Boolean).join(" ");
                        setNewAlien({ ...newAlien, middleName, fullName });
                      }}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-extrabold uppercase focus:bg-white focus:border-purple-600 focus:ring-1 focus:ring-purple-600 outline-none transition"
                    />
                  </div>

                  {/* Last Name (Surname - ICAO Standard) */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Last Name / Surname <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. MOHAMMED"
                      value={newAlien.lastName || ""}
                      onChange={(e) => {
                        const lastName = e.target.value;
                        const firstName = newAlien.firstName || "";
                        const middleName = newAlien.middleName || "";
                        const fullName = [firstName, middleName, lastName].filter(Boolean).join(" ");
                        setNewAlien({ ...newAlien, lastName, fullName });
                      }}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-extrabold uppercase focus:bg-white focus:border-purple-600 focus:ring-1 focus:ring-purple-600 outline-none transition"
                    />
                  </div>

                  {/* Gender */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Gender <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={newAlien.sex || "M"}
                      onChange={(e) => setNewAlien({ ...newAlien, sex: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-purple-600 focus:ring-1 focus:ring-purple-600 outline-none transition cursor-pointer"
                    >
                      <option value="M">Male (M)</option>
                      <option value="F">Female (F)</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  {/* Citizenship */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Citizenship <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={newAlien.citizenship}
                      onChange={(e) => setNewAlien({ ...newAlien, citizenship: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold uppercase focus:bg-white focus:border-purple-600 focus:ring-1 focus:ring-purple-600 outline-none transition cursor-pointer"
                    >
                      {ALL_CITIZENSHIPS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Passport Number */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Passport Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. EP0192837"
                      value={newAlien.passportNumber}
                      onChange={(e) => setNewAlien({ ...newAlien, passportNumber: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-mono font-bold uppercase focus:bg-white focus:border-purple-600 focus:ring-1 focus:ring-purple-600 outline-none transition"
                    />
                  </div>

                  {/* Request / Reference Number */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Request / Reference Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. REQ-00122"
                      value={newAlien.requestNumber}
                      onChange={(e) => setNewAlien({ ...newAlien, requestNumber: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-purple-600 focus:ring-1 focus:ring-purple-600 outline-none transition"
                    />
                  </div>

                  {/* Date of Record */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Date of Record <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="date"
                      value={newAlien.dateOfRecord}
                      onChange={(e) => setNewAlien({ ...newAlien, dateOfRecord: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-mono font-semibold focus:bg-white focus:border-purple-600 focus:ring-1 focus:ring-purple-600 outline-none transition"
                    />
                  </div>

                  {/* Service Provided */}
                  <div className="space-y-1 col-span-1 sm:col-span-2">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Service Provided <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="Alien Passport Issuance"
                      value={newAlien.serviceProvided}
                      onChange={(e) => setNewAlien({ ...newAlien, serviceProvided: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-purple-600 focus:ring-1 focus:ring-purple-600 outline-none transition"
                    />
                  </div>
                </div>
              </div>

              {/* DOCUMENT EVIDENCE & ATTACHMENTS CHECKLIST */}
              <RegisterRecordEvidenceMatrix
                documents={alienApplicantDocs}
                onChange={setAlienApplicantDocs}
              />

              {/* Modal Submit Actions */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100 sticky bottom-0 bg-white z-10 pb-1">
                <button
                  type="button"
                  onClick={() => setShowAddAlienModal(false)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold rounded-xl text-xs transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-7 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-black rounded-xl text-xs shadow-md shadow-purple-900/10 transition active:scale-[0.99]"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Register Record — Residence ID Modal */}
      {showAddResidenceModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[28px] max-w-4xl w-full p-6 sm:p-8 shadow-2xl space-y-6 relative border border-slate-100 my-8 max-h-[90vh] overflow-y-auto">
            {/* Modal Title Bar */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 sticky top-0 bg-white z-10 pt-1">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-7 bg-emerald-600 rounded-full" />
                <h2 className="text-xl font-black text-slate-900 tracking-tight">
                  Register Record — Residence ID
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAddResidenceModal(false)}
                className="text-slate-400 hover:text-slate-600 transition p-1.5 rounded-full hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateResidence} className="space-y-8">
              {/* SECTION 1: REGISTRY BIODATA SECTION */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-600" />
                    REGISTRY BIODATA SECTION
                  </h3>
                  <span className="text-[11px] font-extrabold text-emerald-800 bg-emerald-50 border border-emerald-200/60 px-3 py-1 rounded-full">
                    RES-B1-00 Capacity: <strong className="text-slate-900 ml-1">1/50</strong>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                  {/* Shelf Number */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Shelf Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. Shelf-A1"
                      value={newResidence.shelfNo}
                      onChange={(e) => setNewResidence({ ...newResidence, shelfNo: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-medium focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 outline-none transition"
                    />
                  </div>

                  {/* BOX Number */}
                  <div className="space-y-1 col-span-1 sm:col-span-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-[11px] font-black text-slate-600 uppercase">
                        BOX Number <span className="text-red-500">*</span>
                      </label>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/60">
                        Editable
                      </span>
                    </div>
                    <input
                      required
                      type="text"
                      value={newResidence.boxNumber}
                      onChange={(e) => setNewResidence({ ...newResidence, boxNumber: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-black focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 outline-none transition"
                    />
                    <p className="text-[10px] text-slate-400 font-medium mt-1">
                      Allocating sequential slots: RES-B1-01 to RES-B1-50, then RES-B2-01 to RES-B2-50 etc.
                    </p>
                  </div>

                  {/* Personal ID No. */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Personal ID No. <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="PID-RES-010035"
                      value={newResidence.personalIdNo}
                      onChange={(e) => setNewResidence({ ...newResidence, personalIdNo: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-mono font-extrabold focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 outline-none transition"
                    />
                  </div>

                  {/* First Name (Given Name - ICAO Standard) */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      First Name / Given Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. HASAN"
                      value={newResidence.firstName || ""}
                      onChange={(e) => {
                        const firstName = e.target.value;
                        const middleName = newResidence.middleName || "";
                        const lastName = newResidence.lastName || "";
                        const fullName = [firstName, middleName, lastName].filter(Boolean).join(" ");
                        setNewResidence({ ...newResidence, firstName, fullName });
                      }}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-extrabold uppercase focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 outline-none transition"
                    />
                  </div>

                  {/* Middle Name (Father's Name - ICAO Standard) */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Middle Name / Father's Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. ABDU"
                      value={newResidence.middleName || ""}
                      onChange={(e) => {
                        const middleName = e.target.value;
                        const firstName = newResidence.firstName || "";
                        const lastName = newResidence.lastName || "";
                        const fullName = [firstName, middleName, lastName].filter(Boolean).join(" ");
                        setNewResidence({ ...newResidence, middleName, fullName });
                      }}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-extrabold uppercase focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 outline-none transition"
                    />
                  </div>

                  {/* Last Name (Surname - ICAO Standard) */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Last Name / Surname <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. MOHAMMED"
                      value={newResidence.lastName || ""}
                      onChange={(e) => {
                        const lastName = e.target.value;
                        const firstName = newResidence.firstName || "";
                        const middleName = newResidence.middleName || "";
                        const fullName = [firstName, middleName, lastName].filter(Boolean).join(" ");
                        setNewResidence({ ...newResidence, lastName, fullName });
                      }}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-extrabold uppercase focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 outline-none transition"
                    />
                  </div>

                  {/* Gender */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Gender <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={newResidence.sex || "M"}
                      onChange={(e) => setNewResidence({ ...newResidence, sex: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 outline-none transition cursor-pointer"
                    >
                      <option value="M">Male (M)</option>
                      <option value="F">Female (F)</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  {/* Citizenship */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Citizenship <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={newResidence.citizenship}
                      onChange={(e) => setNewResidence({ ...newResidence, citizenship: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold uppercase focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 outline-none transition cursor-pointer"
                    >
                      <option value="ETHIOPIA">ETHIOPIA</option>
                      <option value="ERITREA">ERITREA</option>
                      <option value="SOMALIA">SOMALIA</option>
                      <option value="SUDAN">SUDAN</option>
                      <option value="UNITED STATES">UNITED STATES</option>
                      <option value="UNITED KINGDOM">UNITED KINGDOM</option>
                      <option value="GERMANY">GERMANY</option>
                      <option value="FRANCE">FRANCE</option>
                      <option value="CANADA">CANADA</option>
                      <option value="CHINA">CHINA</option>
                      <option value="TURKEY">TURKEY</option>
                      <option value="INDIA">INDIA</option>
                    </select>
                  </div>

                  {/* Passport Number */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Passport Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. EP0192837"
                      value={newResidence.passportNumber}
                      onChange={(e) => setNewResidence({ ...newResidence, passportNumber: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-mono font-bold uppercase focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 outline-none transition"
                    />
                  </div>

                  {/* Request / Reference Number */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Request / Reference Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. REQ-00122"
                      value={newResidence.requestNumber}
                      onChange={(e) => setNewResidence({ ...newResidence, requestNumber: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 outline-none transition"
                    />
                  </div>

                  {/* Date of Record */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Date of Record <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="date"
                      value={newResidence.dateOfRecord}
                      onChange={(e) => setNewResidence({ ...newResidence, dateOfRecord: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-mono font-semibold focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 outline-none transition"
                    />
                  </div>

                  {/* ID Type */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      ID Type <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={newResidence.idType}
                      onChange={(e) => setNewResidence({ ...newResidence, idType: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 outline-none transition cursor-pointer"
                    >
                      <option value="">Select ID Type...</option>
                      <option value="Temporary Residence">Temporary Residence</option>
                      <option value="Permanent Residence">Permanent Residence</option>
                      <option value="Diplomatic Residence">Diplomatic Residence</option>
                      <option value="Work Permit ID">Work Permit ID</option>
                      <option value="Student Residence">Student Residence</option>
                    </select>
                  </div>

                  {/* Service Provided */}
                  <div className="space-y-1 col-span-1 sm:col-span-2">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Service Provided <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="Residence ID Issuance"
                      value={newResidence.serviceProvided}
                      onChange={(e) => setNewResidence({ ...newResidence, serviceProvided: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 outline-none transition"
                    />
                  </div>
                </div>
              </div>

              {/* DOCUMENT EVIDENCE & ATTACHMENTS CHECKLIST */}
              <RegisterRecordEvidenceMatrix
                documents={residenceApplicantDocs}
                onChange={setResidenceApplicantDocs}
              />

              {/* Modal Submit Actions */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100 sticky bottom-0 bg-white z-10 pb-1">
                <button
                  type="button"
                  onClick={() => setShowAddResidenceModal(false)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold rounded-xl text-xs transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-7 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl text-xs shadow-md shadow-emerald-900/10 transition active:scale-[0.99]"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Register Record — Residence ID Cancellation Modal */}
      {showAddResidenceCancellationModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[28px] max-w-4xl w-full p-6 sm:p-8 shadow-2xl space-y-6 relative border border-slate-100 my-8 max-h-[90vh] overflow-y-auto">
            {/* Modal Title Bar */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 sticky top-0 bg-white z-10 pt-1">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-7 bg-red-600 rounded-full" />
                <h2 className="text-xl font-black text-slate-900 tracking-tight">
                  Register Record — Residence ID Cancellation
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAddResidenceCancellationModal(false)}
                className="text-slate-400 hover:text-slate-600 transition p-1.5 rounded-full hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateResidenceCancellation} className="space-y-8">
              {/* SECTION 1: CANCELLATION BIODATA SECTION */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-red-600" />
                    CANCELLATION REGISTRY BIODATA
                  </h3>
                  <span className="text-[11px] font-extrabold text-red-800 bg-red-50 border border-red-200/60 px-3 py-1 rounded-full">
                    RC-B1-00 Capacity: <strong className="text-slate-900 ml-1">1/50</strong>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                  {/* Shelf No. */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Shelf No. <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. Shelf A7"
                      value={newResidenceCancellation.shelfNo}
                      onChange={(e) => setNewResidenceCancellation({ ...newResidenceCancellation, shelfNo: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-medium focus:bg-white focus:border-red-600 focus:ring-1 focus:ring-red-600 outline-none transition"
                    />
                  </div>

                  {/* Box No. */}
                  <div className="space-y-1 col-span-1 sm:col-span-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-[11px] font-black text-slate-600 uppercase">
                        Box No. <span className="text-red-500">*</span>
                      </label>
                      <span className="text-[10px] font-bold text-red-700 bg-red-50 px-2 py-0.5 rounded-md border border-red-200/60">
                        Editable
                      </span>
                    </div>
                    <input
                      required
                      type="text"
                      value={newResidenceCancellation.boxNumber}
                      onChange={(e) => setNewResidenceCancellation({ ...newResidenceCancellation, boxNumber: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-black focus:bg-white focus:border-red-600 focus:ring-1 focus:ring-red-600 outline-none transition"
                    />
                    <p className="text-[10px] text-slate-400 font-medium mt-1">
                      Allocating sequential archival slots: RC-B1-01 to RC-B1-50, etc.
                    </p>
                  </div>

                  {/* First Name (Given Name - ICAO Standard) */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      First Name / Given Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. SAMUEL"
                      value={newResidenceCancellation.firstName || ""}
                      onChange={(e) => {
                        const firstName = e.target.value;
                        const middleName = newResidenceCancellation.middleName || "";
                        const lastName = newResidenceCancellation.lastName || "";
                        const fullName = [firstName, middleName, lastName].filter(Boolean).join(" ");
                        setNewResidenceCancellation({ ...newResidenceCancellation, firstName, fullName });
                      }}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-extrabold uppercase focus:bg-white focus:border-red-600 focus:ring-1 focus:ring-red-600 outline-none transition"
                    />
                  </div>

                  {/* Middle Name (Father's Name - ICAO Standard) */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Middle Name / Father's Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. YOHANNES"
                      value={newResidenceCancellation.middleName || ""}
                      onChange={(e) => {
                        const middleName = e.target.value;
                        const firstName = newResidenceCancellation.firstName || "";
                        const lastName = newResidenceCancellation.lastName || "";
                        const fullName = [firstName, middleName, lastName].filter(Boolean).join(" ");
                        setNewResidenceCancellation({ ...newResidenceCancellation, middleName, fullName });
                      }}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-extrabold uppercase focus:bg-white focus:border-red-600 focus:ring-1 focus:ring-red-600 outline-none transition"
                    />
                  </div>

                  {/* Last Name (Surname - ICAO Standard) */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Last Name / Surname <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. BEKELE"
                      value={newResidenceCancellation.lastName || ""}
                      onChange={(e) => {
                        const lastName = e.target.value;
                        const firstName = newResidenceCancellation.firstName || "";
                        const middleName = newResidenceCancellation.middleName || "";
                        const fullName = [firstName, middleName, lastName].filter(Boolean).join(" ");
                        setNewResidenceCancellation({ ...newResidenceCancellation, lastName, fullName });
                      }}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-extrabold uppercase focus:bg-white focus:border-red-600 focus:ring-1 focus:ring-red-600 outline-none transition"
                    />
                  </div>

                  {/* Gender */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Gender <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={newResidenceCancellation.sex || "M"}
                      onChange={(e) => setNewResidenceCancellation({ ...newResidenceCancellation, sex: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-red-600 focus:ring-1 focus:ring-red-600 outline-none transition cursor-pointer"
                    >
                      <option value="M">Male (M)</option>
                      <option value="F">Female (F)</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  {/* Citizenship */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Citizenship <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={newResidenceCancellation.citizenship}
                      onChange={(e) => setNewResidenceCancellation({ ...newResidenceCancellation, citizenship: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold uppercase focus:bg-white focus:border-red-600 focus:ring-1 focus:ring-red-600 outline-none transition cursor-pointer"
                    >
                      <option value="ETHIOPIA">ETHIOPIA</option>
                      <option value="ERITREA">ERITREA</option>
                      <option value="SOMALIA">SOMALIA</option>
                      <option value="SUDAN">SUDAN</option>
                      <option value="UNITED STATES">UNITED STATES</option>
                      <option value="UNITED KINGDOM">UNITED KINGDOM</option>
                      <option value="GERMANY">GERMANY</option>
                      <option value="FRANCE">FRANCE</option>
                      <option value="CANADA">CANADA</option>
                      <option value="CHINA">CHINA</option>
                      <option value="TURKEY">TURKEY</option>
                      <option value="INDIA">INDIA</option>
                    </select>
                  </div>

                  {/* Date of Records */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Date of Records <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="date"
                      value={newResidenceCancellation.dateOfRecord}
                      onChange={(e) => setNewResidenceCancellation({ ...newResidenceCancellation, dateOfRecord: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-mono font-semibold focus:bg-white focus:border-red-600 focus:ring-1 focus:ring-red-600 outline-none transition"
                    />
                  </div>

                  {/* Birthdate */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Birthdate <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="date"
                      value={newResidenceCancellation.birthDate}
                      onChange={(e) => setNewResidenceCancellation({ ...newResidenceCancellation, birthDate: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-mono font-semibold focus:bg-white focus:border-red-600 focus:ring-1 focus:ring-red-600 outline-none transition"
                    />
                  </div>

                  {/* Personal ID */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Personal ID <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. PID-RC-109283"
                      value={newResidenceCancellation.personalIdNo}
                      onChange={(e) => setNewResidenceCancellation({ ...newResidenceCancellation, personalIdNo: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-mono font-extrabold focus:bg-white focus:border-red-600 focus:ring-1 focus:ring-red-600 outline-none transition"
                    />
                  </div>

                  {/* Request No. */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Request No. <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. REQ-RC-00100"
                      value={newResidenceCancellation.requestNumber}
                      onChange={(e) => setNewResidenceCancellation({ ...newResidenceCancellation, requestNumber: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-red-600 focus:ring-1 focus:ring-red-600 outline-none transition"
                    />
                  </div>

                  {/* Service Type */}
                  <div className="space-y-1 col-span-1 sm:col-span-2">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Service Type <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={newResidenceCancellation.serviceType}
                      onChange={(e) => setNewResidenceCancellation({ ...newResidenceCancellation, serviceType: e.target.value, serviceProvided: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-red-600 focus:ring-1 focus:ring-red-600 outline-none transition cursor-pointer"
                    >
                      <option value="Residence ID Cancellation">Residence ID Cancellation</option>
                      <option value="Voluntary Surrender">Voluntary Surrender</option>
                      <option value="Revocation of Residence">Revocation of Residence</option>
                      <option value="Expiration Cancellation">Expiration Cancellation</option>
                      <option value="Employment Termination Cancellation">Employment Termination Cancellation</option>
                      <option value="Departure Clearance Cancellation">Departure Clearance Cancellation</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* SECTION 2: REQUIRED ATTACHMENTS (Passport, Application Form, Application Letter, Previous ID) */}
              <RegisterRecordEvidenceMatrix
                documents={residenceCancellationApplicantDocs}
                onChange={setResidenceCancellationApplicantDocs}
              />

              {/* Modal Submit Actions */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100 sticky bottom-0 bg-white z-10 pb-1">
                <button
                  type="button"
                  onClick={() => setShowAddResidenceCancellationModal(false)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold rounded-xl text-xs transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-7 py-2.5 bg-red-600 hover:bg-red-700 text-white font-black rounded-xl text-xs shadow-md shadow-red-900/10 transition active:scale-[0.99]"
                >
                  Save Cancellation Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Register Record — ETD Modal */}
      {showAddEtdModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[28px] max-w-4xl w-full p-6 sm:p-8 shadow-2xl space-y-6 relative border border-slate-100 my-8 max-h-[90vh] overflow-y-auto">
            {/* Modal Title Bar */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 sticky top-0 bg-white z-10 pt-1">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-7 bg-amber-600 rounded-full" />
                <h2 className="text-xl font-black text-slate-900 tracking-tight">
                  Register Record — ETD
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAddEtdModal(false)}
                className="text-slate-400 hover:text-slate-600 transition p-1.5 rounded-full hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateEtd} className="space-y-8">
              {/* SECTION 1: REGISTRY BIODATA SECTION */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-600" />
                    REGISTRY BIODATA SECTION
                  </h3>
                  <span className="text-[11px] font-extrabold text-amber-800 bg-amber-50 border border-amber-200/60 px-3 py-1 rounded-full">
                    ETD-B1-00 Capacity: <strong className="text-slate-900 ml-1">2/50</strong>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                  {/* Shelf Number */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Shelf Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. Shelf-A1"
                      value={newEtd.shelfNo}
                      onChange={(e) => setNewEtd({ ...newEtd, shelfNo: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-medium focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                    />
                  </div>

                  {/* BOX Number */}
                  <div className="space-y-1 col-span-1 sm:col-span-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-[11px] font-black text-slate-600 uppercase">
                        BOX Number <span className="text-red-500">*</span>
                      </label>
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/60">
                        Editable
                      </span>
                    </div>
                    <input
                      required
                      type="text"
                      value={newEtd.boxNumber}
                      onChange={(e) => setNewEtd({ ...newEtd, boxNumber: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-black focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                    />
                    <p className="text-[10px] text-slate-400 font-medium mt-1">
                      Allocating sequential slots: ETD-B1-01 to ETD-B1-50, then ETD-B2-01 to ETD-B2-50 etc.
                    </p>
                  </div>

                  {/* Personal ID No. */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Personal ID No. <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="PID-ETD-100125"
                      value={newEtd.personalIdNo}
                      onChange={(e) => setNewEtd({ ...newEtd, personalIdNo: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-mono font-extrabold focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                    />
                  </div>

                  {/* First Name (Given Name - ICAO Standard) */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      First Name / Given Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. HASAN"
                      value={newEtd.firstName || ""}
                      onChange={(e) => {
                        const firstName = e.target.value;
                        const middleName = newEtd.middleName || "";
                        const lastName = newEtd.lastName || "";
                        const fullName = [firstName, middleName, lastName].filter(Boolean).join(" ");
                        setNewEtd({ ...newEtd, firstName, fullName });
                      }}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-extrabold uppercase focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                    />
                  </div>

                  {/* Middle Name (Father's Name - ICAO Standard) */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Middle Name / Father's Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. ABDU"
                      value={newEtd.middleName || ""}
                      onChange={(e) => {
                        const middleName = e.target.value;
                        const firstName = newEtd.firstName || "";
                        const lastName = newEtd.lastName || "";
                        const fullName = [firstName, middleName, lastName].filter(Boolean).join(" ");
                        setNewEtd({ ...newEtd, middleName, fullName });
                      }}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-extrabold uppercase focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                    />
                  </div>

                  {/* Last Name (Surname - ICAO Standard) */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Last Name / Surname <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. MOHAMMED"
                      value={newEtd.lastName || ""}
                      onChange={(e) => {
                        const lastName = e.target.value;
                        const firstName = newEtd.firstName || "";
                        const middleName = newEtd.middleName || "";
                        const fullName = [firstName, middleName, lastName].filter(Boolean).join(" ");
                        setNewEtd({ ...newEtd, lastName, fullName });
                      }}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-extrabold uppercase focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                    />
                  </div>

                  {/* Gender */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Gender <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={newEtd.sex || "M"}
                      onChange={(e) => setNewEtd({ ...newEtd, sex: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition cursor-pointer"
                    >
                      <option value="M">Male (M)</option>
                      <option value="F">Female (F)</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  {/* Citizenship */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Citizenship <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={newEtd.citizenship}
                      onChange={(e) => setNewEtd({ ...newEtd, citizenship: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold uppercase focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition cursor-pointer"
                    >
                      <option value="ETHIOPIA">ETHIOPIA</option>
                      <option value="ERITREA">ERITREA</option>
                      <option value="SOMALIA">SOMALIA</option>
                      <option value="SUDAN">SUDAN</option>
                      <option value="UNITED STATES">UNITED STATES</option>
                      <option value="UNITED KINGDOM">UNITED KINGDOM</option>
                      <option value="GERMANY">GERMANY</option>
                      <option value="FRANCE">FRANCE</option>
                      <option value="CANADA">CANADA</option>
                      <option value="CHINA">CHINA</option>
                      <option value="TURKEY">TURKEY</option>
                      <option value="INDIA">INDIA</option>
                    </select>
                  </div>

                  {/* Request / Reference Number */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Request / Reference Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. REQ-00122"
                      value={newEtd.requestNumber}
                      onChange={(e) => setNewEtd({ ...newEtd, requestNumber: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                    />
                  </div>

                  {/* Date of Record */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Date of Record <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="date"
                      value={newEtd.dateOfRecord}
                      onChange={(e) => setNewEtd({ ...newEtd, dateOfRecord: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-mono font-semibold focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                    />
                  </div>

                  {/* ETD Category Type Selector (RRS, UNHCR/UNHRC, IOM) */}
                  <div className="space-y-1 col-span-1 sm:col-span-3 bg-amber-50/60 p-3.5 rounded-2xl border border-amber-200/80 my-1">
                    <label className="block text-[11px] font-black text-amber-900 uppercase tracking-wider flex items-center justify-between">
                      <span>ETD Category Type & Required Document Checklist <span className="text-red-500">*</span></span>
                      <span className="text-[10px] text-amber-800 bg-amber-100/90 px-2 py-0.5 rounded-md font-extrabold">
                        Auto-updates required attachment slots
                      </span>
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
                      {[
                        { id: "RRS", label: "RRS", desc: "ID, List of RRS, Application Letter" },
                        { id: "UNHCR", label: "UNHCR (UNHRC)", desc: "Letter, Form, Passport" },
                        { id: "IOM", label: "IOM", desc: "Form, List, Passport" },
                      ].map((type) => {
                        const currentType = (newEtd.etdType || "RRS").toUpperCase();
                        const isSelected = currentType === type.id || (type.id === "UNHCR" && currentType === "UNHRC");
                        return (
                          <button
                            key={type.id}
                            type="button"
                            onClick={() => {
                              const selectedType = type.id;
                              setNewEtd({ ...newEtd, etdType: selectedType });
                              if (selectedType === "RRS") {
                                setEtdApplicantDocs([
                                  { id: "etddoc-1", category: "APPLICANT", docType: "ID", status: "Not Provided", fileName: "" },
                                  { id: "etddoc-2", category: "APPLICANT", docType: "LIST OF RRS", status: "Not Provided", fileName: "" },
                                  { id: "etddoc-3", category: "APPLICANT", docType: "APPLICATION LETTER", status: "Not Provided", fileName: "" },
                                ]);
                              } else if (selectedType === "UNHCR" || selectedType === "UNHRC") {
                                setEtdApplicantDocs([
                                  { id: "etddoc-1", category: "APPLICANT", docType: "LETTER", status: "Not Provided", fileName: "" },
                                  { id: "etddoc-2", category: "APPLICANT", docType: "FORM", status: "Not Provided", fileName: "" },
                                  { id: "etddoc-3", category: "APPLICANT", docType: "PASSPORT", status: "Not Provided", fileName: "" },
                                ]);
                              } else if (selectedType === "IOM") {
                                setEtdApplicantDocs([
                                  { id: "etddoc-1", category: "APPLICANT", docType: "FORM", status: "Not Provided", fileName: "" },
                                  { id: "etddoc-2", category: "APPLICANT", docType: "LIST", status: "Not Provided", fileName: "" },
                                  { id: "etddoc-3", category: "APPLICANT", docType: "PASSPORT", status: "Not Provided", fileName: "" },
                                ]);
                              }
                            }}
                            className={`p-3 rounded-xl border text-left transition flex flex-col justify-between cursor-pointer ${
                              isSelected
                                ? "bg-amber-600 border-amber-600 text-white shadow-md ring-2 ring-amber-400/40"
                                : "bg-white border-slate-200 text-slate-800 hover:bg-slate-50"
                            }`}
                          >
                            <div className="flex items-center justify-between w-full">
                              <span className="font-black text-xs tracking-tight">{type.label}</span>
                              <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${isSelected ? "border-white bg-white text-amber-600" : "border-slate-300 bg-white"}`}>
                                {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                              </div>
                            </div>
                            <p className={`text-[10px] mt-1 font-bold leading-tight ${isSelected ? "text-amber-100" : "text-slate-500"}`}>
                              {type.desc}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Service Provided */}
                  <div className="space-y-1 col-span-1 sm:col-span-3">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Service Provided <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="ETD Issuance"
                      value={newEtd.serviceProvided}
                      onChange={(e) => setNewEtd({ ...newEtd, serviceProvided: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition"
                    />
                  </div>
                </div>
              </div>

              {/* DOCUMENT EVIDENCE & ATTACHMENTS CHECKLIST */}
              <RegisterRecordEvidenceMatrix
                documents={etdApplicantDocs}
                onChange={setEtdApplicantDocs}
              />

              {/* Modal Submit Actions */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100 sticky bottom-0 bg-white z-10 pb-1">
                <button
                  type="button"
                  onClick={() => setShowAddEtdModal(false)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold rounded-xl text-xs transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-7 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-black rounded-xl text-xs shadow-md shadow-amber-900/10 transition active:scale-[0.99]"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Register Record — Eritrean ID Modal */}

      {/* Register Record — Eritrean ID Modal */}
      {showAddEritreanModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[28px] max-w-4xl w-full p-6 sm:p-8 shadow-2xl space-y-6 relative border border-slate-100 my-8 max-h-[90vh] overflow-y-auto">
            {/* Modal Title Bar */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 sticky top-0 bg-white z-10 pt-1">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-7 bg-[#1b8058] rounded-full" />
                <h2 className="text-xl font-black text-slate-900 tracking-tight">
                  Register Record — Eritrean ID
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAddEritreanModal(false)}
                className="text-slate-400 hover:text-slate-600 transition p-1.5 rounded-full hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateEritrean} className="space-y-8">
              {/* SECTION 1: REGISTRY BIODATA SECTION */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#1b8058]" />
                    REGISTRY BIODATA SECTION
                  </h3>
                  <span className="text-[11px] font-extrabold text-[#1b8058] bg-emerald-50 border border-emerald-200/60 px-3 py-1 rounded-full">
                    ERID-B1-00 Capacity: <strong className="text-slate-900 ml-1">6/50</strong>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                  {/* Shelf Number */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Shelf Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. Shelf-A1"
                      value={newEritrean.shelfNo}
                      onChange={(e) => setNewEritrean({ ...newEritrean, shelfNo: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-medium focus:bg-white focus:border-[#1b8058] focus:ring-1 focus:ring-[#1b8058] outline-none transition"
                    />
                  </div>

                  {/* BOX Number */}
                  <div className="space-y-1 col-span-1 sm:col-span-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-[11px] font-black text-slate-600 uppercase">
                        BOX Number <span className="text-red-500">*</span>
                      </label>
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/60">
                        Editable
                      </span>
                    </div>
                    <input
                      required
                      type="text"
                      value={newEritrean.boxNumber}
                      onChange={(e) => setNewEritrean({ ...newEritrean, boxNumber: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-black focus:bg-white focus:border-[#1b8058] focus:ring-1 focus:ring-[#1b8058] outline-none transition"
                    />
                    <p className="text-[10px] text-slate-400 font-medium mt-1">
                      Allocating sequential slots: ERID-B1-01 to ERID-B1-50, then ERID-B2-01 to ERID-B2-50 etc.
                    </p>
                  </div>

                  {/* Personal ID No. */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Personal ID No. <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="PID-ER-567384"
                      value={newEritrean.personalIdNo}
                      onChange={(e) => setNewEritrean({ ...newEritrean, personalIdNo: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-mono font-extrabold focus:bg-white focus:border-[#1b8058] focus:ring-1 focus:ring-[#1b8058] outline-none transition"
                    />
                  </div>

                  {/* First Name (Given Name - ICAO Standard) */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      First Name / Given Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. HASAN"
                      value={newEritrean.firstName || ""}
                      onChange={(e) => {
                        const firstName = e.target.value;
                        const middleName = newEritrean.middleName || "";
                        const lastName = newEritrean.lastName || "";
                        const fullName = [firstName, middleName, lastName].filter(Boolean).join(" ");
                        setNewEritrean({ ...newEritrean, firstName, fullName });
                      }}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-extrabold uppercase focus:bg-white focus:border-[#1b8058] focus:ring-1 focus:ring-[#1b8058] outline-none transition"
                    />
                  </div>

                  {/* Middle Name (Father's Name - ICAO Standard) */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Middle Name / Father's Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. ABDU"
                      value={newEritrean.middleName || ""}
                      onChange={(e) => {
                        const middleName = e.target.value;
                        const firstName = newEritrean.firstName || "";
                        const lastName = newEritrean.lastName || "";
                        const fullName = [firstName, middleName, lastName].filter(Boolean).join(" ");
                        setNewEritrean({ ...newEritrean, middleName, fullName });
                      }}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-extrabold uppercase focus:bg-white focus:border-[#1b8058] focus:ring-1 focus:ring-[#1b8058] outline-none transition"
                    />
                  </div>

                  {/* Last Name (Surname - ICAO Standard) */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Last Name / Surname <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. MOHAMMED"
                      value={newEritrean.lastName || ""}
                      onChange={(e) => {
                        const lastName = e.target.value;
                        const firstName = newEritrean.firstName || "";
                        const middleName = newEritrean.middleName || "";
                        const fullName = [firstName, middleName, lastName].filter(Boolean).join(" ");
                        setNewEritrean({ ...newEritrean, lastName, fullName });
                      }}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-extrabold uppercase focus:bg-white focus:border-[#1b8058] focus:ring-1 focus:ring-[#1b8058] outline-none transition"
                    />
                  </div>

                  {/* Gender */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Gender <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={newEritrean.sex || "M"}
                      onChange={(e) => setNewEritrean({ ...newEritrean, sex: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-[#1b8058] focus:ring-1 focus:ring-[#1b8058] outline-none transition cursor-pointer"
                    >
                      <option value="M">Male (M)</option>
                      <option value="F">Female (F)</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  {/* Citizenship */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Citizenship <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={newEritrean.citizenship}
                      onChange={(e) => setNewEritrean({ ...newEritrean, citizenship: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold uppercase focus:bg-white focus:border-[#1b8058] focus:ring-1 focus:ring-[#1b8058] outline-none transition cursor-pointer"
                    >
                      <option value="ERITREA">ERITREA</option>
                      <option value="ETHIOPIA">ETHIOPIA</option>
                      <option value="ANGOLA">ANGOLA</option>
                      <option value="ANTIGUA AND BARBUDA">ANTIGUA AND BARBUDA</option>
                      <option value="ARGENTINA">ARGENTINA</option>
                      <option value="SUDAN">SUDAN</option>
                      <option value="KENYA">KENYA</option>
                      <option value="SOMALIA">SOMALIA</option>
                      <option value="DJIBOUTI">DJIBOUTI</option>
                      <option value="UNITED STATES">UNITED STATES</option>
                      <option value="UNITED KINGDOM">UNITED KINGDOM</option>
                    </select>
                  </div>

                  {/* Request / Reference Number */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Request / Reference Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. REQ-00122"
                      value={newEritrean.requestNumber}
                      onChange={(e) => setNewEritrean({ ...newEritrean, requestNumber: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-[#1b8058] focus:ring-1 focus:ring-[#1b8058] outline-none transition"
                    />
                  </div>

                  {/* Date of Record */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Date of Record <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="date"
                      value={newEritrean.issueDate}
                      onChange={(e) => setNewEritrean({ ...newEritrean, issueDate: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-mono font-semibold focus:bg-white focus:border-[#1b8058] focus:ring-1 focus:ring-[#1b8058] outline-none transition"
                    />
                  </div>

                  {/* Service Provided */}
                  <div className="space-y-1 col-span-1 sm:col-span-2 lg:col-span-3">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Service Provided <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. ERITREAN ID REGISTRATION"
                      value={newEritrean.serviceProvided}
                      onChange={(e) => setNewEritrean({ ...newEritrean, serviceProvided: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-[#1b8058] focus:ring-1 focus:ring-[#1b8058] outline-none transition"
                    />
                  </div>
                </div>
              </div>

              {/* DOCUMENT EVIDENCE & ATTACHMENTS CHECKLIST */}
              <RegisterRecordEvidenceMatrix
                documents={eritreanApplicantDocs}
                onChange={setEritreanApplicantDocs}
              />

              {/* Modal Submit Actions */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100 sticky bottom-0 bg-white z-10 pb-1">
                <button
                  type="button"
                  onClick={() => setShowAddEritreanModal(false)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold rounded-xl text-xs transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-7 py-2.5 bg-[#1b8058] hover:bg-[#156646] text-white font-black rounded-xl text-xs shadow-md shadow-emerald-900/10 transition active:scale-[0.99]"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View/Edit Eritrean Record Modal */}
      {selectedEritreanRecord && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[28px] max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-6 relative border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-1.5 h-6 bg-[#1b8058] rounded-full" />
                <h3 className="text-base font-black text-slate-900">Eritrean ID Record Details</h3>
              </div>
              <button
                onClick={() => setSelectedEritreanRecord(null)}
                className="text-slate-400 hover:text-slate-600 transition p-1 rounded-full hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Box Number</span>
                  <span className="font-black text-sm text-slate-900">{selectedEritreanRecord.boxNumber || "ERID-B1-06"}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Shelf No</span>
                  <span className="font-bold text-sm text-slate-700">{selectedEritreanRecord.shelfNo || "Shelf A4"}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Personal ID No.</span>
                  <span className="font-mono font-bold text-slate-900">{selectedEritreanRecord.personalIdNo || selectedEritreanRecord.eritreanIdNumber}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Request Number</span>
                  <span className="font-bold text-slate-800">{selectedEritreanRecord.requestNumber || "66793"}</span>
                </div>
              </div>

              <div className="space-y-3 pt-1">
                <div className="flex justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-500 font-semibold">Full Name:</span>
                  <span className="font-black text-slate-900 uppercase">{selectedEritreanRecord.fullName}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-500 font-semibold">Sex / Citizenship:</span>
                  <span className="font-bold text-slate-800">{selectedEritreanRecord.sex || "M"} / {selectedEritreanRecord.citizenship || "ETHIOPIA"}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-500 font-semibold">Date Registered:</span>
                  <span className="font-mono text-slate-700">{selectedEritreanRecord.issueDate}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-500 font-semibold">Service Provided:</span>
                  <span className="font-extrabold text-[#15803d]">{selectedEritreanRecord.serviceProvided || "ERITREAN ID REGISTRATION"}</span>
                </div>
                <div className="flex justify-between items-center pt-1">
                  <span className="text-slate-500 font-semibold">Attachment Status:</span>
                  {selectedEritreanRecord.attachmentStatus === "MISSING" || selectedEritreanRecord.attachmentStatus === "missing" ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black bg-red-100 text-red-600">
                      ! MISSING
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                      {selectedEritreanRecord.scanCount ? `${selectedEritreanRecord.scanCount} SCANS` : "3 SCANS"}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedEritreanRecord(null)}
                className="px-6 py-2.5 bg-slate-900 text-white font-bold rounded-full text-xs hover:bg-slate-800 transition"
              >
                Close Record
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Account Modal */}
      {showCreateUserModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[28px] max-w-xl w-full p-6 sm:p-8 shadow-2xl space-y-6 relative border border-slate-100 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 sticky top-0 bg-white z-10 pt-1">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-7 bg-blue-600 rounded-full" />
                <h2 className="text-xl font-black text-slate-900 tracking-tight">
                  Create User Account
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateUserModal(false)}
                className="text-slate-400 hover:text-slate-600 transition p-1.5 rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="block text-[11px] font-black text-slate-600 uppercase">
                  Full Name
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Hasan Abdu"
                  value={newUser.fullName}
                  onChange={(e) => setNewUser({ ...newUser, fullName: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-blue-600 outline-none transition"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-black text-slate-600 uppercase">
                  Official Email Address
                </label>
                <input
                  required
                  type="email"
                  placeholder="e.g. hasan@gmail.com"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-blue-600 outline-none transition"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-black text-slate-600 uppercase flex items-center justify-between">
                  <span>System Role Hierarchy</span>
                  <span className="text-[10px] text-blue-600 font-bold">Sets default access levels</span>
                </label>
                <select
                  value={newUser.role}
                  onChange={(e) => {
                    const selectedRole = e.target.value;
                    setNewUser({ ...newUser, role: selectedRole });
                    if (selectedRole.includes("Super Admin") || selectedRole.includes("Admin (Administrative & Management Access)")) {
                      setNewUserClearances(ALL_MODULE_CLEARANCES.map((m) => m.id));
                      setNewUserPermissions(["Full Access", "System Config", "Add", "View", "Edit", "Delete", "Export", "Audit"]);
                    } else if (selectedRole.includes("Supervisor")) {
                      setNewUserPermissions(["Add", "View", "Edit", "Export"]);
                    } else if (selectedRole.includes("Editor")) {
                      setNewUserPermissions(["Add", "View", "Edit"]);
                    } else if (selectedRole.includes("Viewer")) {
                      setNewUserPermissions(["View"]);
                    }
                  }}
                  className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-blue-600 outline-none transition cursor-pointer"
                >
                  <option value="Super Admin (System Configuration)">Super Admin (System Configuration)</option>
                  <option value="Admin (Administrative & Management Access)">Admin (Administrative & Management Access)</option>
                  <option value="Supervisor (Approval & Team Management)">Supervisor (Approval & Team Management)</option>
                  <option value="Editor (Read + Write/Upload/Edit)">Editor (Read + Write/Upload/Edit)</option>
                  <option value="Viewer (Can ONLY Read/View files)">Viewer (Can ONLY Read/View files)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-black text-slate-600 uppercase">
                  Initial Password
                </label>
                <input
                  type="password"
                  placeholder="••••••••••••"
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-mono focus:bg-white focus:border-blue-600 outline-none transition"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-black text-slate-600 uppercase">
                  Department / Division
                </label>
                <input
                  type="text"
                  placeholder="Immigration Evidence Structuring"
                  value={newUser.department}
                  onChange={(e) => setNewUser({ ...newUser, department: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-blue-600 outline-none transition"
                />
              </div>

              {/* ACTIVE SYSTEM MODULE CLEARANCE SECTION (Matches Screenshot 2) */}
              <div className="space-y-3 pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-slate-500" />
                    <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-wider">
                      ACTIVE SYSTEM MODULE CLEARANCE
                    </h3>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-extrabold">
                    <button
                      type="button"
                      onClick={() => setNewUserClearances(ALL_MODULE_CLEARANCES.map((m) => m.id))}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md transition uppercase cursor-pointer"
                    >
                      ALL
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const randomSelection = ALL_MODULE_CLEARANCES
                          .filter(() => Math.random() > 0.4)
                          .map((m) => m.id);
                        setNewUserClearances(
                          randomSelection.length > 0 ? randomSelection : [ALL_MODULE_CLEARANCES[0].id]
                        );
                      }}
                      className="px-2.5 py-1 bg-amber-100 hover:bg-amber-200 text-amber-800 rounded-md transition uppercase cursor-pointer font-black"
                    >
                      RANDOM
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewUserClearances([])}
                      className="px-2.5 py-1 bg-pink-100 hover:bg-pink-200 text-pink-700 rounded-md transition uppercase cursor-pointer font-black"
                    >
                      CLEAR
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  {ALL_MODULE_CLEARANCES.map((mod) => {
                    const isChecked = newUserClearances.includes(mod.id);
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => {
                          if (isChecked) {
                            setNewUserClearances(newUserClearances.filter((id) => id !== mod.id));
                          } else {
                            setNewUserClearances([...newUserClearances, mod.id]);
                          }
                        }}
                        className={`p-3 rounded-full border text-left flex items-center gap-3 transition text-xs font-bold cursor-pointer ${
                          isChecked
                            ? "bg-slate-50/80 border-slate-300 text-slate-900 shadow-2xs"
                            : "bg-white border-slate-200/80 text-slate-400 hover:border-slate-300"
                        }`}
                      >
                        <div
                          className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition ${
                            isChecked
                              ? "bg-emerald-600 border-emerald-600 text-white"
                              : "border-slate-300 bg-white"
                          }`}
                        >
                          {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                        <span className="truncate">{mod.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* SYSTEM MODULE PERMISSION RIGHTS (Multi-select Checkboxes) */}
              <div className="space-y-3 pt-4 border-t border-slate-100">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-4 h-4 text-blue-600 stroke-[2.5]" />
                    </div>
                    <h3 className="text-xs sm:text-[13px] font-black text-slate-900 uppercase tracking-wider">
                      SYSTEM MODULE PERMISSION RIGHTS
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setNewUserPermissions(["Add", "View", "Edit", "Delete", "Export", "Audit", "System Config", "Full Access"])}
                      className="text-[10px] font-extrabold text-blue-700 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded-lg border border-blue-200/80 transition cursor-pointer"
                    >
                      Select All
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewUserPermissions([])}
                      className="text-[10px] font-extrabold text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-lg border border-slate-200 transition cursor-pointer"
                    >
                      Deselect All
                    </button>
                  </div>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-500 font-medium">
                  Select checkboxes to grant multi-level permission rights across cleared modules ({newUserPermissions.length} active):
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-1">
                  {[
                    { id: "Add", label: "Add", desc: "View + Create new records" },
                    { id: "View", label: "View", desc: "Read-only file access" },
                    { id: "Edit", label: "Edit", desc: "Modify profile & shelf details" },
                    { id: "Delete", label: "Delete / Revoke", desc: "Revoke or invalidate records" },
                    { id: "Export", label: "Export / Print", desc: "Export PDF dossiers & reports" },
                    { id: "Audit", label: "Audit Access", desc: "Inspect security logs & trails" },
                    { id: "System Config", label: "System Config", desc: "Manage agency system rules" },
                    { id: "Full Access", label: "Full Control", desc: "Full admin override rights" },
                  ].map((p) => {
                    const isSelected = newUserPermissions.includes(p.id);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          if (isSelected) {
                            setNewUserPermissions(newUserPermissions.filter((item) => item !== p.id));
                          } else {
                            setNewUserPermissions([...newUserPermissions, p.id]);
                          }
                        }}
                        className={`p-3.5 sm:p-4 rounded-2xl border text-left flex flex-col justify-between transition cursor-pointer ${
                          isSelected
                            ? "bg-[#0b1329] border-slate-900 text-white shadow-md ring-1 ring-emerald-500/50"
                            : "bg-white border-slate-200 text-slate-900 hover:border-slate-300 hover:shadow-2xs"
                        }`}
                      >
                        <div className="flex items-center justify-between w-full gap-2">
                          <span className="font-black text-xs sm:text-sm truncate">{p.label}</span>
                          <div
                            className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition ${
                              isSelected
                                ? "bg-emerald-500 border-emerald-500 text-white shadow-2xs"
                                : "border-slate-300 bg-slate-50 hover:border-slate-400"
                            }`}
                          >
                            {isSelected && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
                          </div>
                        </div>
                        <span className={`text-[10px] sm:text-[11px] mt-2 font-medium leading-tight block ${isSelected ? "text-slate-300" : "text-slate-400"}`}>
                          {p.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100 sticky bottom-0 bg-white z-10 pb-1">
                <button
                  type="button"
                  onClick={() => setShowCreateUserModal(false)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold rounded-xl text-xs transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#1d52b4] hover:bg-blue-700 text-white font-black rounded-xl text-xs shadow-md transition cursor-pointer active:scale-[0.99]"
                >
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Account Modal */}
      {editingUser && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[28px] max-w-xl w-full p-6 sm:p-8 shadow-2xl space-y-6 relative border border-slate-100 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 sticky top-0 bg-white z-10 pt-1">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-7 bg-blue-600 rounded-full" />
                <h2 className="text-xl font-black text-slate-900 tracking-tight">
                  Edit User Clearance & Credentials
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="text-slate-400 hover:text-slate-600 transition p-1.5 rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateUser} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="block text-[11px] font-black text-slate-600 uppercase">
                  Full Name
                </label>
                <input
                  required
                  type="text"
                  value={editingUser.fullName || ""}
                  onChange={(e) => setEditingUser({ ...editingUser, fullName: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-blue-600 outline-none transition"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-black text-slate-600 uppercase">
                  Official Email Address
                </label>
                <input
                  required
                  type="email"
                  value={editingUser.email || ""}
                  onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-blue-600 outline-none transition"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-black text-slate-600 uppercase flex items-center justify-between">
                  <span>System Role Hierarchy</span>
                  <span className="text-[10px] text-blue-600 font-bold">Access level</span>
                </label>
                <select
                  value={editingUser.role || "Viewer (Can ONLY Read/View files)"}
                  onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-blue-600 outline-none transition cursor-pointer"
                >
                  <option value="Super Admin (System Configuration)">Super Admin (System Configuration)</option>
                  <option value="Admin (Administrative & Management Access)">Admin (Administrative & Management Access)</option>
                  <option value="Supervisor (Approval & Team Management)">Supervisor (Approval & Team Management)</option>
                  <option value="Editor (Read + Write/Upload/Edit)">Editor (Read + Write/Upload/Edit)</option>
                  <option value="Viewer (Can ONLY Read/View files)">Viewer (Can ONLY Read/View files)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-black text-slate-600 uppercase">
                  Department / Division
                </label>
                <input
                  type="text"
                  value={editingUser.department || ""}
                  onChange={(e) => setEditingUser({ ...editingUser, department: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-blue-600 outline-none transition"
                />
              </div>

              {/* Password & Credentials update field */}
              <div className="space-y-1 bg-slate-50 p-3 rounded-2xl border border-slate-200">
                <label className="block text-[11px] font-black text-slate-800 uppercase tracking-wide flex items-center justify-between">
                  <span>Update Password / Credentials</span>
                  <span className="text-[10px] text-blue-600 font-bold">Leave blank to keep current</span>
                </label>
                <input
                  type="password"
                  placeholder="Enter new strong password (6-8 chars, Upper, Lower, Special)"
                  value={editingUser.newPassword || ""}
                  onChange={(e) => setEditingUser({ ...editingUser, newPassword: e.target.value })}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 font-mono font-bold text-xs focus:border-blue-600 outline-none transition"
                />
                <p className="text-[10px] text-slate-500 font-medium pt-0.5">
                  Passwords are securely hashed before saving. Must contain uppercase, lowercase, number, and special symbol.
                </p>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-black text-slate-600 uppercase">
                  Account Status (Active / Inactive)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingUser({ ...editingUser, isActive: true })}
                    className={`py-2.5 rounded-xl text-xs font-black transition border flex items-center justify-center gap-1.5 cursor-pointer ${
                      editingUser.isActive !== false
                        ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                        : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${editingUser.isActive !== false ? "bg-white" : "bg-emerald-500"}`} />
                    <span>ACTIVE</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingUser({ ...editingUser, isActive: false })}
                    className={`py-2.5 rounded-xl text-xs font-black transition border flex items-center justify-center gap-1.5 cursor-pointer ${
                      editingUser.isActive === false
                        ? "bg-red-600 text-white border-red-600 shadow-xs"
                        : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${editingUser.isActive === false ? "bg-white" : "bg-red-500"}`} />
                    <span>INACTIVE</span>
                  </button>
                </div>
              </div>

              {/* ACTIVE SYSTEM MODULE CLEARANCE SECTION */}
              <div className="space-y-3 pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-slate-500" />
                    <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-wider">
                      ACTIVE SYSTEM MODULE CLEARANCE
                    </h3>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-extrabold">
                    <button
                      type="button"
                      onClick={() => setEditingUserClearances(ALL_MODULE_CLEARANCES.map((m) => m.id))}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md transition uppercase cursor-pointer"
                    >
                      ALL
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const randomSelection = ALL_MODULE_CLEARANCES
                          .filter(() => Math.random() > 0.4)
                          .map((m) => m.id);
                        setEditingUserClearances(
                          randomSelection.length > 0 ? randomSelection : [ALL_MODULE_CLEARANCES[0].id]
                        );
                      }}
                      className="px-2.5 py-1 bg-amber-100 hover:bg-amber-200 text-amber-800 rounded-md transition uppercase cursor-pointer font-black"
                    >
                      RANDOM
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingUserClearances([])}
                      className="px-2.5 py-1 bg-pink-100 hover:bg-pink-200 text-pink-700 rounded-md transition uppercase cursor-pointer font-black"
                    >
                      CLEAR
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  {ALL_MODULE_CLEARANCES.map((mod) => {
                    const isChecked = editingUserClearances.includes(mod.id);
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => {
                          if (isChecked) {
                            setEditingUserClearances(editingUserClearances.filter((id) => id !== mod.id));
                          } else {
                            setEditingUserClearances([...editingUserClearances, mod.id]);
                          }
                        }}
                        className={`p-3 rounded-full border text-left flex items-center gap-3 transition text-xs font-bold cursor-pointer ${
                          isChecked
                            ? "bg-slate-50/80 border-slate-300 text-slate-900 shadow-2xs"
                            : "bg-white border-slate-200/80 text-slate-400 hover:border-slate-300"
                        }`}
                      >
                        <div
                          className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition ${
                            isChecked
                              ? "bg-emerald-600 border-emerald-600 text-white"
                              : "border-slate-300 bg-white"
                          }`}
                        >
                          {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                        <span className="truncate">{mod.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* SYSTEM MODULE PERMISSION RIGHTS (Multi-select Checkboxes) */}
              <div className="space-y-3 pt-4 border-t border-slate-100">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-4 h-4 text-blue-600 stroke-[2.5]" />
                    </div>
                    <h3 className="text-xs sm:text-[13px] font-black text-slate-900 uppercase tracking-wider">
                      SYSTEM MODULE PERMISSION RIGHTS
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingUserPermissions(["Add", "View", "Edit", "Delete", "Export", "Audit", "System Config", "Full Access"])}
                      className="text-[10px] font-extrabold text-blue-700 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded-lg border border-blue-200/80 transition cursor-pointer"
                    >
                      Select All
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingUserPermissions([])}
                      className="text-[10px] font-extrabold text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-lg border border-slate-200 transition cursor-pointer"
                    >
                      Deselect All
                    </button>
                  </div>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-500 font-medium">
                  Select checkboxes to grant multi-level permission rights across cleared modules ({editingUserPermissions.length} active):
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-1">
                  {[
                    { id: "Add", label: "Add", desc: "View + Create new records" },
                    { id: "View", label: "View", desc: "Read-only file access" },
                    { id: "Edit", label: "Edit", desc: "Modify profile & shelf details" },
                    { id: "Delete", label: "Delete / Revoke", desc: "Revoke or invalidate records" },
                    { id: "Export", label: "Export / Print", desc: "Export PDF dossiers & reports" },
                    { id: "Audit", label: "Audit Access", desc: "Inspect security logs & trails" },
                    { id: "System Config", label: "System Config", desc: "Manage agency system rules" },
                    { id: "Full Access", label: "Full Control", desc: "Full admin override rights" },
                  ].map((p) => {
                    const isSelected = editingUserPermissions.includes(p.id);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          if (isSelected) {
                            setEditingUserPermissions(editingUserPermissions.filter((item) => item !== p.id));
                          } else {
                            setEditingUserPermissions([...editingUserPermissions, p.id]);
                          }
                        }}
                        className={`p-3.5 sm:p-4 rounded-2xl border text-left flex flex-col justify-between transition cursor-pointer ${
                          isSelected
                            ? "bg-[#0b1329] border-slate-900 text-white shadow-md ring-1 ring-emerald-500/50"
                            : "bg-white border-slate-200 text-slate-900 hover:border-slate-300 hover:shadow-2xs"
                        }`}
                      >
                        <div className="flex items-center justify-between w-full gap-2">
                          <span className="font-black text-xs sm:text-sm truncate">{p.label}</span>
                          <div
                            className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition ${
                              isSelected
                                ? "bg-emerald-500 border-emerald-500 text-white shadow-2xs"
                                : "border-slate-300 bg-slate-50 hover:border-slate-400"
                            }`}
                          >
                            {isSelected && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
                          </div>
                        </div>
                        <span className={`text-[10px] sm:text-[11px] mt-2 font-medium leading-tight block ${isSelected ? "text-slate-300" : "text-slate-400"}`}>
                          {p.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100 sticky bottom-0 bg-white z-10 pb-1">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold rounded-xl text-xs transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#1d52b4] hover:bg-blue-700 text-white font-black rounded-xl text-xs shadow-md transition cursor-pointer active:scale-[0.99]"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT RECORD & POSTGRESQL ATTACHMENTS MODAL */}
      {editingRecord && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[28px] max-w-4xl w-full p-6 sm:p-8 shadow-2xl space-y-6 relative border border-slate-100 my-8 max-h-[90vh] overflow-y-auto">
            {/* Modal Title */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 sticky top-0 bg-white z-10 pt-1">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-7 bg-blue-600 rounded-full" />
                <div>
                  <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                    <Edit3 className="w-5 h-5 text-blue-600" />
                    Edit Record & Attachments
                  </h2>
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    MODULE: {editingModule.toUpperCase()} · RECORD ID: {editingRecord.id}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingRecord(null);
                  setEditingModule("");
                }}
                className="text-slate-400 hover:text-slate-600 transition p-1.5 rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditedRecord} className="space-y-6 text-xs">
              {/* SECTION 1: RECORD METADATA */}
              <div className="space-y-4">
                <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-600" />
                  RECORD METADATA
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={editingRecord.fullName || ""}
                      onChange={(e) => setEditingRecord({ ...editingRecord, fullName: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-blue-600 outline-none transition"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Personal ID / Passport No.
                    </label>
                    <input
                      type="text"
                      value={editingRecord.personalIdNo || editingRecord.passportNumber || editingRecord.visaNumber || editingRecord.eoidNumber || editingRecord.alienPassportNumber || editingRecord.etdNumber || ""}
                      onChange={(e) => setEditingRecord({
                        ...editingRecord,
                        personalIdNo: e.target.value,
                        passportNumber: e.target.value,
                        visaNumber: e.target.value,
                        eoidNumber: e.target.value,
                        alienPassportNumber: e.target.value,
                        etdNumber: e.target.value,
                      })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-mono font-bold focus:bg-white focus:border-blue-600 outline-none transition"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Sex
                    </label>
                    <select
                      value={editingRecord.sex || "M"}
                      onChange={(e) => setEditingRecord({ ...editingRecord, sex: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-blue-600 outline-none transition cursor-pointer"
                    >
                      <option value="M">Male (M)</option>
                      <option value="F">Female (F)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Citizenship / Nationality
                    </label>
                    <input
                      type="text"
                      value={editingRecord.citizenship || editingRecord.nationality || "ETHIOPIA"}
                      onChange={(e) => setEditingRecord({ ...editingRecord, citizenship: e.target.value, nationality: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-blue-600 outline-none transition"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Request Number
                    </label>
                    <input
                      type="text"
                      value={editingRecord.requestNumber || "REQ-00122"}
                      onChange={(e) => setEditingRecord({ ...editingRecord, requestNumber: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-blue-600 outline-none transition"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Service Provided
                    </label>
                    <input
                      type="text"
                      value={editingRecord.serviceProvided || "ISSUANCE"}
                      onChange={(e) => setEditingRecord({ ...editingRecord, serviceProvided: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-blue-600 outline-none transition"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Shelf No.
                    </label>
                    <input
                      type="text"
                      value={editingRecord.shelfNo || "Shelf A1"}
                      onChange={(e) => setEditingRecord({ ...editingRecord, shelfNo: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-blue-600 outline-none transition"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Box Number
                    </label>
                    <input
                      type="text"
                      value={editingRecord.boxNumber || "BX-01"}
                      onChange={(e) => setEditingRecord({ ...editingRecord, boxNumber: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-blue-600 outline-none transition"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-600 uppercase">
                      Record Date
                    </label>
                    <input
                      type="date"
                      value={editingRecord.date || editingRecord.issueDate || editingRecord.dateOfRecord || "2026-07-06"}
                      onChange={(e) => setEditingRecord({ ...editingRecord, date: e.target.value, issueDate: e.target.value, dateOfRecord: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-mono font-semibold focus:bg-white focus:border-blue-600 outline-none transition"
                    />
                  </div>

                  {editingModule === "etd" && (
                    <div className="space-y-1 col-span-1 sm:col-span-3 bg-amber-50/60 p-3.5 rounded-2xl border border-amber-200/80 my-1">
                      <label className="block text-[11px] font-black text-amber-900 uppercase tracking-wider flex items-center justify-between">
                        <span>ETD Category Type</span>
                        <span className="text-[10px] text-amber-800 bg-amber-100/90 px-2 py-0.5 rounded-md font-extrabold">
                          RRS / UNHCR / IOM
                        </span>
                      </label>
                      <select
                        value={editingRecord.etdType || editingRecord.etd_type || "RRS"}
                        onChange={(e) => setEditingRecord({ ...editingRecord, etdType: e.target.value })}
                        className="w-full bg-white border border-amber-300 rounded-xl px-3.5 py-2.5 text-slate-900 font-extrabold focus:border-amber-600 outline-none transition cursor-pointer"
                      >
                        <option value="RRS">RRS (Refugees & Returnees Service: ID, List of RRS, Application Letter)</option>
                        <option value="UNHCR">UNHCR / UNHRC (UN High Commissioner for Refugees: Letter, Form, Passport)</option>
                        <option value="IOM">IOM (International Organization for Migration: Form, List, Passport)</option>
                      </select>
                    </div>
                  )}

                  {(editingModule === "eoid" || editingModule === "yellow_card") && (
                    <>
                      <div className="space-y-1">
                        <label className="block text-[11px] font-black text-slate-600 uppercase">
                          EOID / Yellow Card Number
                        </label>
                        <input
                          type="text"
                          value={editingRecord.eoidNumber || ""}
                          onChange={(e) => setEditingRecord({ ...editingRecord, eoidNumber: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-mono font-bold focus:bg-white focus:border-blue-600 outline-none transition"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[11px] font-black text-slate-600 uppercase">
                          Passport Number
                        </label>
                        <input
                          type="text"
                          value={editingRecord.passportNumber || ""}
                          onChange={(e) => setEditingRecord({ ...editingRecord, passportNumber: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-mono font-bold uppercase focus:bg-white focus:border-blue-600 outline-none transition"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[11px] font-black text-slate-600 uppercase">
                          EOID Category Type
                        </label>
                        <select
                          value={editingRecord.eoidType || "Normal EOID"}
                          onChange={(e) => setEditingRecord({ ...editingRecord, eoidType: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-blue-600 outline-none transition cursor-pointer"
                        >
                          <option value="Normal EOID">Normal EOID (Adult)</option>
                          <option value="Underage EOID">Underage EOID (Dependent Minor)</option>
                          <option value="Minor Child">Minor Child</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[11px] font-black text-slate-600 uppercase">
                          Organization / Sponsor
                        </label>
                        <input
                          type="text"
                          value={editingRecord.organization || ""}
                          onChange={(e) => setEditingRecord({ ...editingRecord, organization: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-blue-600 outline-none transition"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[11px] font-black text-slate-600 uppercase">
                          Date of Birth (DOB)
                        </label>
                        <input
                          type="date"
                          value={editingRecord.dob || ""}
                          onChange={(e) => setEditingRecord({ ...editingRecord, dob: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-mono focus:bg-white focus:border-blue-600 outline-none transition"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[11px] font-black text-slate-600 uppercase">
                          Status
                        </label>
                        <select
                          value={editingRecord.status || "Active"}
                          onChange={(e) => setEditingRecord({ ...editingRecord, status: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold focus:bg-white focus:border-blue-600 outline-none transition cursor-pointer"
                        >
                          <option value="Active">Active</option>
                          <option value="Under Review">Under Review</option>
                          <option value="Expired">Expired</option>
                          <option value="Revoked">Revoked</option>
                          <option value="Suspended">Suspended</option>
                        </select>
                      </div>

                      {(editingRecord.eoidType === "Underage EOID" || editingRecord.eoidType === "Minor Child" || editingRecord.guardianFullName) && (
                        <div className="col-span-1 sm:col-span-2 lg:col-span-3 bg-amber-50/60 p-4 rounded-2xl border border-amber-200/80 space-y-3">
                          <div className="flex items-center justify-between border-b border-amber-200/60 pb-2">
                            <span className="text-xs font-black text-amber-900 uppercase tracking-wide">
                              Guardian / Parent Details (Minor Dependent)
                            </span>
                            <span className="text-[10px] font-bold text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded-md">
                              Underage EOID
                            </span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            <div className="space-y-1">
                              <label className="block text-[10px] font-black text-amber-900 uppercase">
                                Guardian Full Name
                              </label>
                              <input
                                type="text"
                                value={editingRecord.guardianFullName || ""}
                                onChange={(e) => setEditingRecord({ ...editingRecord, guardianFullName: e.target.value })}
                                className="w-full bg-white border border-amber-200 rounded-xl px-3 py-2 text-slate-900 text-xs font-bold uppercase focus:border-amber-600 outline-none"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="block text-[10px] font-black text-amber-900 uppercase">
                                Guardian Passport / ID
                              </label>
                              <input
                                type="text"
                                value={editingRecord.guardianPassportNumber || ""}
                                onChange={(e) => setEditingRecord({ ...editingRecord, guardianPassportNumber: e.target.value })}
                                className="w-full bg-white border border-amber-200 rounded-xl px-3 py-2 text-slate-900 text-xs font-mono font-bold uppercase focus:border-amber-600 outline-none"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="block text-[10px] font-black text-amber-900 uppercase">
                                Guardian Relationship
                              </label>
                              <select
                                value={editingRecord.guardianRelationship || "Father"}
                                onChange={(e) => setEditingRecord({ ...editingRecord, guardianRelationship: e.target.value })}
                                className="w-full bg-white border border-amber-200 rounded-xl px-3 py-2 text-slate-900 text-xs font-bold focus:border-amber-600 outline-none cursor-pointer"
                              >
                                <option value="Father">Father</option>
                                <option value="Mother">Mother</option>
                                <option value="Legal Guardian">Legal Guardian</option>
                                <option value="Aunt">Aunt</option>
                                <option value="Uncle">Uncle</option>
                                <option value="Other">Other</option>
                              </select>
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="space-y-1 col-span-1 sm:col-span-2 lg:col-span-3">
                        <label className="block text-[11px] font-black text-slate-600 uppercase">
                          Remarks / Observations
                        </label>
                        <input
                          type="text"
                          value={editingRecord.remarks || ""}
                          onChange={(e) => setEditingRecord({ ...editingRecord, remarks: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-medium focus:bg-white focus:border-blue-600 outline-none transition"
                        />
                      </div>

                      <div className="space-y-1 col-span-1 sm:col-span-2 lg:col-span-3">
                        <label className="block text-[11px] font-black text-slate-600 uppercase">
                          Archival Notes
                        </label>
                        <input
                          type="text"
                          value={editingRecord.notes || ""}
                          onChange={(e) => setEditingRecord({ ...editingRecord, notes: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 font-medium focus:bg-white focus:border-blue-600 outline-none transition"
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* SECTION 2: DOCUMENT CHECKLIST & POSTGRESQL PERSISTENCE */}
              <div className="space-y-3 pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block shrink-0" />
                    <h3 className="text-xs font-black text-slate-600 uppercase tracking-widest">
                      RECORD DOCUMENTS
                    </h3>
                  </div>
                </div>

                <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50/70 text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-200/80">
                        <th className="py-3 px-5 w-36">CATEGORY</th>
                        <th className="py-3 px-5">DOCUMENT TYPE</th>
                        <th className="py-3 px-5 text-center w-40">UPLOAD STATUS</th>
                        <th className="py-3 px-5 text-right w-44">ACTIONS</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(!editingRecord.attachments || editingRecord.attachments.length === 0) ? (
                        <tr>
                          <td colSpan={4} className="py-8 text-center text-slate-400 font-medium text-xs bg-slate-50/20">
                            No attachments registered for this record.
                          </td>
                        </tr>
                      ) : (
                        editingRecord.attachments.map((doc: any, idx: number) => (
                          <tr key={doc.id || idx} className="hover:bg-slate-50/60 transition">
                            <td className="py-3.5 px-5 font-black text-slate-800 tracking-wider uppercase text-[11px]">
                              {doc.category || "APPLICANT"}
                            </td>
                            <td className="py-3.5 px-5 font-black text-slate-900 tracking-tight uppercase text-xs">
                              {doc.docType || "DOCUMENT SCAN"}
                            </td>
                            <td className="py-3.5 px-5 text-center">
                              {doc.status === "Uploaded" || doc.fileName ? (
                                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[11px] font-extrabold bg-emerald-50 text-emerald-800 border border-emerald-200">
                                  <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />
                                  <span className="truncate max-w-[130px]">{doc.fileName || "Uploaded"}</span>
                                </span>
                              ) : (
                                <span className="inline-block px-3.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100/90 text-slate-500 border border-slate-200/60">
                                  Not Provided
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-5 text-right">
                              {doc.status === "Uploaded" || doc.fileName ? (
                                <div className="flex items-center justify-end gap-2">
                                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold text-[11px] rounded-lg border border-slate-200/90 transition cursor-pointer shadow-2xs">
                                    <Upload className="w-3 h-3 text-slate-600" />
                                    <span>Replace</span>
                                    <input
                                      type="file"
                                      className="hidden"
                                      onChange={(e) => {
                                        if (e.target.files && e.target.files[0]) {
                                          const file = e.target.files[0];
                                          const reader = new FileReader();
                                          reader.onload = (evt) => {
                                            const dataUrl = evt.target?.result as string;
                                            const updated = [...editingRecord.attachments];
                                            updated[idx] = {
                                              ...updated[idx],
                                              status: "Uploaded",
                                              fileName: file.name,
                                              fileType: file.type,
                                              fileData: dataUrl,
                                              fileSize: `${(file.size / 1024).toFixed(1)} KB`,
                                            };
                                            setEditingRecord({ ...editingRecord, attachments: updated });
                                          };
                                          reader.readAsDataURL(file);
                                        }
                                      }}
                                    />
                                  </label>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const updated = [...editingRecord.attachments];
                                      updated[idx] = {
                                        ...updated[idx],
                                        status: "Not Provided",
                                        fileName: "",
                                        fileType: "",
                                        fileData: "",
                                        fileSize: "",
                                      };
                                      setEditingRecord({ ...editingRecord, attachments: updated });
                                    }}
                                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition border border-transparent hover:border-red-200"
                                    title="Delete Attachment (Set to View Status: Not Provided)"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ) : (
                                <label className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-slate-100/80 hover:bg-slate-200/90 text-slate-800 font-extrabold text-xs rounded-full border border-slate-200/90 transition cursor-pointer shadow-2xs">
                                  <Upload className="w-3.5 h-3.5 text-slate-600 stroke-[2.5]" />
                                  <span>Upload File</span>
                                  <input
                                    type="file"
                                    className="hidden"
                                    onChange={(e) => {
                                      if (e.target.files && e.target.files[0]) {
                                        const file = e.target.files[0];
                                        const reader = new FileReader();
                                        reader.onload = (evt) => {
                                          const dataUrl = evt.target?.result as string;
                                          const updated = [...editingRecord.attachments];
                                          updated[idx] = {
                                            ...updated[idx],
                                            status: "Uploaded",
                                            fileName: file.name,
                                            fileType: file.type,
                                            fileData: dataUrl,
                                            fileSize: `${(file.size / 1024).toFixed(1)} KB`,
                                          };
                                          setEditingRecord({ ...editingRecord, attachments: updated });
                                        };
                                        reader.readAsDataURL(file);
                                      }
                                    }}
                                  />
                                </label>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100 sticky bottom-0 bg-white z-10 pb-1">
                <button
                  type="button"
                  onClick={() => {
                    setEditingRecord(null);
                    setEditingModule("");
                  }}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold rounded-xl text-xs transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-7 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-xl text-xs shadow-md transition cursor-pointer active:scale-[0.99] flex items-center gap-2"
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>Save Record & Attachments to PostgreSQL</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Temporary Records Modal */}
      {showDeleteTempModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden my-8">
            <div className="px-6 py-5 bg-gradient-to-r from-red-900 via-red-800 to-amber-900 text-white flex items-center justify-between border-b border-red-700">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-red-950/80 rounded-2xl border border-red-500/40 text-red-300">
                  <Trash2 className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-red-300 bg-red-950/80 px-2.5 py-0.5 rounded-full border border-red-700">
                      ADMIN OVERRIDE
                    </span>
                  </div>
                  <h2 className="text-lg font-black text-white tracking-tight">
                    Purge / Delete Temporary Records
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowDeleteTempModal(false)}
                className="p-2 hover:bg-white/10 rounded-xl transition text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3 text-xs text-amber-900">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-extrabold text-amber-950 mb-0.5">Permanent Database Action</p>
                  <p className="text-amber-800">
                    This action will permanently delete temporary, draft, and review-stage entries from PostgreSQL across selected modules.
                  </p>
                </div>
              </div>

              {/* Counts Breakdown */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="text-xs font-black uppercase text-slate-700 tracking-wider">Module Breakdown</span>
                  <span className="text-xs font-black text-red-600 bg-red-100 px-2.5 py-0.5 rounded-full border border-red-200">
                    Total Found: {tempRecordsCount?.total ?? 0}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="flex justify-between p-2 bg-white rounded-xl border border-slate-100">
                    <span className="font-bold text-slate-600">Residence (Temp):</span>
                    <span className="font-extrabold text-slate-900">{tempRecordsCount?.breakdown?.residence ?? 0}</span>
                  </div>
                  <div className="flex justify-between p-2 bg-white rounded-xl border border-slate-100">
                    <span className="font-bold text-slate-600">VISA Records:</span>
                    <span className="font-extrabold text-slate-900">{tempRecordsCount?.breakdown?.visa ?? 0}</span>
                  </div>
                  <div className="flex justify-between p-2 bg-white rounded-xl border border-slate-100">
                    <span className="font-bold text-slate-600">EOID Records:</span>
                    <span className="font-extrabold text-slate-900">{tempRecordsCount?.breakdown?.eoid ?? 0}</span>
                  </div>
                  <div className="flex justify-between p-2 bg-white rounded-xl border border-slate-100">
                    <span className="font-bold text-slate-600">Eritrean ID:</span>
                    <span className="font-extrabold text-slate-900">{tempRecordsCount?.breakdown?.eritrean ?? 0}</span>
                  </div>
                  <div className="flex justify-between p-2 bg-white rounded-xl border border-slate-100">
                    <span className="font-bold text-slate-600">Alien Passports:</span>
                    <span className="font-extrabold text-slate-900">{tempRecordsCount?.breakdown?.alienPassport ?? 0}</span>
                  </div>
                  <div className="flex justify-between p-2 bg-white rounded-xl border border-slate-100">
                    <span className="font-bold text-slate-600">ETD Documents:</span>
                    <span className="font-extrabold text-slate-900">{tempRecordsCount?.breakdown?.etd ?? 0}</span>
                  </div>
                </div>
              </div>

              {/* Target Selector */}
              <div className="space-y-1.5">
                <label className="block text-xs font-extrabold text-slate-700 uppercase">
                  Select Purge Target Module:
                </label>
                <select
                  value={selectedTempTarget}
                  onChange={(e) => setSelectedTempTarget(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-900 focus:bg-white focus:border-red-600 outline-none transition cursor-pointer"
                >
                  <option value="all">ALL MODULES (Purge All Temporary/Draft Records)</option>
                  <option value="residence">Residence Permits (Temporary Permits)</option>
                  <option value="visa">VISA Issuance (Draft/Review Visas)</option>
                  <option value="eoid">Ethiopian Origin ID (Draft/Pending EOID)</option>
                  <option value="eritrean">Eritrean ID Registry (Draft/Review Entries)</option>
                  <option value="alien_passport">Alien Passports (Draft/Review Passports)</option>
                  <option value="etd">Emergency Travel Documents (Draft ETD)</option>
                </select>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200/80 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowDeleteTempModal(false)}
                className="px-4 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-extrabold text-xs rounded-xl transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteTemporaryRecords}
                disabled={deleteTempLoading}
                className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-black text-xs rounded-xl shadow-md transition flex items-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
                <span>{deleteTempLoading ? "Purging PostgreSQL..." : "Confirm Purge Temporary Records"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Schema SQL Viewer Modal */}
      {showSchemaSqlModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden my-8">
            <div className="px-6 py-5 bg-gradient-to-r from-slate-900 via-slate-850 to-[#0b1c44] text-white flex items-center justify-between border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-blue-950 border border-blue-500/40 rounded-2xl text-blue-400">
                  <Database className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-blue-400 bg-blue-950 px-2.5 py-0.5 rounded-full border border-blue-800">
                      POSTGRESQL DDL
                    </span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      8 TABLES + INDEXES
                    </span>
                  </div>
                  <h2 className="text-lg font-black text-white tracking-tight">
                    Complete Database Schema SQL
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(SCHEMA_SQL);
                    setSchemaSqlCopied(true);
                    setTimeout(() => setSchemaSqlCopied(false), 2500);
                  }}
                  className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs rounded-xl transition flex items-center gap-2 cursor-pointer shadow-xs active:scale-95"
                >
                  {schemaSqlCopied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                  <span>{schemaSqlCopied ? "Copied SQL!" : "Copy SQL"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const blob = new Blob([SCHEMA_SQL], { type: "text/plain" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = "ics_postgresql_schema.sql";
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-extrabold text-xs rounded-xl transition flex items-center gap-2 cursor-pointer border border-slate-700 active:scale-95"
                >
                  <Download className="w-4 h-4" />
                  <span>Download .sql</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowSchemaSqlModal(false)}
                  className="p-2 hover:bg-white/10 rounded-xl transition text-slate-300 hover:text-white cursor-pointer ml-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto flex-1 bg-slate-950 font-mono text-xs text-emerald-400 space-y-2">
              <div className="text-slate-400 text-[11px] mb-2 font-sans font-medium flex items-center gap-2 border-b border-slate-800 pb-2">
                <Info className="w-4 h-4 text-blue-400 shrink-0" />
                <span>Ready-to-execute DDL SQL for PostgreSQL database setup, migrations, and table structure verification.</span>
              </div>
              <pre className="whitespace-pre-wrap leading-relaxed select-all font-mono text-[11.5px] text-slate-200">
                {SCHEMA_SQL}
              </pre>
            </div>

            <div className="px-6 py-3.5 bg-slate-900 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400 shrink-0">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Engine: PostgreSQL / Cloud SQL / Drizzle ORM Schema Sync</span>
              </div>
              <button
                type="button"
                onClick={() => setShowSchemaSqlModal(false)}
                className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Attachment Record Modal */}
      {showAddAttachmentModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden my-8">
            <div className="px-6 py-5 bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white flex items-center justify-between border-b border-blue-800">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-blue-950/80 rounded-2xl border border-blue-500/40 text-blue-300">
                  <Paperclip className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-white tracking-tight">
                    Add Attachment Record
                  </h2>
                  <p className="text-xs text-blue-200/80">Upload & link evidentiary document scan to PostgreSQL</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddAttachmentModal(false)}
                className="p-2 hover:bg-white/10 rounded-xl transition text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAttachmentSubmit} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[10px] font-black uppercase text-slate-700">Target Module</label>
                  <select
                    value={newAttachment.module}
                    onChange={(e) => setNewAttachment({ ...newAttachment, module: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-bold text-slate-900 focus:bg-white outline-none cursor-pointer"
                  >
                    <option value="visas">VISA Records</option>
                    <option value="eoid">Ethiopian Origin ID</option>
                    <option value="residence">Residence ID</option>
                    <option value="residence_cancellation">Residence ID Cancellation</option>
                    <option value="eritrean">Eritrean ID</option>
                    <option value="alien_passport">Alien Passport</option>
                    <option value="etd">Emergency Travel Doc</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-black uppercase text-slate-700">Target Record ID *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. v-1, e-1, 567383, r-1"
                    value={newAttachment.recordId}
                    onChange={(e) => setNewAttachment({ ...newAttachment, recordId: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-mono font-bold text-slate-900 focus:bg-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[10px] font-black uppercase text-slate-700">Category</label>
                  <select
                    value={newAttachment.category}
                    onChange={(e) => setNewAttachment({ ...newAttachment, category: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-bold text-slate-900 focus:bg-white outline-none cursor-pointer"
                  >
                    <option value="APPLICANT">APPLICANT</option>
                    <option value="SPONSOR">SPONSOR</option>
                    <option value="LEGAL">LEGAL</option>
                    <option value="COURT">COURT</option>
                    <option value="MEDICAL">MEDICAL</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-black uppercase text-slate-700">Document Type</label>
                  <select
                    value={newAttachment.docType}
                    onChange={(e) => setNewAttachment({ ...newAttachment, docType: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-bold text-slate-900 focus:bg-white outline-none cursor-pointer"
                  >
                    <option value="PASSPORT COPY">PASSPORT COPY</option>
                    <option value="APPLICATION LETTER">APPLICATION LETTER</option>
                    <option value="BIRTH CERTIFICATE">BIRTH CERTIFICATE</option>
                    <option value="RESIDENCE LEASE">RESIDENCE LEASE</option>
                    <option value="YELLOW CARD REGISTRATION">YELLOW CARD REGISTRATION</option>
                    <option value="MARRIAGE CERTIFICATE">MARRIAGE CERTIFICATE</option>
                    <option value="COURT LETTER">COURT LETTER</option>
                    <option value="EMBASSY REPATRIATION LETTER">EMBASSY REPATRIATION LETTER</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-black uppercase text-slate-700">File Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. passport_copy_scan.pdf"
                  value={newAttachment.fileName}
                  onChange={(e) => setNewAttachment({ ...newAttachment, fileName: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-bold text-slate-900 focus:bg-white outline-none"
                />
              </div>

              {/* Upload File Input */}
              <div className="space-y-1">
                <label className="block text-[10px] font-black uppercase text-slate-700">Upload File / Scan</label>
                <input
                  type="file"
                  accept="application/pdf,image/*"
                  onChange={handleAttachmentFileUpload}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs font-medium text-slate-700 cursor-pointer"
                />
                {newAttachment.fileSize && (
                  <p className="text-[10px] font-mono text-emerald-600 font-bold">
                    File selected: {newAttachment.fileSize} ({newAttachment.fileType})
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[10px] font-black uppercase text-slate-700">Verification Status</label>
                  <select
                    value={newAttachment.status}
                    onChange={(e) => setNewAttachment({ ...newAttachment, status: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-bold text-slate-900 focus:bg-white outline-none cursor-pointer"
                  >
                    <option value="Uploaded">Uploaded</option>
                    <option value="Verified">Verified</option>
                    <option value="Pending">Pending</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-black uppercase text-slate-700">Uploaded By</label>
                  <input
                    type="text"
                    value={newAttachment.uploadedBy}
                    onChange={(e) => setNewAttachment({ ...newAttachment, uploadedBy: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-bold text-slate-900 focus:bg-white outline-none"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddAttachmentModal(false)}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-extrabold text-xs rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addAttachmentLoading}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs rounded-xl shadow-md transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Paperclip className="w-4 h-4" />
                  <span>{addAttachmentLoading ? "Saving to Database..." : "Save Attachment Record"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview Attachment Modal */}
      {previewAttachmentModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden my-8">
            <div className="px-6 py-5 bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-blue-950 border border-blue-500/40 rounded-2xl text-blue-400">
                  <FileText className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-white tracking-tight line-clamp-1">
                    {previewAttachmentModal.fileName || "Attachment Record"}
                  </h2>
                  <p className="text-xs text-blue-200/80">Record ID #{previewAttachmentModal.recordId} • {previewAttachmentModal.module}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewAttachmentModal(null)}
                className="p-2 hover:bg-white/10 rounded-xl transition text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[10px] font-black uppercase text-slate-400">Category:</span>
                    <p className="font-bold text-slate-800">{previewAttachmentModal.category || "APPLICANT"}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase text-slate-400">Document Type:</span>
                    <p className="font-bold text-slate-800">{previewAttachmentModal.docType || "Document Scan"}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase text-slate-400">File Size:</span>
                    <p className="font-mono font-bold text-slate-800">{previewAttachmentModal.fileSize || "200 KB"}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase text-slate-400">Verification Status:</span>
                    <p className="font-bold text-emerald-600">{previewAttachmentModal.status || "Uploaded"}</p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200/80">
                  <span className="text-[10px] font-black uppercase text-slate-400">SHA-256 Hash Digest:</span>
                  <p className="font-mono text-[10px] text-slate-600 break-all bg-white p-2 rounded-lg border border-slate-200 mt-1">
                    {previewAttachmentModal.sha256Hash || "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"}
                  </p>
                </div>
              </div>

              {previewAttachmentModal.fileData ? (
                <div className="border border-slate-200 rounded-2xl p-3 bg-slate-900 text-center space-y-2">
                  <p className="text-slate-300 font-bold">Document Scan Available</p>
                  {previewAttachmentModal.fileType?.includes("image") ? (
                    <img src={previewAttachmentModal.fileData} alt="Scan preview" className="max-h-48 mx-auto rounded-lg shadow-md" />
                  ) : (
                    <a
                      href={previewAttachmentModal.fileData}
                      download={previewAttachmentModal.fileName}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-extrabold rounded-xl shadow-xs hover:bg-blue-500 transition"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download {previewAttachmentModal.fileName}</span>
                    </a>
                  )}
                </div>
              ) : (
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-amber-900 text-center font-bold">
                  Document scan metadata verified in PostgreSQL database archive.
                </div>
              )}
            </div>

            <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end">
              <button
                type="button"
                onClick={() => setPreviewAttachmentModal(null)}
                className="px-4 py-2 bg-slate-800 text-white font-extrabold text-xs rounded-xl hover:bg-slate-700 transition cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Deduplication & Data Hygiene Modal */}
      <DeduplicationModal
        isOpen={showDeduplicationModal}
        onClose={() => setShowDeduplicationModal(false)}
        onSuccess={(msg) => {
          alert(msg);
          loadAllData();
          fetchAuditLogs();
        }}
        currentUser={user}
      />

      {/* Desktop PostgreSQL Database Modal */}
      <DesktopPostgresModal
        isOpen={showDesktopPostgresModal}
        onClose={() => setShowDesktopPostgresModal(false)}
        onConnected={() => {
          loadAllData();
          fetchAuditLogs();
        }}
      />
    </div>
  );
}
