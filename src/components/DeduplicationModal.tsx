import React, { useState, useEffect } from "react";
import {
  ShieldCheck,
  Sparkles,
  Trash2,
  RefreshCw,
  X,
  AlertTriangle,
  CheckCircle2,
  Database,
  FileText,
  Layers,
  Users,
  Copy,
  ArrowRight,
  Filter
} from "lucide-react";

interface DuplicateGroup {
  key: string;
  count: number;
  primary: any;
  duplicates: any[];
}

interface DeduplicationResult {
  dryRun: boolean;
  totalDuplicatesFound: number;
  breakdown: Record<string, { totalFound: number; duplicatesPurged: number; groups: DuplicateGroup[] }>;
  recordsRemoved?: number;
  message?: string;
}

interface DeduplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
  currentUser?: any;
}

export default function DeduplicationModal({
  isOpen,
  onClose,
  onSuccess,
  currentUser,
}: DeduplicationModalProps) {
  const [scanning, setScanning] = useState(false);
  const [executing, setExecuting] = useState(false);
  const [scanResult, setScanResult] = useState<DeduplicationResult | null>(null);
  const [selectedModule, setSelectedModule] = useState<string>("all");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      handleScan();
    }
  }, [isOpen]);

  const handleScan = async () => {
    setScanning(true);
    setError(null);
    try {
      const res = await fetch("/api/deduplicate/scan");
      const data = await res.json();
      if (data.success) {
        setScanResult(data);
      } else {
        setError(data.error || "Failed to scan database for duplicates.");
      }
    } catch (err: any) {
      setError(err.message || "Network error while connecting to deduplication engine.");
    } finally {
      setScanning(false);
    }
  };

  const handleExecute = async () => {
    if (!window.confirm("Are you sure you want to consolidate and remove all identified duplicate records? This will preserve the most complete primary record in each duplicate group and log an audit entry.")) {
      return;
    }

    setExecuting(true);
    setError(null);
    try {
      const res = await fetch("/api/deduplicate/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminName: currentUser?.fullName || "SUPER_ADMIN" }),
      });
      const data = await res.json();
      if (data.success) {
        setScanResult(data);
        onSuccess(data.message || `Consolidated and removed ${data.totalDuplicatesFound} redundant records!`);
      } else {
        setError(data.error || "Failed to execute deduplication.");
      }
    } catch (err: any) {
      setError(err.message || "Network error while executing deduplication.");
    } finally {
      setExecuting(false);
    }
  };

  if (!isOpen) return null;

  const totalDuplicates = scanResult?.totalDuplicatesFound ?? 0;
  const breakdown = scanResult?.breakdown || {};
  const moduleKeys = Object.keys(breakdown);

  const getFilteredGroups = () => {
    if (!scanResult) return [];
    if (selectedModule === "all") {
      return moduleKeys.flatMap((mod) =>
        (breakdown[mod]?.groups || []).map((grp) => ({ ...grp, module: mod }))
      );
    }
    return (breakdown[selectedModule]?.groups || []).map((grp) => ({ ...grp, module: selectedModule }));
  };

  const filteredGroups = getFilteredGroups();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl border border-slate-200 flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-indigo-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-white tracking-tight">
                  Data Hygiene & Deduplication Engine
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/20 border border-emerald-400/40 text-emerald-300">
                  Automated Multi-Module Normalizer
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Detect, group, consolidate, and eliminate duplicate identity and record entries across all archival modules.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-slate-50/50">
          {error && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-3 text-rose-800 text-sm">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Deduplication Alert</p>
                <p className="text-xs text-rose-700 mt-0.5">{error}</p>
              </div>
            </div>
          )}

          {/* Stats Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${totalDuplicates > 0 ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"}`}>
                {totalDuplicates > 0 ? <AlertTriangle className="w-6 h-6" /> : <CheckCircle2 className="w-6 h-6" />}
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Duplicates Found</p>
                <p className="text-2xl font-black text-slate-800">{totalDuplicates}</p>
                <p className="text-[11px] text-slate-400">
                  {totalDuplicates > 0 ? "Consolidation recommended" : "Database perfectly hygienic"}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
                <Database className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Modules</p>
                <p className="text-2xl font-black text-slate-800">{moduleKeys.length}</p>
                <p className="text-[11px] text-slate-400">Eritrean, Visa, EOID, Alien, Residence, ETD, etc.</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Deduplication Rule</p>
                <p className="text-sm font-bold text-slate-800">Primary Preservation</p>
                <p className="text-[11px] text-slate-400">Highest field completeness retained</p>
              </div>
            </div>
          </div>

          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-2">
              <button
                onClick={handleScan}
                disabled={scanning || executing}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold flex items-center gap-2 transition disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${scanning ? "animate-spin" : ""}`} />
                {scanning ? "Scanning..." : "Rescan Database"}
              </button>

              {totalDuplicates > 0 && (
                <button
                  onClick={handleExecute}
                  disabled={scanning || executing}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold flex items-center gap-2 transition shadow-sm hover:shadow disabled:opacity-50"
                >
                  <Trash2 className="w-4 h-4" />
                  {executing ? "Consolidating & Purging..." : `Consolidate & Purge ${totalDuplicates} Duplicates`}
                </button>
              )}
            </div>

            {/* Filter by Module */}
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400" />
              <select
                value={selectedModule}
                onChange={(e) => setSelectedModule(e.target.value)}
                className="text-xs font-semibold bg-slate-100 border border-slate-200 rounded-lg px-3 py-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="all">All Modules ({totalDuplicates} total)</option>
                {moduleKeys.map((mod) => (
                  <option key={mod} value={mod}>
                    {mod} ({breakdown[mod]?.totalFound || 0})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Breakdown Pills */}
          <div className="flex flex-wrap gap-2">
            {moduleKeys.map((mod) => {
              const count = breakdown[mod]?.totalFound || 0;
              return (
                <button
                  key={mod}
                  onClick={() => setSelectedModule(mod)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition flex items-center gap-1.5 ${
                    selectedModule === mod
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                      : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <span>{mod}</span>
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                    selectedModule === mod ? "bg-white/20 text-white" : count > 0 ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-500"
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Duplicate Groups List */}
          {scanning ? (
            <div className="py-12 flex flex-col items-center justify-center text-slate-400 gap-3">
              <RefreshCw className="w-8 h-8 animate-spin text-indigo-600" />
              <p className="text-sm font-semibold text-slate-600">Analyzing all archive tables for duplicate entries...</p>
            </div>
          ) : totalDuplicates === 0 ? (
            <div className="py-12 bg-white rounded-xl border border-dashed border-emerald-300 flex flex-col items-center justify-center text-center p-6 space-y-2">
              <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-slate-800">Zero Duplicates Detected</h4>
              <p className="text-xs text-slate-500 max-w-md">
                Your digital archive database is completely consolidated and deduplicated. No redundant identity or file records were found.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Identified Duplicate Clusters ({filteredGroups.length})
                </h4>
                <span className="text-[11px] text-slate-400">
                  Primary record will be retained, duplicates will be purged safely.
                </span>
              </div>

              {filteredGroups.map((grp: any, idx: number) => (
                <div
                  key={`${grp.module}-${grp.key}-${idx}`}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm"
                >
                  <div className="px-4 py-3 bg-slate-50/80 border-b border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 text-[10px] font-black uppercase">
                        {grp.module}
                      </span>
                      <span className="text-xs font-bold text-slate-800">
                        Normalized Key: <code className="text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded font-mono">{grp.key}</code>
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
                      {grp.count} Identical Records
                    </span>
                  </div>

                  <div className="p-4 space-y-3">
                    {/* Primary Retained Record */}
                    <div className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-200 flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="px-1.5 py-0.5 bg-emerald-600 text-white rounded text-[9px] font-black uppercase tracking-wider">
                            Primary (Preserved)
                          </span>
                          <p className="text-xs font-bold text-emerald-950">
                            {grp.primary?.fullName || grp.primary?.email || grp.primary?.fileName || "Primary Record"}
                          </p>
                        </div>
                        <p className="text-[11px] text-emerald-800">
                          ID: <span className="font-mono">{grp.primary?.id}</span> | Doc #: {grp.primary?.passportNumber || grp.primary?.eritreanIdNumber || grp.primary?.visaNumber || grp.primary?.alienPassportNumber || grp.primary?.eoidNumber || grp.primary?.residenceIdNumber || grp.primary?.etdNumber || "N/A"}
                        </p>
                      </div>
                      <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-1 rounded">
                        Most Complete Data
                      </span>
                    </div>

                    {/* Redundant duplicates to be purged */}
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        Redundant Copies to Purge ({grp.duplicates.length})
                      </p>
                      {grp.duplicates.map((dup: any, dIdx: number) => (
                        <div
                          key={dup.id || dIdx}
                          className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-xs text-slate-600"
                        >
                          <div className="flex items-center gap-2">
                            <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                            <span>
                              ID: <code className="font-mono text-[11px] text-slate-700">{dup.id}</code>
                            </span>
                            <span className="text-slate-400">|</span>
                            <span>{dup.fullName || dup.email || dup.fileName || "Duplicate Entry"}</span>
                          </div>
                          <span className="text-[10px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded">
                            Pending Cleanup
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-white flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-indigo-600" />
            <span>All deduplication runs are automatically timestamped in Audit Logs.</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition"
            >
              Close
            </button>
            {totalDuplicates > 0 && (
              <button
                onClick={handleExecute}
                disabled={scanning || executing}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold flex items-center gap-2 transition shadow-sm disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
                {executing ? "Purging..." : "Purge All Duplicates"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
