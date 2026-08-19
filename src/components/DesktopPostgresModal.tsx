import React, { useState, useEffect } from "react";
import {
  Database,
  CheckCircle2,
  AlertTriangle,
  Server,
  Terminal,
  Download,
  Copy,
  Check,
  RefreshCw,
  X,
  ExternalLink,
  Zap,
} from "lucide-react";

interface DesktopPostgresModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConnected?: () => void;
}

export const DesktopPostgresModal: React.FC<DesktopPostgresModalProps> = ({
  isOpen,
  onClose,
  onConnected,
}) => {
  const [connectionString, setConnectionString] = useState(
    "postgresql://postgres:User@123@localhost:5432/dfas_db"
  );
  const [dbStatus, setDbStatus] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);
  const [copiedSql, setCopiedSql] = useState(false);
  const [sqlContent, setSqlContent] = useState("");
  const [activeTab, setActiveTab] = useState<"connect" | "sql" | "guide">("connect");

  const checkStatus = async () => {
    try {
      const res = await fetch("/api/db/status");
      const data = await res.json();
      setDbStatus(data);
      if (data.rawConnectionString) {
        setConnectionString(data.rawConnectionString);
      }
    } catch (err) {
      console.error("Failed to fetch DB status:", err);
    }
  };

  const fetchSql = async () => {
    try {
      const res = await fetch("/api/db/schema-sql");
      const text = await res.text();
      setSqlContent(text);
    } catch (err) {
      console.error("Failed to fetch SQL:", err);
    }
  };

  useEffect(() => {
    if (isOpen) {
      checkStatus();
      fetchSql();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleTestConnection = async () => {
    setLoading(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/db/test-connection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ connectionString }),
      });
      const data = await res.json();
      setTestResult(data);
    } catch (err: any) {
      setTestResult({
        success: false,
        error: `Network error: ${err.message}`,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleConnectAndInit = async () => {
    setLoading(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/db/connect-and-init", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ connectionString, runSchemaScript: true }),
      });
      const data = await res.json();
      if (data.success) {
        setTestResult({
          success: true,
          message: "Connected to Desktop PostgreSQL and initialized schema!",
        });
        checkStatus();
        if (onConnected) onConnected();
      } else {
        setTestResult({
          success: false,
          error: data.error || "Failed to connect",
        });
      }
    } catch (err: any) {
      setTestResult({
        success: false,
        error: `Error connecting: ${err.message}`,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(sqlContent);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  const handleDownloadSql = () => {
    const element = document.createElement("a");
    const file = new Blob([sqlContent], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = "schema.sql";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-400">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                Desktop PostgreSQL Database Connection
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-mono">
                  PostgreSQL 13+
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Connect directly to your local or remote desktop PostgreSQL database instance
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current Status Banner */}
        <div className="px-6 py-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-400">Connection Status:</span>
            {dbStatus?.isConnected ? (
              <span className="flex items-center gap-1.5 font-medium text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-md border border-emerald-500/20">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Connected to Desktop PostgreSQL ({dbStatus?.databaseName || "Active"})
              </span>
            ) : (
              <span className="flex items-center gap-1.5 font-medium text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-md border border-amber-500/20">
                <AlertTriangle className="w-3.5 h-3.5" />
                In-Memory Mock Mode (Connect Desktop PostgreSQL Below)
              </span>
            )}
          </div>
          <button
            onClick={checkStatus}
            className="flex items-center gap-1 text-slate-400 hover:text-white transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-950/30 px-6">
          <button
            onClick={() => setActiveTab("connect")}
            className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === "connect"
                ? "border-blue-500 text-blue-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Server className="w-4 h-4" />
            Database Connection
          </button>
          <button
            onClick={() => setActiveTab("guide")}
            className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === "guide"
                ? "border-blue-500 text-blue-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Zap className="w-4 h-4" />
            Setup Guide
          </button>
          <button
            onClick={() => setActiveTab("sql")}
            className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === "sql"
                ? "border-blue-500 text-blue-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Terminal className="w-4 h-4" />
            View schema.sql
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {activeTab === "connect" && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Desktop PostgreSQL Connection String (DATABASE_URL)
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={connectionString}
                    onChange={(e) => setConnectionString(e.target.value)}
                    placeholder="postgresql://username:password@localhost:5432/ics_db"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-100 font-mono focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-slate-400">
                  Example formats: <code className="text-slate-300 font-mono">postgresql://postgres:password@localhost:5432/ics_db</code> or <code className="text-slate-300 font-mono">postgresql://postgres:password@192.168.1.100:5432/ics_db</code>
                </p>
              </div>

              {testResult && (
                <div
                  className={`p-4 rounded-xl border text-xs space-y-1 ${
                    testResult.success
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                      : "bg-rose-500/10 border-rose-500/30 text-rose-300"
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold text-sm">
                    {testResult.success ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        Connection Successful
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-4 h-4 text-rose-400" />
                        Connection Error
                      </>
                    )}
                  </div>
                  <p>{testResult.message || testResult.error}</p>
                  {testResult.version && (
                    <p className="text-[11px] font-mono opacity-80">{testResult.version}</p>
                  )}
                  {testResult.details && (
                    <p className="text-[11px] opacity-80 mt-1">{testResult.details}</p>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleTestConnection}
                  disabled={loading || !connectionString.trim()}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-white font-medium py-2.5 px-4 rounded-xl border border-slate-700 transition-all flex items-center justify-center gap-2 text-xs disabled:opacity-50"
                >
                  {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Server className="w-4 h-4" />}
                  Test Connection Only
                </button>

                <button
                  type="button"
                  onClick={handleConnectAndInit}
                  disabled={loading || !connectionString.trim()}
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-2.5 px-4 rounded-xl shadow-lg shadow-blue-600/20 transition-all flex items-center justify-center gap-2 text-xs disabled:opacity-50"
                >
                  {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                  Connect & Execute schema.sql
                </button>
              </div>

              <div className="border-t border-slate-800 pt-4 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-semibold text-white">Need schema SQL file?</h4>
                  <p className="text-[11px] text-slate-400">Download the complete database DDL to execute manually in pgAdmin / psql</p>
                </div>
                <button
                  onClick={handleDownloadSql}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg border border-slate-700 text-xs flex items-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download schema.sql
                </button>
              </div>
            </div>
          )}

          {activeTab === "guide" && (
            <div className="space-y-4 text-xs text-slate-300">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px]">1</span>
                  Create Database in pgAdmin 4
                </h3>
                <p>Open <b>pgAdmin 4</b> on your computer, right-click <b>Databases</b> in the left sidebar tree, and select <b>Create &gt; Database...</b></p>
                <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 font-mono text-[11px] text-slate-200">
                  Database name: <span className="text-emerald-400 font-bold">dfas_db</span> (or <span className="text-emerald-400 font-bold">ics_db</span>)
                </div>
                <p>Click <b>Save</b> to create the database.</p>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px]">2</span>
                  Execute schema.sql via pgAdmin Query Tool
                </h3>
                <p>1. In pgAdmin, right-click your newly created database (<code className="text-emerald-400 font-mono">dfas_db</code>) and click <b>Query Tool</b>.</p>
                <p>2. Switch to the <b>"View schema.sql"</b> tab above and click <b>Copy SQL</b> (or <b>Download File</b>).</p>
                <p>3. Paste the entire SQL script into the pgAdmin Query Tool editor and press <b>F5</b> (or click the Play/Execute button).</p>
                <p className="text-emerald-400">All tables (<code className="font-mono text-emerald-300">users</code>, <code className="font-mono text-emerald-300">visa_records</code>, <code className="font-mono text-emerald-300">eoid_records</code>, <code className="font-mono text-emerald-300">residence_records</code>, <code className="font-mono text-emerald-300">etd_records</code>, <code className="font-mono text-emerald-300">eritrean_records</code>, <code className="font-mono text-emerald-300">alien_passport_records</code>, <code className="font-mono text-emerald-300">audit_logs</code>, <code className="font-mono text-emerald-300">record_attachments</code>) will be created with primary keys and indexes.</p>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px]">3</span>
                  Connect This Application
                </h3>
                <p>Switch to the <b>Database Connection</b> tab above, enter your PostgreSQL connection string:</p>
                <pre className="bg-slate-900 p-3 rounded-lg border border-slate-800 text-blue-300 font-mono overflow-x-auto text-[11px]">
                  postgresql://postgres:YOUR_PASSWORD@localhost:5432/dfas_db
                </pre>
                <p>Click <b>"Connect & Execute schema.sql"</b> or <b>"Test Connection Only"</b>.</p>
                <p className="text-emerald-400">All records created, edited, searched, or archived in the web app will sync in real-time with your PostgreSQL tables visible in pgAdmin!</p>
              </div>
            </div>
          )}

          {activeTab === "sql" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-mono">schema.sql DDL Script</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopySql}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg border border-slate-700 text-xs flex items-center gap-1.5 transition-colors"
                  >
                    {copiedSql ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedSql ? "Copied!" : "Copy SQL"}
                  </button>
                  <button
                    onClick={handleDownloadSql}
                    className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download File
                  </button>
                </div>
              </div>
              <textarea
                value={sqlContent}
                readOnly
                className="w-full h-80 bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs font-mono text-emerald-400 focus:outline-none resize-none"
              />
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span>Immigration and Citizenship Services (ICS) System</span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
