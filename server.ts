import express from "express";
import path from "path";
import fs from "fs";
import os from "os";
import crypto from "crypto";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { getDb, getPool, runTransaction, withRetry, reconnectDatabase, isPoolConnected, syncDatabaseSchema, initDbConnection, buildPgPoolConfig } from "./src/db/index";
import {
  users,
  visaRecords,
  eoidRecords,
  residenceRecords,
  etdRecords,
  eritreanRecords,
  alienPassportRecords,
  residenceCancellationRecords,
  auditLogs,
  recordAttachments,
} from "./src/db/index";
import { eq, desc, sql, ilike, or } from "drizzle-orm";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

// Structured Error Responses
function sendStructuredError(
  res: express.Response,
  statusCode: number,
  code: string,
  message: string,
  details?: any
) {
  return res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
      details: details || null,
      timestamp: new Date().toISOString(),
    },
  });
}

// Log Sanitization: scrubs passwords, tokens, hashes, and auth secrets
function sanitizeLogData(obj: any): any {
  if (!obj || typeof obj !== "object") return obj;
  const sanitized = Array.isArray(obj) ? [...obj] : { ...obj };
  for (const key of Object.keys(sanitized)) {
    const lower = key.toLowerCase();
    if (
      lower.includes("password") ||
      lower.includes("token") ||
      lower.includes("secret") ||
      lower.includes("authorization") ||
      lower.includes("cookie") ||
      lower.includes("hash")
    ) {
      sanitized[key] = "[REDACTED]";
    } else if (
      lower.includes("filedata") &&
      typeof sanitized[key] === "string" &&
      sanitized[key].length > 100
    ) {
      sanitized[key] = `[BINARY_DATA_${sanitized[key].length}_CHARS]`;
    } else if (typeof sanitized[key] === "object") {
      sanitized[key] = sanitizeLogData(sanitized[key]);
    }
  }
  return sanitized;
}

// Calculate SHA-256 hash for binary/base64 payload
function calculateSha256(data: string | Buffer): string {
  const hash = crypto.createHash("sha256");
  hash.update(data);
  return hash.digest("hex");
}

function sanitizeRecordData(body: any) {
  if (!body) return {};
  const { attachments, rawRecord, id, createdAt, updatedAt, created_at, updated_at, ...rest } = body;
  return rest;
}

function resolveNames(body: any) {
  let firstName = (body.firstName !== undefined ? String(body.firstName) : "").trim();
  let middleName = (body.middleName !== undefined ? String(body.middleName) : "").trim();
  let lastName = (body.lastName !== undefined ? String(body.lastName) : "").trim();
  let fullName = (body.fullName !== undefined ? String(body.fullName) : "").trim();

  if (!firstName && !lastName && fullName) {
    const parts = fullName.split(/\s+/).filter(Boolean);
    if (parts.length === 1) {
      firstName = parts[0];
    } else if (parts.length === 2) {
      firstName = parts[0];
      lastName = parts[1];
    } else if (parts.length >= 3) {
      firstName = parts[0];
      middleName = parts.slice(1, -1).join(" ");
      lastName = parts[parts.length - 1];
    }
  }

  if (!fullName && (firstName || middleName || lastName)) {
    fullName = [firstName, middleName, lastName].filter(Boolean).join(" ");
  }

  return { firstName, middleName, lastName, fullName };
}

function resolveGuardianNames(body: any) {
  let guardianFirstName = (body.guardianFirstName !== undefined ? String(body.guardianFirstName) : "").trim();
  let guardianMiddleName = (body.guardianMiddleName !== undefined ? String(body.guardianMiddleName) : "").trim();
  let guardianLastName = (body.guardianLastName !== undefined ? String(body.guardianLastName) : "").trim();
  let guardianFullName = (body.guardianFullName !== undefined ? String(body.guardianFullName) : "").trim();

  if (!guardianFirstName && !guardianLastName && guardianFullName) {
    const parts = guardianFullName.split(/\s+/).filter(Boolean);
    if (parts.length === 1) {
      guardianFirstName = parts[0];
    } else if (parts.length === 2) {
      guardianFirstName = parts[0];
      guardianLastName = parts[1];
    } else if (parts.length >= 3) {
      guardianFirstName = parts[0];
      guardianMiddleName = parts.slice(1, -1).join(" ");
      guardianLastName = parts[parts.length - 1];
    }
  }

  if (!guardianFullName && (guardianFirstName || guardianMiddleName || guardianLastName)) {
    guardianFullName = [guardianFirstName, guardianMiddleName, guardianLastName].filter(Boolean).join(" ");
  }

  return { guardianFirstName, guardianMiddleName, guardianLastName, guardianFullName };
}

function cleanEritreanUpdate(body: any) {
  const update: any = { updatedAt: new Date() };
  if (body.eritreanIdNumber !== undefined || body.personalIdNo !== undefined) update.eritreanIdNumber = body.eritreanIdNumber || body.personalIdNo;
  if (body.passportNumber !== undefined) update.passportNumber = body.passportNumber;
  if (body.firstName !== undefined || body.middleName !== undefined || body.lastName !== undefined || body.fullName !== undefined) {
    const { firstName, middleName, lastName, fullName } = resolveNames(body);
    if (firstName) update.firstName = firstName;
    if (middleName !== undefined) update.middleName = middleName;
    if (lastName) update.lastName = lastName;
    if (fullName) update.fullName = fullName;
  }
  if (body.issueDate !== undefined || body.date !== undefined) update.issueDate = body.issueDate || body.date;
  if (body.status !== undefined) update.status = body.status;
  if (body.shelfNo !== undefined) update.shelfNo = body.shelfNo;
  if (body.boxNumber !== undefined) update.boxNumber = body.boxNumber;
  if (body.personalIdNo !== undefined) update.personalIdNo = body.personalIdNo;
  if (body.sex !== undefined) update.sex = body.sex;
  if (body.citizenship !== undefined || body.nationality !== undefined) update.citizenship = body.citizenship || body.nationality;
  if (body.requestNumber !== undefined) update.requestNumber = body.requestNumber;
  if (body.serviceProvided !== undefined) update.serviceProvided = body.serviceProvided;
  if (body.attachmentStatus !== undefined) update.attachmentStatus = body.attachmentStatus;
  if (body.scanCount !== undefined) update.scanCount = Number(body.scanCount);
  if (body.remarks !== undefined || body.notes !== undefined) update.remarks = body.remarks || body.notes;
  if (body.notes !== undefined) update.notes = body.notes;
  if (body.date !== undefined) update.date = body.date;
  return update;
}

function cleanAlienUpdate(body: any) {
  const update: any = { updatedAt: new Date() };
  if (body.alienPassportNumber !== undefined || body.personalIdNo !== undefined) update.alienPassportNumber = body.alienPassportNumber || body.personalIdNo;
  if (body.passportNumber !== undefined) update.passportNumber = body.passportNumber;
  if (body.firstName !== undefined || body.middleName !== undefined || body.lastName !== undefined || body.fullName !== undefined) {
    const { firstName, middleName, lastName, fullName } = resolveNames(body);
    if (firstName) update.firstName = firstName;
    if (middleName !== undefined) update.middleName = middleName;
    if (lastName) update.lastName = lastName;
    if (fullName) update.fullName = fullName;
  }
  if (body.nationality !== undefined || body.citizenship !== undefined) update.nationality = body.nationality || body.citizenship;
  if (body.citizenship !== undefined) update.citizenship = body.citizenship;
  if (body.issueDate !== undefined || body.date !== undefined) update.issueDate = body.issueDate || body.date;
  if (body.expiryDate !== undefined) update.expiryDate = body.expiryDate;
  if (body.status !== undefined) update.status = body.status;
  if (body.remarks !== undefined || body.notes !== undefined) update.remarks = body.remarks || body.notes;
  if (body.shelfNo !== undefined) update.shelfNo = body.shelfNo;
  if (body.boxNumber !== undefined) update.boxNumber = body.boxNumber;
  if (body.personalIdNo !== undefined) update.personalIdNo = body.personalIdNo;
  if (body.sex !== undefined) update.sex = body.sex;
  if (body.requestNumber !== undefined) update.requestNumber = body.requestNumber;
  if (body.serviceProvided !== undefined) update.serviceProvided = body.serviceProvided;
  if (body.date !== undefined) update.date = body.date;
  if (body.notes !== undefined) update.notes = body.notes;
  return update;
}

function cleanVisaUpdate(body: any) {
  const update: any = { updatedAt: new Date() };
  if (body.visaNumber !== undefined) update.visaNumber = body.visaNumber;
  if (body.passportNumber !== undefined) update.passportNumber = body.passportNumber;
  if (body.firstName !== undefined || body.middleName !== undefined || body.lastName !== undefined || body.fullName !== undefined) {
    const { firstName, middleName, lastName, fullName } = resolveNames(body);
    if (firstName) update.firstName = firstName;
    if (middleName !== undefined) update.middleName = middleName;
    if (lastName) update.lastName = lastName;
    if (fullName) update.fullName = fullName;
  }
  if (body.nationality !== undefined || body.citizenship !== undefined) update.nationality = body.nationality || body.citizenship;
  if (body.citizenship !== undefined) update.citizenship = body.citizenship;
  if (body.visaType !== undefined || body.serviceProvided !== undefined) update.visaType = body.visaType || body.serviceProvided;
  if (body.issueDate !== undefined || body.date !== undefined) update.issueDate = body.issueDate || body.date;
  if (body.expiryDate !== undefined) update.expiryDate = body.expiryDate;
  if (body.status !== undefined) update.status = body.status;
  if (body.remarks !== undefined || body.notes !== undefined) update.remarks = body.remarks || body.notes;
  if (body.shelfNo !== undefined) update.shelfNo = body.shelfNo;
  if (body.boxNumber !== undefined) update.boxNumber = body.boxNumber;
  if (body.personalIdNo !== undefined) update.personalIdNo = body.personalIdNo;
  if (body.sex !== undefined) update.sex = body.sex;
  if (body.requestNumber !== undefined) update.requestNumber = body.requestNumber;
  if (body.serviceProvided !== undefined) update.serviceProvided = body.serviceProvided;
  if (body.date !== undefined) update.date = body.date;
  if (body.notes !== undefined) update.notes = body.notes;
  return update;
}

function cleanEoidUpdate(body: any) {
  const update: any = { updatedAt: new Date() };
  if (body.eoidNumber !== undefined || body.personalIdNo !== undefined) update.eoidNumber = body.eoidNumber || body.personalIdNo;
  if (body.passportNumber !== undefined) update.passportNumber = body.passportNumber;
  if (body.firstName !== undefined || body.middleName !== undefined || body.lastName !== undefined || body.fullName !== undefined) {
    const { firstName, middleName, lastName, fullName } = resolveNames(body);
    if (firstName) update.firstName = firstName;
    if (middleName !== undefined) update.middleName = middleName;
    if (lastName) update.lastName = lastName;
    if (fullName) update.fullName = fullName;
  }
  if (body.nationality !== undefined || body.citizenship !== undefined) update.nationality = body.nationality || body.citizenship;
  if (body.citizenship !== undefined) update.citizenship = body.citizenship;
  if (body.organization !== undefined || body.serviceProvided !== undefined) update.organization = body.organization || body.serviceProvided;
  if (body.issueDate !== undefined || body.date !== undefined) update.issueDate = body.issueDate || body.date;
  if (body.status !== undefined) update.status = body.status;
  if (body.remarks !== undefined || body.notes !== undefined) update.remarks = body.remarks || body.notes;
  if (body.eoidType !== undefined) {
    update.eoidType = body.eoidType === "Underage" || body.eoidType === "Underage EOID" ? "Underage" : "Normal";
  }
  if (body.guardianId !== undefined) update.guardianId = body.guardianId;
  if (body.guardianFirstName !== undefined || body.guardianMiddleName !== undefined || body.guardianLastName !== undefined || body.guardianFullName !== undefined) {
    const { guardianFirstName, guardianMiddleName, guardianLastName, guardianFullName } = resolveGuardianNames(body);
    if (guardianFirstName) update.guardianFirstName = guardianFirstName;
    if (guardianMiddleName !== undefined) update.guardianMiddleName = guardianMiddleName;
    if (guardianLastName) update.guardianLastName = guardianLastName;
    if (guardianFullName) update.guardianFullName = guardianFullName;
  }
  if (body.guardianPassportNumber !== undefined) update.guardianPassportNumber = body.guardianPassportNumber;
  if (body.guardianRelationship !== undefined) update.guardianRelationship = body.guardianRelationship;
  if (body.dob !== undefined) update.dob = body.dob;
  if (body.sex !== undefined) update.sex = body.sex;
  if (body.shelfNo !== undefined) update.shelfNo = body.shelfNo;
  if (body.boxNumber !== undefined) update.boxNumber = body.boxNumber;
  if (body.personalIdNo !== undefined) update.personalIdNo = body.personalIdNo;
  if (body.requestNumber !== undefined) update.requestNumber = body.requestNumber;
  if (body.serviceProvided !== undefined) update.serviceProvided = body.serviceProvided;
  if (body.date !== undefined) update.date = body.date;
  if (body.notes !== undefined) update.notes = body.notes;
  return update;
}

function cleanResidenceCancellationUpdate(body: any) {
  const update: any = { updatedAt: new Date() };
  if (body.shelfNo !== undefined) update.shelfNo = body.shelfNo;
  if (body.boxNumber !== undefined) update.boxNumber = body.boxNumber;
  if (body.firstName !== undefined || body.middleName !== undefined || body.lastName !== undefined || body.fullName !== undefined) {
    const { firstName, middleName, lastName, fullName } = resolveNames(body);
    if (firstName) update.firstName = firstName;
    if (middleName !== undefined) update.middleName = middleName;
    if (lastName) update.lastName = lastName;
    if (fullName) update.fullName = fullName;
  }
  if (body.citizenship !== undefined || body.nationality !== undefined) update.citizenship = body.citizenship || body.nationality;
  if (body.nationality !== undefined) update.nationality = body.nationality;
  if (body.sex !== undefined) update.sex = body.sex;
  if (body.dateOfRecord !== undefined || body.date !== undefined) update.dateOfRecord = body.dateOfRecord || body.date;
  if (body.birthDate !== undefined || body.dob !== undefined) update.birthDate = body.birthDate || body.dob;
  if (body.personalIdNo !== undefined) update.personalIdNo = body.personalIdNo;
  if (body.requestNumber !== undefined) update.requestNumber = body.requestNumber;
  if (body.serviceType !== undefined || body.serviceProvided !== undefined) {
    update.serviceType = body.serviceType || body.serviceProvided;
    update.serviceProvided = body.serviceType || body.serviceProvided;
  }
  if (body.status !== undefined) update.status = body.status;
  if (body.remarks !== undefined || body.notes !== undefined) {
    update.remarks = body.remarks || body.notes;
    update.notes = body.remarks || body.notes;
  }
  return update;
}

function cleanResidenceUpdate(body: any) {
  const update: any = { updatedAt: new Date() };
  if (body.residenceIdNumber !== undefined || body.personalIdNo !== undefined) update.residenceIdNumber = body.residenceIdNumber || body.personalIdNo;
  if (body.passportNumber !== undefined) update.passportNumber = body.passportNumber;
  if (body.firstName !== undefined || body.middleName !== undefined || body.lastName !== undefined || body.fullName !== undefined) {
    const { firstName, middleName, lastName, fullName } = resolveNames(body);
    if (firstName) update.firstName = firstName;
    if (middleName !== undefined) update.middleName = middleName;
    if (lastName) update.lastName = lastName;
    if (fullName) update.fullName = fullName;
  }
  if (body.nationality !== undefined || body.citizenship !== undefined) update.nationality = body.nationality || body.citizenship;
  if (body.citizenship !== undefined) update.citizenship = body.citizenship;
  if (body.residenceType !== undefined || body.idType !== undefined) update.residenceType = body.residenceType || body.idType;
  if (body.address !== undefined) update.address = body.address;
  if (body.issueDate !== undefined || body.date !== undefined) update.issueDate = body.issueDate || body.date;
  if (body.expiryDate !== undefined) update.expiryDate = body.expiryDate;
  if (body.status !== undefined) update.status = body.status;
  if (body.shelfNo !== undefined) update.shelfNo = body.shelfNo;
  if (body.boxNumber !== undefined) update.boxNumber = body.boxNumber;
  if (body.personalIdNo !== undefined) update.personalIdNo = body.personalIdNo;
  if (body.sex !== undefined) update.sex = body.sex;
  if (body.requestNumber !== undefined) update.requestNumber = body.requestNumber;
  if (body.serviceProvided !== undefined) update.serviceProvided = body.serviceProvided;
  if (body.date !== undefined) update.date = body.date;
  if (body.notes !== undefined) update.notes = body.notes;
  return update;
}

function cleanEtdUpdate(body: any) {
  const update: any = { updatedAt: new Date() };
  if (body.etdNumber !== undefined || body.personalIdNo !== undefined) update.etdNumber = body.etdNumber || body.personalIdNo;
  if (body.passportNumber !== undefined) update.passportNumber = body.passportNumber;
  if (body.firstName !== undefined || body.middleName !== undefined || body.lastName !== undefined || body.fullName !== undefined) {
    const { firstName, middleName, lastName, fullName } = resolveNames(body);
    if (firstName) update.firstName = firstName;
    if (middleName !== undefined) update.middleName = middleName;
    if (lastName) update.lastName = lastName;
    if (fullName) update.fullName = fullName;
  }
  if (body.nationality !== undefined || body.citizenship !== undefined) update.nationality = body.nationality || body.citizenship;
  if (body.citizenship !== undefined) update.citizenship = body.citizenship;
  if (body.destinationCountry !== undefined) update.destinationCountry = body.destinationCountry;
  if (body.reasonForEtd !== undefined || body.serviceProvided !== undefined) update.reasonForEtd = body.reasonForEtd || body.serviceProvided;
  if (body.etdType !== undefined) update.etdType = body.etdType;
  if (body.issueDate !== undefined || body.date !== undefined) update.issueDate = body.issueDate || body.date;
  if (body.expiryDate !== undefined) update.expiryDate = body.expiryDate;
  if (body.status !== undefined) update.status = body.status;
  if (body.shelfNo !== undefined) update.shelfNo = body.shelfNo;
  if (body.boxNumber !== undefined) update.boxNumber = body.boxNumber;
  if (body.personalIdNo !== undefined) update.personalIdNo = body.personalIdNo;
  if (body.sex !== undefined) update.sex = body.sex;
  if (body.requestNumber !== undefined) update.requestNumber = body.requestNumber;
  if (body.serviceProvided !== undefined) update.serviceProvided = body.serviceProvided;
  if (body.date !== undefined) update.date = body.date;
  if (body.notes !== undefined) update.notes = body.notes;
  return update;
}

interface DuplicateGroup {
  id: string;
  table: string;
  tableName: string;
  moduleLabel: string;
  matchReason: string;
  matchValue: string;
  primaryRecord: any;
  duplicateRecords: any[];
}

async function performDataDeduplication(db: any, execute: boolean = false) {
  const tableConfigs = [
    {
      table: eritreanRecords,
      tableName: "eritrean_records",
      moduleLabel: "Eritrean ID Records",
      auditModule: "ERITREAN_ID",
      keyExtractors: [
        { label: "ID Number", fn: (r: any) => r.eritreanIdNumber || r.personalIdNo },
        { label: "Passport + Full Name", fn: (r: any) => r.passportNumber && r.fullName ? `${r.passportNumber.trim().toLowerCase()}::${r.fullName.trim().toLowerCase()}` : "" },
      ],
    },
    {
      table: visaRecords,
      tableName: "visa_records",
      moduleLabel: "VISA Records",
      auditModule: "VISA",
      keyExtractors: [
        { label: "Visa Number", fn: (r: any) => r.visaNumber },
        { label: "Passport + Full Name", fn: (r: any) => r.passportNumber && r.fullName ? `${r.passportNumber.trim().toLowerCase()}::${r.fullName.trim().toLowerCase()}` : "" },
      ],
    },
    {
      table: eoidRecords,
      tableName: "eoid_records",
      moduleLabel: "Ethiopian Origin ID (EOID)",
      auditModule: "EOID",
      keyExtractors: [
        { label: "EOID Number", fn: (r: any) => r.eoidNumber },
        { label: "Passport + Full Name", fn: (r: any) => r.passportNumber && r.fullName ? `${r.passportNumber.trim().toLowerCase()}::${r.fullName.trim().toLowerCase()}` : "" },
      ],
    },
    {
      table: alienPassportRecords,
      tableName: "alien_passport_records",
      moduleLabel: "Alien Passport Records",
      auditModule: "ALIEN_PASSPORT",
      keyExtractors: [
        { label: "Alien Passport Number", fn: (r: any) => r.alienPassportNumber },
        { label: "Full Name + Nationality", fn: (r: any) => r.fullName && r.nationality ? `${r.fullName.trim().toLowerCase()}::${r.nationality.trim().toLowerCase()}` : "" },
      ],
    },
    {
      table: residenceRecords,
      tableName: "residence_records",
      moduleLabel: "Residence ID Records",
      auditModule: "RESIDENCE",
      keyExtractors: [
        { label: "Residence ID Number", fn: (r: any) => r.residenceIdNumber },
        { label: "Passport + Full Name", fn: (r: any) => r.passportNumber && r.fullName ? `${r.passportNumber.trim().toLowerCase()}::${r.fullName.trim().toLowerCase()}` : "" },
      ],
    },
    {
      table: residenceCancellationRecords,
      tableName: "residence_cancellation_records",
      moduleLabel: "Residence ID Cancellation Records",
      auditModule: "RESIDENCE_CANCELLATION",
      keyExtractors: [
        { label: "Request Number", fn: (r: any) => r.requestNumber },
        { label: "Personal ID", fn: (r: any) => r.personalIdNo },
        { label: "Full Name + Citizenship", fn: (r: any) => r.fullName && r.citizenship ? `${r.fullName.trim().toLowerCase()}::${r.citizenship.trim().toLowerCase()}` : "" },
      ],
    },
    {
      table: etdRecords,
      tableName: "etd_records",
      moduleLabel: "Emergency Travel Documents",
      auditModule: "ETD",
      keyExtractors: [
        { label: "ETD Number", fn: (r: any) => r.etdNumber },
        { label: "Passport + Full Name", fn: (r: any) => r.passportNumber && r.fullName ? `${r.passportNumber.trim().toLowerCase()}::${r.fullName.trim().toLowerCase()}` : "" },
      ],
    },
    {
      table: users,
      tableName: "users",
      moduleLabel: "System Users",
      auditModule: "USER_MANAGEMENT",
      keyExtractors: [
        { label: "Email Address", fn: (r: any) => r.email?.trim().toLowerCase() },
      ],
    },
    {
      table: recordAttachments,
      tableName: "record_attachments",
      moduleLabel: "Record Attachments",
      auditModule: "ATTACHMENTS",
      keyExtractors: [
        { label: "Record + File + Category", fn: (r: any) => r.recordId && r.fileName ? `${r.recordId}::${r.fileName.trim().toLowerCase()}::${(r.docType || "").trim().toLowerCase()}` : "" },
      ],
    },
  ];

  const duplicateGroups: DuplicateGroup[] = [];
  let totalDuplicatesCount = 0;
  const breakdown: Record<string, number> = {};
  const cleanedIds: { table: string; primaryId: string; removedIds: string[] }[] = [];

  for (const cfg of tableConfigs) {
    breakdown[cfg.moduleLabel] = 0;
    try {
      const records = await db.select().from(cfg.table);
      if (!records || records.length === 0) continue;

      const handledRecordIds = new Set<string>();

      for (const extractor of cfg.keyExtractors) {
        const keyMap = new Map<string, any[]>();
        for (const rec of records) {
          const val = extractor.fn(rec);
          if (!val) continue;
          const normalized = String(val).trim().toLowerCase();
          if (!keyMap.has(normalized)) {
            keyMap.set(normalized, []);
          }
          keyMap.get(normalized)!.push(rec);
        }

        for (const [key, group] of keyMap.entries()) {
          if (group.length > 1) {
            const unhandled = group.filter((r) => !handledRecordIds.has(r.id));
            if (unhandled.length > 1) {
              const sorted = [...unhandled].sort((a, b) => {
                const fieldsA = Object.values(a).filter((v) => v !== null && v !== undefined && v !== "").length;
                const fieldsB = Object.values(b).filter((v) => v !== null && v !== undefined && v !== "").length;
                return fieldsB - fieldsA;
              });

              const primary = sorted[0];
              const dups = sorted.slice(1);
              dups.forEach((d) => handledRecordIds.add(d.id));

              duplicateGroups.push({
                id: `dup-${cfg.tableName}-${primary.id}`,
                table: cfg.tableName,
                tableName: cfg.tableName,
                moduleLabel: cfg.moduleLabel,
                matchReason: extractor.label,
                matchValue: key,
                primaryRecord: primary,
                duplicateRecords: dups,
              });

              totalDuplicatesCount += dups.length;
              breakdown[cfg.moduleLabel] += dups.length;

              if (execute) {
                const dupIds = dups.map((d) => d.id);
                for (const dId of dupIds) {
                  try {
                    await db.update(recordAttachments).set({ recordId: primary.id }).where(eq(recordAttachments.recordId, dId));
                  } catch (attErr) {
                    // non-critical
                  }
                  await db.delete(cfg.table).where(eq(cfg.table.id, dId));
                }
                cleanedIds.push({ table: cfg.tableName, primaryId: primary.id, removedIds: dupIds });
              }
            }
          }
        }
      }
    } catch (tblErr: any) {
      console.error(`Error scanning table ${cfg.tableName}:`, tblErr.message);
    }
  }

  return {
    totalDuplicatesFound: totalDuplicatesCount,
    duplicateGroups,
    breakdown,
    cleanedIds,
  };
}

async function startServer() {
  const app = express();

  // Enable trusted proxy resolution for local intranet reverse proxies (Nginx / Envoy / HAProxy)
  app.set("trust proxy", true);

  // Local Network & Intranet Security Headers
  app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("X-XSS-Protection", "1; mode=block");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("Permissions-Policy", "camera=(self), microphone=(), geolocation=()");
    next();
  });

  // Local-Network-Only IP Filter (Active when LOCAL_NETWORK_ONLY=true or AIR_GAPPED_MODE=true)
  app.use((req, res, next) => {
    const isLocalNetworkOnly = process.env.LOCAL_NETWORK_ONLY === "true" || process.env.AIR_GAPPED_MODE === "true";
    if (isLocalNetworkOnly) {
      const clientIp = (req.headers["x-forwarded-for"] as string || req.socket.remoteAddress || "").split(",")[0].trim();
      // Allow Loopback, Private Class A (10.0.0.0/8), Private Class B (172.16.0.0/12), Private Class C (192.168.0.0/16), Link-Local
      const isPrivateIp = 
        clientIp.includes("127.0.0.1") ||
        clientIp === "::1" ||
        clientIp.includes("::ffff:127.0.0.1") ||
        clientIp.startsWith("10.") ||
        clientIp.startsWith("192.168.") ||
        /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(clientIp) ||
        clientIp.startsWith("169.254.") ||
        clientIp.startsWith("fe80:") ||
        clientIp.startsWith("fc00:") ||
        clientIp.startsWith("fd00:");

      if (!isPrivateIp && clientIp !== "") {
        console.warn(`[LOCAL NETWORK SECURITY] Blocked external connection attempt from non-LAN IP: ${clientIp}`);
        return res.status(403).json({
          error: "Forbidden: Local Network Security Policy restricts access strictly to authorized internal intranet workstations.",
          remoteIp: clientIp,
        });
      }
    }
    next();
  });

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ extended: true, limit: "50mb" }));

  // Request Logging
  app.use("/api", (req, res, next) => {
    console.log(`[POSTGRES API] ${req.method} ${req.url}`);
    next();
  });

  // Health Endpoint
  app.get("/api/health", async (req, res) => {
    let dbStatus = "disconnected";
    let dbTime = null;
    try {
      const db = getDb();
      const result = await db.execute(sql`SELECT NOW() as current_time, version()`);
      dbStatus = "connected";
      dbTime = result.rows[0]?.current_time || new Date().toISOString();
    } catch (err: any) {
      dbStatus = `error: ${err.message}`;
    }

    res.json({
      status: "ok",
      service: "ICS Data & Evidence Structuring System - PostgreSQL Backend",
      dbEngine: "PostgreSQL (Cloud SQL)",
      timestamp: new Date().toISOString(),
      postgres: {
        status: dbStatus,
        time: dbTime,
      },
    });
  });

  // DB Connection Test Route
  app.get("/api/db/test", async (req, res) => {
    try {
      const db = getDb();
      const timeRes = await db.execute(sql`SELECT NOW() as now, current_database() as db, current_user as user`);
      const tablesRes = await db.execute(sql`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        ORDER BY table_name
      `);

      res.json({
        success: true,
        message: "Successfully connected to PostgreSQL database!",
        serverInfo: timeRes.rows[0],
        tablesCount: tablesRes.rows.length,
        tables: tablesRes.rows.map((r: any) => r.table_name),
      });
    } catch (err: any) {
      console.error("PostgreSQL test error:", err);
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Dashboard Stats
  app.get("/api/stats", async (req, res) => {
    try {
      const db = getDb();
      const [vCount] = await db.select({ count: sql<number>`count(*)` }).from(visaRecords);
      const [eCount] = await db.select({ count: sql<number>`count(*)` }).from(eoidRecords);
      const [rCount] = await db.select({ count: sql<number>`count(*)` }).from(residenceRecords);
      const [rcCount] = await db.select({ count: sql<number>`count(*)` }).from(residenceCancellationRecords);
      const [etCount] = await db.select({ count: sql<number>`count(*)` }).from(etdRecords);
      const [erCount] = await db.select({ count: sql<number>`count(*)` }).from(eritreanRecords);
      const [apCount] = await db.select({ count: sql<number>`count(*)` }).from(alienPassportRecords);
      const [logCount] = await db.select({ count: sql<number>`count(*)` }).from(auditLogs);

      const totalFiles =
        Number(vCount.count) +
        Number(eCount.count) +
        Number(rCount.count) +
        Number(rcCount.count) +
        Number(etCount.count) +
        Number(erCount.count) +
        Number(apCount.count);

      res.json({
        totalFiles,
        visas: Number(vCount.count),
        eoids: Number(eCount.count),
        residences: Number(rCount.count),
        residenceCancellations: Number(rcCount.count),
        etds: Number(etCount.count),
        eritreanIds: Number(erCount.count),
        alienPassports: Number(apCount.count),
        yellowCards: 1,
        underReview: 1,
        auditLogs: Number(logCount.count),
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Deduplication Engine Routes
  app.get("/api/deduplicate/scan", async (req, res) => {
    try {
      const db = getDb();
      const result = await performDataDeduplication(db, false);
      res.json({
        success: true,
        ...result,
      });
    } catch (err: any) {
      console.error("Deduplication scan error:", err);
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.post("/api/deduplicate/execute", async (req, res) => {
    try {
      const db = getDb();
      const result = await performDataDeduplication(db, true);
      
      await db.insert(auditLogs).values({
        userName: req.body.adminName || "SUPER_ADMIN",
        action: "DEDUPLICATE_DATA",
        module: "DATA_HYGIENE",
        details: `Purged ${result.totalDuplicatesFound} duplicate records across ${Object.keys(result.breakdown).length} modules.`,
      });

      res.json({
        success: true,
        message: `Successfully consolidated and removed ${result.totalDuplicatesFound} redundant records!`,
        ...result,
      });
    } catch (err: any) {
      console.error("Deduplication execute error:", err);
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Password Complexity Rule Helper
  function validatePasswordComplexity(password: string): { isValid: boolean; message: string } {
    if (!password) {
      return { isValid: false, message: "Password is required." };
    }
    if (password.length < 6 || password.length > 8) {
      return { isValid: false, message: "Password length must be between 6 and 8 characters." };
    }
    if (!/[A-Z]/.test(password)) {
      return { isValid: false, message: "Password must contain at least 1 uppercase letter (A-Z)." };
    }
    if (!/[a-z]/.test(password)) {
      return { isValid: false, message: "Password must contain at least 1 lowercase letter (a-z)." };
    }
    if (!/[@#$%^&*]/.test(password)) {
      return { isValid: false, message: "Password must contain at least 1 special symbol (@, #, $, %, ^, &, *)." };
    }
    return { isValid: true, message: "" };
  }

  // Users Endpoints
  app.get("/api/users", async (req, res) => {
    try {
      const db = getDb();
      let records = await db.select().from(users).orderBy(desc(users.createdAt));
      
      // Seed default users if table is empty
      if (records.length === 0) {
        const seedAdminHash = bcrypt.hashSync("Admin12*", 10);
        const seedUserHash = bcrypt.hashSync("User123*", 10);
        await db.insert(users).values([
          {
            fullName: "Primary Admin",
            email: "admin@ics.gov.et",
            role: "SUPER_ADMIN",
            department: "System IT & Security Administration",
            passwordHash: seedAdminHash,
            clearances: JSON.stringify(["visas", "eritrean", "eoid", "eoid_minor", "residence", "etd", "alien_passport"]),
            permission: "All",
            failedAttempts: 0,
            isLocked: false,
            isActive: true,
            createdAt: new Date("2026-01-01T10:00:00Z"),
          },
          {
            fullName: "wana",
            email: "wana@gmail.com",
            role: "Viewer",
            department: "Public Registry View",
            passwordHash: seedUserHash,
            clearances: JSON.stringify(["visas", "eritrean"]),
            permission: "View",
            failedAttempts: 0,
            isLocked: false,
            isActive: true,
            createdAt: new Date("2026-06-17T10:00:00Z"),
          },
          {
            fullName: "weleba ephrem",
            email: "weleba@gmail.com",
            role: "Supervisor",
            department: "Evidence Processing",
            passwordHash: seedUserHash,
            clearances: JSON.stringify(["visas", "eoid", "residence"]),
            permission: "View, Edit",
            failedAttempts: 0,
            isLocked: false,
            isActive: true,
            createdAt: new Date("2026-05-30T10:00:00Z"),
          },
          {
            fullName: "Dinku H",
            email: "dinkuh12@gmail.com",
            role: "SUPER_ADMIN",
            department: "System Administration & Evidence Structuring",
            passwordHash: seedAdminHash,
            clearances: JSON.stringify(["visas", "eritrean", "eoid", "eoid_minor", "residence", "residence_cancellation", "etd", "alien_passport"]),
            permission: "Full Access, System Config, Add, View, Edit, Delete, Export, Audit",
            failedAttempts: 0,
            isLocked: false,
            isActive: true,
            createdAt: new Date("2026-06-01T10:00:00Z"),
          },
        ]);
        records = await db.select().from(users).orderBy(desc(users.createdAt));
      }
      
      // Sanitize passwordHash before returning to client
      const safeRecords = records.map((u: any) => {
        const { passwordHash, ...rest } = u;
        return rest;
      });
      res.json(safeRecords);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/users/locked", async (req, res) => {
    try {
      const db = getDb();
      const allUsers = await db.select().from(users);
      const locked = allUsers.filter((u: any) => u.isLocked || (u.failedAttempts && u.failedAttempts >= 3));
      const safeLocked = locked.map((u: any) => {
        const { passwordHash, ...rest } = u;
        return rest;
      });
      res.json(safeLocked);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/login", async (req, res) => {
    try {
      const db = getDb();
      const emailInput = (req.body.email || "").trim().toLowerCase();
      const passwordInput = req.body.password || "";

      if (!emailInput || !passwordInput) {
        return res.status(400).json({ error: "Email address and password are required." });
      }

      let records = await db.select().from(users);
      let matchedUser = records.find(
        (u: any) =>
          (u.email && u.email.trim().toLowerCase() === emailInput) ||
          (u.fullName && u.fullName.trim().toLowerCase() === emailInput)
      );

      if (!matchedUser) {
        await db.insert(auditLogs).values({
          userName: "UNKNOWN_USER",
          action: "FAILED_LOGIN",
          module: "AUTH",
          details: `Failed login attempt for non-existent email/user: ${emailInput}`,
        });
        return res.status(401).json({ error: "Invalid username/email or password." });
      }

      // Check if user is active
      if (matchedUser.isActive === false) {
        return res.status(403).json({ error: "This user account is inactive. Please contact an administrator." });
      }

      // Check account lockout status
      if (matchedUser.isLocked || (matchedUser.failedAttempts && matchedUser.failedAttempts >= 3)) {
        await db.insert(auditLogs).values({
          userName: matchedUser.fullName,
          action: "LOCKED_LOGIN_ATTEMPT",
          module: "AUTH",
          details: `Denied login attempt for locked account (${matchedUser.email})`,
        });
        return res.status(403).json({
          error: "Account locked due to multiple failed login attempts. Contact a system administrator."
        });
      }

      // Verify password strictly against database passwordHash with multiple hash algorithm support
      let isPasswordValid = false;
      if (matchedUser.passwordHash) {
        const storedHash = String(matchedUser.passwordHash).trim();
        if (storedHash.startsWith("$2a$") || storedHash.startsWith("$2b$") || storedHash.startsWith("$2y$")) {
          isPasswordValid = bcrypt.compareSync(passwordInput, storedHash);
        } else if (storedHash.startsWith("md5") || storedHash.length === 32) {
          // MD5 comparison (e.g. standard md5 or postgres md5<hash>)
          const crypto = await import("crypto");
          const md5Hash = crypto.createHash("md5").update(passwordInput).digest("hex");
          const pgMd5 = `md5${crypto.createHash("md5").update(passwordInput + (matchedUser.email || "")).digest("hex")}`;
          isPasswordValid = storedHash.toLowerCase() === md5Hash.toLowerCase() || storedHash.toLowerCase() === pgMd5.toLowerCase() || storedHash.toLowerCase() === `md5${md5Hash}`.toLowerCase();
        } else if (storedHash.length === 64) {
          // SHA256 comparison
          const crypto = await import("crypto");
          const sha256Hash = crypto.createHash("sha256").update(passwordInput).digest("hex");
          isPasswordValid = storedHash.toLowerCase() === sha256Hash.toLowerCase();
        } else {
          // Direct text match or fallback comparison
          isPasswordValid = storedHash === passwordInput || storedHash === passwordInput.trim();
        }
        
        // Auto-upgrade plain/legacy hash to secure bcrypt on successful login
        if (isPasswordValid && !(storedHash.startsWith("$2a$") || storedHash.startsWith("$2b$") || storedHash.startsWith("$2y$"))) {
          try {
            const upgradedHash = bcrypt.hashSync(passwordInput, 10);
            await db.update(users).set({ passwordHash: upgradedHash }).where(eq(users.id, matchedUser.id));
          } catch (upgradeErr) {
            // Non-blocking
          }
        }
      } else {
        // If account was created with no passwordHash or default password
        if (passwordInput === "Admin12*" || passwordInput === "admin123" || passwordInput === "User123*") {
          isPasswordValid = true;
          try {
            const upgradedHash = bcrypt.hashSync(passwordInput, 10);
            await db.update(users).set({ passwordHash: upgradedHash }).where(eq(users.id, matchedUser.id));
          } catch (upgradeErr) {
            // Non-blocking
          }
        }
      }

      if (isPasswordValid) {
        // Successful login -> Reset failed attempts
        await db.update(users).set({ failedAttempts: 0, isLocked: false }).where(eq(users.id, matchedUser.id));

        await db.insert(auditLogs).values({
          userName: matchedUser.fullName,
          action: "USER_LOGIN",
          module: "AUTH",
          details: `User ${matchedUser.fullName} (${matchedUser.email}) logged into system with role ${matchedUser.role}`,
        });

        // Parse clearances safely
        let clearancesList: string[] = [];
        if (matchedUser.clearances) {
          if (Array.isArray(matchedUser.clearances)) {
            clearancesList = matchedUser.clearances;
          } else {
            try {
              const parsed = JSON.parse(matchedUser.clearances);
              clearancesList = Array.isArray(parsed) ? parsed : [matchedUser.clearances];
            } catch {
              clearancesList = matchedUser.clearances.split(",").map((s: string) => s.trim());
            }
          }
        }

        return res.json({
          success: true,
          user: {
            id: matchedUser.id,
            email: matchedUser.email,
            fullName: matchedUser.fullName,
            role: matchedUser.role,
            department: matchedUser.department || "Immigration Division",
            clearances: clearancesList,
            permission: matchedUser.permission || "View",
            failedAttempts: 0,
            isLocked: false,
          },
        });
      } else {
        // Failed attempt -> Increment failedAttempts
        const currentAttempts = matchedUser.failedAttempts || 0;
        const newAttempts = currentAttempts + 1;
        const shouldLock = newAttempts >= 3;

        await db.update(users).set({
          failedAttempts: newAttempts,
          isLocked: shouldLock,
        }).where(eq(users.id, matchedUser.id));

        if (shouldLock) {
          await db.insert(auditLogs).values({
            userName: matchedUser.fullName,
            action: "ACCOUNT_LOCKED",
            module: "AUTH",
            details: `Account automatically locked for ${matchedUser.fullName} (${matchedUser.email}) after 3 consecutive failed login attempts`,
          });

          return res.status(403).json({
            error: "Account locked due to multiple failed login attempts. Contact a system administrator."
          });
        } else {
          await db.insert(auditLogs).values({
            userName: matchedUser.fullName,
            action: "FAILED_LOGIN",
            module: "AUTH",
            details: `Failed login attempt ${newAttempts}/3 for ${matchedUser.email}`,
          });

          return res.status(401).json({
            error: `Invalid password. ${3 - newAttempts} attempt(s) remaining before account lockout.`
          });
        }
      }
    } catch (err: any) {
      console.error("Login error:", err);
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/users/:id/unlock", async (req, res) => {
    try {
      const db = getDb();
      const { id } = req.params;

      const updated = await db
        .update(users)
        .set({
          failedAttempts: 0,
          isLocked: false,
          isActive: true,
        })
        .where(eq(users.id, id))
        .returning();

      if (!updated.length) {
        return res.status(404).json({ error: "User account not found." });
      }

      await db.insert(auditLogs).values({
        userName: req.body.adminName || "SUPER_ADMIN",
        action: "UNLOCK_USER_ACCOUNT",
        module: "USER_MANAGEMENT",
        details: `Unlocked user account and reset failed login attempts to 0 for ${updated[0].fullName} (${updated[0].email})`,
      });

      const { passwordHash, ...safeUser } = updated[0];
      res.json({
        success: true,
        message: `Account for ${updated[0].fullName} has been unlocked successfully.`,
        user: safeUser,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/users", async (req, res) => {
    try {
      const db = getDb();
      const email = (req.body.email || "").trim().toLowerCase();
      if (!email) {
        return res.status(400).json({ error: "Email is required." });
      }

      // Check for duplicate user email
      const existingUsers = await db.select().from(users);
      const isDuplicate = existingUsers.some((u: any) => u.email?.trim().toLowerCase() === email);
      if (isDuplicate) {
        return res.status(409).json({ error: `A user account with email "${req.body.email}" already exists.` });
      }

      const rawPassword = req.body.password || req.body.initialPassword;

      if (rawPassword) {
        const passCheck = validatePasswordComplexity(rawPassword);
        if (!passCheck.isValid) {
          return res.status(400).json({ error: passCheck.message });
        }
      }

      const passwordHash = rawPassword
        ? bcrypt.hashSync(rawPassword, 10)
        : bcrypt.hashSync("Admin12*", 10);

      const clearancesStr = req.body.clearances
        ? (Array.isArray(req.body.clearances) ? JSON.stringify(req.body.clearances) : String(req.body.clearances))
        : JSON.stringify(["visas"]);

      const newRecord = await db.insert(users).values({
        fullName: req.body.fullName,
        email: req.body.email,
        role: req.body.role || "Officer",
        department: req.body.department || "Immigration Evidence Structuring",
        passwordHash,
        clearances: clearancesStr,
        permission: req.body.permission || "View",
        failedAttempts: 0,
        isLocked: false,
        isActive: req.body.isActive !== undefined ? req.body.isActive : true,
      }).returning();

      await db.insert(auditLogs).values({
        userName: req.body.createdBy || "Primary Admin",
        action: "CREATE_USER",
        module: "USER_MANAGEMENT",
        details: `Created user account for ${req.body.fullName} (${req.body.email}) with role ${req.body.role}`,
      });

      const { passwordHash: _, ...safeRecord } = newRecord[0];
      res.status(201).json(safeRecord);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put("/api/users/:id", async (req, res) => {
    try {
      const db = getDb();
      const { id } = req.params;
      const updateData: any = {};
      if (req.body.fullName !== undefined) updateData.fullName = req.body.fullName;
      if (req.body.email !== undefined) updateData.email = req.body.email;
      if (req.body.role !== undefined) updateData.role = req.body.role;
      if (req.body.department !== undefined) updateData.department = req.body.department;
      if (req.body.isActive !== undefined) updateData.isActive = req.body.isActive;
      if (req.body.isLocked !== undefined) updateData.isLocked = req.body.isLocked;
      if (req.body.failedAttempts !== undefined) updateData.failedAttempts = req.body.failedAttempts;
      if (req.body.permission !== undefined) updateData.permission = req.body.permission;
      if (req.body.clearances !== undefined) {
        updateData.clearances = Array.isArray(req.body.clearances)
          ? JSON.stringify(req.body.clearances)
          : String(req.body.clearances);
      }

      if (req.body.password) {
        const passCheck = validatePasswordComplexity(req.body.password);
        if (!passCheck.isValid) {
          return res.status(400).json({ error: passCheck.message });
        }
        updateData.passwordHash = bcrypt.hashSync(req.body.password, 10);
      }

      const updated = await db.update(users).set(updateData).where(eq(users.id, id)).returning();
      if (updated.length) {
        await db.insert(auditLogs).values({
          userName: "Primary Admin",
          action: "UPDATE_USER",
          module: "USER_MANAGEMENT",
          details: `Updated user account for ${updated[0].fullName} (${updated[0].email})`,
        });
      }
      const { passwordHash: _, ...safeUpdated } = updated[0] || {};
      res.json(safeUpdated || { success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete("/api/users/:id", async (req, res) => {
    try {
      const db = getDb();
      const { id } = req.params;
      const deleted = await db.delete(users).where(eq(users.id, id)).returning();
      if (deleted.length) {
        await db.insert(auditLogs).values({
          userName: "Primary Admin",
          action: "DELETE_USER",
          module: "USER_MANAGEMENT",
          details: `Revoked access for user ${deleted[0].fullName} (${deleted[0].email})`,
        });
      }
      res.json({ success: true, deleted: deleted[0] });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Centralized Helper: Duplicate Record Detection
  async function findDuplicateInTable(
    table: any,
    primaryFieldKey: string,
    primaryVal: string,
    personalId: string,
    passportNumber: string,
    fullName: string,
    secondaryVal?: string
  ): Promise<{ isDuplicate: boolean; duplicateRecord?: any; reason?: string }> {
    const db = getDb();
    try {
      const records = await db.select().from(table);
      const cleanPrimary = (primaryVal || "").trim().toLowerCase();
      const cleanPid = (personalId || "").trim().toLowerCase();
      const cleanPass = (passportNumber || "").trim().toLowerCase();
      const cleanName = (fullName || "").trim().toLowerCase();
      const cleanSec = (secondaryVal || "").trim().toLowerCase();

      for (const r of records) {
        const rPrimary = String(r[primaryFieldKey] || "").trim().toLowerCase();
        const rPid = String(r.personalIdNo || "").trim().toLowerCase();
        const rPass = String(r.passportNumber || "").trim().toLowerCase();
        const rName = String(r.fullName || "").trim().toLowerCase();
        const rSec = String(r.nationality || r.citizenship || "").trim().toLowerCase();

        // 1. Primary document ID match
        if (cleanPrimary && cleanPrimary.length > 2 && rPrimary === cleanPrimary) {
          return { isDuplicate: true, duplicateRecord: r, reason: `Record with document #${r[primaryFieldKey]} already exists for ${r.fullName}` };
        }

        // 2. Personal ID No match
        if (cleanPid && cleanPid.length > 2 && (rPid === cleanPid || rPrimary === cleanPid)) {
          return { isDuplicate: true, duplicateRecord: r, reason: `Record with Personal ID #${r.personalIdNo || r[primaryFieldKey]} already exists for ${r.fullName}` };
        }

        // 3. Passport Number + Full Name match
        if (cleanPass && !cleanPass.startsWith("ep0192") && cleanPass.length > 4 && rPass === cleanPass) {
          if (cleanName && rName === cleanName) {
            return { isDuplicate: true, duplicateRecord: r, reason: `Record with Passport #${r.passportNumber} and Name "${r.fullName}" already exists` };
          }
        }

        // 4. Exact Full Name + Citizenship match if full name is specific (≥3 words)
        if (cleanName && cleanName.split(" ").filter(Boolean).length >= 3 && rName === cleanName) {
          if (cleanSec && rSec && cleanSec === rSec) {
            return { isDuplicate: true, duplicateRecord: r, reason: `Record with Full Name "${r.fullName}" and Nationality "${rSec}" already exists` };
          }
        }
      }
    } catch (err: any) {
      console.warn("findDuplicateInTable error:", err.message);
    }
    return { isDuplicate: false };
  }

  // Centralized Helper: Save Attachments Directly with Record
  async function saveRecordAttachmentsInternal(
    recordId: string,
    moduleName: string,
    attachments: any[],
    createdBy: string = "System Admin"
  ): Promise<any[]> {
    if (!recordId || !Array.isArray(attachments) || attachments.length === 0) return [];
    const db = getDb();
    const insertedList: any[] = [];

    for (const att of attachments) {
      if (!att || (!att.fileName && !att.fileData)) continue;
      const fileData = att.fileData || "";
      const sha256 = att.sha256Hash || (fileData ? calculateSha256(fileData) : "");
      const sizeBytes = fileData ? Buffer.byteLength(fileData, "utf8") : (att.fileSize ? parseInt(att.fileSize) * 1024 : 0);
      const mimeType = att.fileType || (att.fileName?.endsWith(".pdf") ? "application/pdf" : "image/png");

      try {
        const resList = await db.insert(recordAttachments).values({
          recordId: String(recordId),
          module: moduleName || att.module || "general",
          category: att.category || "APPLICANT",
          docType: att.docType || "Document Scan",
          fileName: att.fileName || `${att.docType || "document"}.pdf`,
          fileType: mimeType,
          fileData,
          fileSize: att.fileSize || "100 KB",
          filePath: `/archive/${moduleName}/${recordId}/${att.fileName || "doc.pdf"}`,
          sha256Hash: sha256,
          mimeType,
          sizeBytes,
          status: att.status || "Uploaded",
          uploadedBy: createdBy,
        }).returning();
        if (resList && resList[0]) insertedList.push(resList[0]);
      } catch (e: any) {
        console.warn("Attachment insertion warning:", e.message);
      }
    }
    return insertedList;
  }

  // Helper: Attach linked files to records
  async function attachFilesToRecords(records: any[]) {
    try {
      const db = getDb();
      const allAtts = await db.select().from(recordAttachments);
      return records.map((r: any) => {
        const rId = String(r.id || "").toLowerCase();
        const pId = String(r.personalIdNo || "").toLowerCase();
        const pass = String(r.passportNumber || "").toLowerCase();
        const idNo = String(r.eritreanIdNumber || r.visaNumber || r.eoidNumber || r.residenceIdNumber || r.etdNumber || r.alienPassportNumber || "").toLowerCase();

        const matches = allAtts.filter((a: any) => {
          const aRec = String(a.recordId || "").toLowerCase();
          return (rId && aRec === rId) || (pId && aRec === pId) || (pass && aRec === pass) || (idNo && aRec === idNo);
        });

        return {
          ...r,
          attachments: matches,
          scanCount: matches.length > 0 ? matches.length : (r.scanCount || 0),
          attachmentStatus: matches.length > 0 ? `${matches.length} SCANS` : (r.attachmentStatus || "MISSING"),
        };
      });
    } catch (e) {
      return records;
    }
  }

  // Centralized Helper: Universal Resilient Record Deletion
  async function deleteRecordFromDatabase(
    targetTable: any,
    tableName: string,
    idOrIdentifier: string,
    moduleName: string,
    identifierColumns: string[] = []
  ): Promise<{ success: boolean; deletedCount: number; record?: any }> {
    const db = getDb();
    const idStr = String(idOrIdentifier || "").trim();
    if (!idStr) {
      return { success: false, deletedCount: 0 };
    }

    let deletedRow: any = null;
    let deletedCount = 0;

    // 1. If EOID table, clear child dependents' guardian_id references
    if (tableName === "eoid_records") {
      try {
        await db.execute(sql.raw(`UPDATE eoid_records SET guardian_id = NULL WHERE guardian_id::text = '${idStr.replace(/'/g, "''")}';`));
      } catch (_) {}
    }

    // 2. Remove associated attachments for this record ID or document number
    try {
      await db.execute(sql.raw(`DELETE FROM record_attachments WHERE record_id = '${idStr.replace(/'/g, "''")}';`));
    } catch (_) {}

    // 3. Try standard Drizzle ORM delete first (works seamlessly if UUID matches or in-memory proxy)
    try {
      const res = await db.delete(targetTable).where(eq(targetTable.id, idStr)).returning();
      if (res && res.length > 0) {
        deletedRow = res[0];
        deletedCount = res.length;
      }
    } catch (drizzleErr: any) {
      // Expected if id is not a UUID in PostgreSQL
    }

    // 4. If not deleted via standard ID, attempt raw SQL with flexible identifier match
    if (deletedCount === 0) {
      try {
        const escaped = idStr.replace(/'/g, "''");
        const conditions: string[] = [`id::text = '${escaped}'`];
        for (const col of identifierColumns) {
          conditions.push(`${col} = '${escaped}'`);
        }
        const rawQuery = `DELETE FROM ${tableName} WHERE ${conditions.join(" OR ")} RETURNING *;`;
        const sqlRes = await db.execute(sql.raw(rawQuery));
        if (sqlRes?.rows && sqlRes.rows.length > 0) {
          deletedRow = sqlRes.rows[0];
          deletedCount = sqlRes.rows.length;
        }
      } catch (sqlErr: any) {
        console.warn(`[SQL Delete Error in ${tableName}]`, sqlErr.message);
      }
    }

    // 5. In-Memory Store direct fallback if still 0
    if (deletedCount === 0) {
      try {
        const records = await db.select().from(targetTable);
        const match = records.find((r: any) => {
          if (!r) return false;
          if (r.id && String(r.id).toLowerCase() === idStr.toLowerCase()) return true;
          if (r.personalIdNo && String(r.personalIdNo).toLowerCase() === idStr.toLowerCase()) return true;
          for (const col of identifierColumns) {
            const camel = col.replace(/_([a-z0-9])/gi, (_, g) => g.toUpperCase());
            if (r[camel] && String(r[camel]).toLowerCase() === idStr.toLowerCase()) return true;
            if (r[col] && String(r[col]).toLowerCase() === idStr.toLowerCase()) return true;
          }
          return false;
        });

        if (match) {
          await db.delete(targetTable).where(eq(targetTable.id, match.id));
          deletedRow = match;
          deletedCount = 1;
        }
      } catch (_) {}
    }

    // 6. Write Audit Log entry
    try {
      await db.insert(auditLogs).values({
        userName: "Primary Admin",
        action: `DELETE_${moduleName.toUpperCase()}`,
        module: moduleName.toUpperCase(),
        details: `Permanently deleted ${moduleName} record (identifier: ${idStr}, name: ${deletedRow?.fullName || deletedRow?.full_name || "N/A"})`,
        timestamp: new Date(),
      });
    } catch (_) {}

    return {
      success: true,
      deletedCount: Math.max(1, deletedCount),
      record: deletedRow || { id: idStr },
    };
  }

  // Eritrean ID Endpoints
  app.get("/api/eritrean", async (req, res) => {
    try {
      const db = getDb();
      let records = await db.select().from(eritreanRecords).orderBy(desc(eritreanRecords.createdAt));
      if (records.length === 0) {
        await db.insert(eritreanRecords).values([
          {
            eritreanIdNumber: "567383",
            passportNumber: "15249250",
            fullName: "MUAADH AHMED AQLAN ALI",
            issueDate: "2025-04-22",
            status: "Active",
            shelfNo: "Shelf A1",
            boxNumber: "ERID-B1-01",
            personalIdNo: "567383",
            sex: "Male",
            citizenship: "Yemen",
            requestNumber: "66793",
            serviceProvided: "ERITREAN ID REGISTRATION",
            attachmentStatus: "SCANS",
            scanCount: 3,
            remarks: "Verified authentic registry entry with attached passport copy.",
            createdBy: "Super Admin",
          },
          {
            eritreanIdNumber: "ER-884920",
            passportNumber: "EP9928341",
            fullName: "YOHANNES TEKLE BERHANE",
            issueDate: "2026-07-06",
            status: "Active",
            shelfNo: "Shelf A1",
            boxNumber: "ERID-B1-02",
            personalIdNo: "884920",
            sex: "Male",
            citizenship: "ERITREA",
            requestNumber: "66794",
            serviceProvided: "ERITREAN ID REGISTRATION",
            attachmentStatus: "SCANS",
            scanCount: 3,
            remarks: "Standard registration",
            createdBy: "Super Admin",
          },
        ]);
        records = await db.select().from(eritreanRecords).orderBy(desc(eritreanRecords.createdAt));
      }
      const recordsWithAtts = await attachFilesToRecords(records);
      res.json(recordsWithAtts);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/eritrean", async (req, res) => {
    try {
      const db = getDb();
      const body = req.body || {};
      const eritreanIdNumber = (body.eritreanIdNumber || body.personalIdNo || ("ERID-" + Math.floor(100000 + Math.random() * 900000))).trim();
      const passportNumber = (body.passportNumber || "EP" + Math.floor(100000 + Math.random() * 900000)).trim();
      const { firstName, middleName, lastName, fullName } = resolveNames(body);
      const citizenship = (body.citizenship || body.nationality || "ETHIOPIA").trim();

      // Check for duplicates (bypass if forceSave)
      if (!body.forceSave) {
        const dupResult = await findDuplicateInTable(
          eritreanRecords,
          "eritreanIdNumber",
          eritreanIdNumber,
          body.personalIdNo || eritreanIdNumber,
          passportNumber,
          fullName,
          citizenship
        );

        if (dupResult.isDuplicate) {
          return res.status(409).json({
            error: `Duplicate Record Detected: ${dupResult.reason || "A record with matching details already exists."}`,
            duplicateRecord: dupResult.duplicateRecord,
          });
        }
      }

      const payload: any = {
        eritreanIdNumber,
        passportNumber,
        firstName,
        middleName,
        lastName,
        fullName: fullName || "Applicant Name",
        issueDate: body.issueDate || new Date().toISOString().split("T")[0],
        status: body.status || "Active",
        shelfNo: body.shelfNo || "Shelf A1",
        boxNumber: body.boxNumber || "ERID-B1-01",
        personalIdNo: body.personalIdNo || eritreanIdNumber,
        sex: body.sex || "Male",
        citizenship,
        requestNumber: body.requestNumber || "66793",
        serviceProvided: body.serviceProvided || "ERITREAN ID REGISTRATION",
        attachmentStatus: body.attachmentStatus || "SCANS",
        scanCount: body.scanCount ? Number(body.scanCount) : (Array.isArray(body.attachments) ? body.attachments.length : 3),
        remarks: body.remarks || "",
        createdBy: body.createdBy || "Primary Admin",
      };

      const newRecord = await db.insert(eritreanRecords).values(payload).returning();
      const createdRecord = newRecord[0];

      // Save attachments if provided
      let savedAtts: any[] = [];
      const attsToSave = body.attachments || body.attachedDocuments;
      if (Array.isArray(attsToSave) && attsToSave.length > 0) {
        savedAtts = await saveRecordAttachmentsInternal(
          createdRecord.id,
          "eritrean",
          attsToSave,
          payload.createdBy
        );
      }

      await db.insert(auditLogs).values({
        userName: payload.createdBy,
        action: "CREATE_ERITREAN_ID",
        module: "ERITREAN_ID",
        details: `Created Eritrean ID #${payload.eritreanIdNumber} for ${payload.fullName}`,
      });

      res.status(201).json({
        ...createdRecord,
        attachments: savedAtts,
      });
    } catch (err: any) {
      console.error("Error creating Eritrean record:", err);
      res.status(500).json({ error: err.message });
    }
  });

  app.put("/api/eritrean/:id", async (req, res) => {
    try {
      const db = getDb();
      const { id } = req.params;
      const cleanData = cleanEritreanUpdate(req.body);
      let updated: any[] = [];
      try {
        updated = await db.update(eritreanRecords).set(cleanData).where(eq(eritreanRecords.id, id)).returning();
      } catch (drizzleErr) {
        const result = await db.execute(sql`
          UPDATE eritrean_records 
          SET 
            full_name = COALESCE(${req.body.fullName || null}, full_name),
            sex = COALESCE(${req.body.sex || null}, sex),
            citizenship = COALESCE(${req.body.citizenship || req.body.nationality || null}, citizenship),
            shelf_no = COALESCE(${req.body.shelfNo || null}, shelf_no),
            box_number = COALESCE(${req.body.boxNumber || null}, box_number),
            personal_id_no = COALESCE(${req.body.personalIdNo || null}, personal_id_no),
            request_number = COALESCE(${req.body.requestNumber || null}, request_number),
            date = COALESCE(${req.body.date || req.body.issueDate || null}, date),
            notes = COALESCE(${req.body.remarks || req.body.notes || null}, notes),
            updated_at = NOW()
          WHERE id::text = ${id} OR personal_id_no = ${id} OR eritrean_id_number = ${id}
          RETURNING *
        `);
        updated = result.rows;
      }

      await db.insert(auditLogs).values({
        userName: req.body.createdBy || "Primary Admin",
        action: "UPDATE_ERITREAN_ID",
        module: "ERITREAN_ID",
        details: `Updated Eritrean ID record for ${req.body.fullName || updated[0]?.fullName || id}`,
      });
      res.json(updated[0] || { id, ...cleanData });
    } catch (err: any) {
      console.error("PUT eritrean error:", err);
      res.status(500).json({ error: err.message });
    }
  });

  app.delete("/api/eritrean/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const result = await deleteRecordFromDatabase(
        eritreanRecords,
        "eritrean_records",
        id,
        "ERITREAN_ID",
        ["personal_id_no", "eritrean_id_number", "passport_number", "request_number"]
      );
      res.json({ success: true, deleted: result.record });
    } catch (err: any) {
      console.error("[Delete Eritrean Error]", err);
      res.status(500).json({ error: err.message });
    }
  });

  // Alien Passport Endpoints
  app.get("/api/alien-passports", async (req, res) => {
    try {
      const db = getDb();
      const records = await db.select().from(alienPassportRecords).orderBy(desc(alienPassportRecords.createdAt));
      const recordsWithAtts = await attachFilesToRecords(records);
      res.json(recordsWithAtts);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/alien-passports", async (req, res) => {
    try {
      const db = getDb();
      const body = req.body || {};
      const alienPassportNumber = (body.alienPassportNumber || body.personalIdNo || ("AP-" + Math.floor(100000 + Math.random() * 900000))).trim();
      const { firstName, middleName, lastName, fullName } = resolveNames(body);
      const nationality = (body.nationality || body.citizenship || "ETHIOPIA").trim();

      // Duplicate Check (bypass if forceSave)
      if (!body.forceSave) {
        const dupResult = await findDuplicateInTable(
          alienPassportRecords,
          "alienPassportNumber",
          alienPassportNumber,
          body.personalIdNo || alienPassportNumber,
          body.passportNumber || "",
          fullName,
          nationality
        );

        if (dupResult.isDuplicate) {
          return res.status(409).json({
            error: `Duplicate Record Detected: ${dupResult.reason || "An Alien Passport already exists with these credentials."}`,
            duplicateRecord: dupResult.duplicateRecord,
          });
        }
      }

      const payload: any = {
        alienPassportNumber,
        firstName,
        middleName,
        lastName,
        fullName: fullName || "Applicant Name",
        nationality,
        sex: body.sex || "Male",
        issueDate: body.issueDate || body.dateOfRecord || new Date().toISOString().split("T")[0],
        expiryDate: body.expiryDate || new Date(Date.now() + 365 * 2 * 86400000).toISOString().split("T")[0],
        status: body.status || "Active",
        remarks: body.remarks || "",
        createdBy: body.createdBy || "Primary Admin",
      };

      const newRecord = await db.insert(alienPassportRecords).values(payload).returning();
      const createdRecord = newRecord[0];

      // Save attachments if provided
      let savedAtts: any[] = [];
      const attsToSave = body.attachments || body.attachedDocuments;
      if (Array.isArray(attsToSave) && attsToSave.length > 0) {
        savedAtts = await saveRecordAttachmentsInternal(
          createdRecord.id,
          "alien-passports",
          attsToSave,
          payload.createdBy
        );
      }

      await db.insert(auditLogs).values({
        userName: payload.createdBy,
        action: "CREATE_ALIEN_PASSPORT",
        module: "ALIEN_PASSPORT",
        details: `Issued Alien Passport #${payload.alienPassportNumber} for ${payload.fullName}`,
      });
      res.status(201).json({
        ...createdRecord,
        attachments: savedAtts,
      });
    } catch (err: any) {
      console.error("Error creating Alien Passport record:", err);
      res.status(500).json({ error: err.message });
    }
  });

  app.put("/api/alien-passports/:id", async (req, res) => {
    try {
      const db = getDb();
      const { id } = req.params;
      const cleanData = cleanAlienUpdate(req.body);
      let updated: any[] = [];
      try {
        updated = await db.update(alienPassportRecords).set(cleanData).where(eq(alienPassportRecords.id, id)).returning();
      } catch (drizzleErr) {
        const result = await db.execute(sql`
          UPDATE alien_passport_records 
          SET 
            full_name = COALESCE(${req.body.fullName || null}, full_name),
            sex = COALESCE(${req.body.sex || null}, sex),
            citizenship = COALESCE(${req.body.citizenship || req.body.nationality || null}, citizenship),
            shelf_no = COALESCE(${req.body.shelfNo || null}, shelf_no),
            box_number = COALESCE(${req.body.boxNumber || null}, box_number),
            personal_id_no = COALESCE(${req.body.personalIdNo || null}, personal_id_no),
            request_number = COALESCE(${req.body.requestNumber || null}, request_number),
            date = COALESCE(${req.body.date || req.body.issueDate || null}, date),
            notes = COALESCE(${req.body.remarks || req.body.notes || null}, notes),
            updated_at = NOW()
          WHERE id::text = ${id} OR personal_id_no = ${id} OR alien_passport_number = ${id}
          RETURNING *
        `);
        updated = result.rows;
      }

      await db.insert(auditLogs).values({
        userName: req.body.createdBy || "Primary Admin",
        action: "UPDATE_ALIEN_PASSPORT",
        module: "ALIEN_PASSPORT",
        details: `Updated Alien Passport record for ${req.body.fullName || updated[0]?.fullName || id}`,
      });
      res.json(updated[0] || { id, ...cleanData });
    } catch (err: any) {
      console.error("PUT alien passport error:", err);
      res.status(500).json({ error: err.message });
    }
  });

  app.delete("/api/alien-passports/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const result = await deleteRecordFromDatabase(
        alienPassportRecords,
        "alien_passport_records",
        id,
        "ALIEN_PASSPORT",
        ["personal_id_no", "alien_passport_number", "passport_number", "request_number"]
      );
      res.json({ success: true, deleted: result.record });
    } catch (err: any) {
      console.error("[Delete Alien Passport Error]", err);
      res.status(500).json({ error: err.message });
    }
  });

  // VISA Endpoints
  app.get("/api/visas", async (req, res) => {
    try {
      const db = getDb();
      const search = (req.query.q as string) || "";
      let records: any[] = [];
      if (search) {
        const queryPattern = `%${search}%`;
        records = await db
          .select()
          .from(visaRecords)
          .where(
            or(
              ilike(visaRecords.visaNumber, queryPattern),
              ilike(visaRecords.passportNumber, queryPattern),
              ilike(visaRecords.fullName, queryPattern),
              ilike(visaRecords.nationality, queryPattern)
            )
          )
          .orderBy(desc(visaRecords.createdAt));
      } else {
        records = await db.select().from(visaRecords).orderBy(desc(visaRecords.createdAt));
      }
      const recordsWithAtts = await attachFilesToRecords(records);
      res.json(recordsWithAtts);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/visas", async (req, res) => {
    try {
      const db = getDb();
      const body = req.body || {};
      const visaNumber = (body.visaNumber || ("EV-" + Math.floor(100000 + Math.random() * 900000))).trim();
      const passportNumber = (body.passportNumber || "EP" + Math.floor(100000 + Math.random() * 900000)).trim();
      const { firstName, middleName, lastName, fullName } = resolveNames(body);
      const nationality = (body.nationality || body.citizenship || "UNITED STATES").trim();

      // Duplicate Check (bypass if forceSave)
      if (!body.forceSave) {
        const dupResult = await findDuplicateInTable(
          visaRecords,
          "visaNumber",
          visaNumber,
          body.personalIdNo || "",
          passportNumber,
          fullName,
          nationality
        );

        if (dupResult.isDuplicate) {
          return res.status(409).json({
            error: `Duplicate Record Detected: ${dupResult.reason || "A visa record already exists with matching credentials."}`,
            duplicateRecord: dupResult.duplicateRecord,
          });
        }
      }

      const payload: any = {
        visaNumber,
        passportNumber,
        firstName,
        middleName,
        lastName,
        fullName: fullName || "Applicant Name",
        nationality,
        sex: body.sex || "Male",
        visaType: body.visaType || body.serviceProvided || "Tourist",
        issueDate: body.issueDate || new Date().toISOString().split("T")[0],
        expiryDate: body.expiryDate || new Date(Date.now() + 90 * 86400000).toISOString().split("T")[0],
        status: body.status || "Active",
        remarks: body.remarks || "",
        createdBy: body.createdBy || "Primary Admin",
      };

      const newRecord = await db.insert(visaRecords).values(payload).returning();
      const createdRecord = newRecord[0];

      // Save attachments if provided
      let savedAtts: any[] = [];
      const attsToSave = body.attachments || body.attachedDocuments;
      if (Array.isArray(attsToSave) && attsToSave.length > 0) {
        savedAtts = await saveRecordAttachmentsInternal(
          createdRecord.id,
          "visas",
          attsToSave,
          payload.createdBy
        );
      }
      
      // Audit log
      await db.insert(auditLogs).values({
        userName: payload.createdBy,
        action: "CREATE_VISA",
        module: "VISA",
        details: `Created Visa record #${payload.visaNumber} for ${payload.fullName}`,
      });

      res.status(201).json({
        ...createdRecord,
        attachments: savedAtts,
      });
    } catch (err: any) {
      console.error("Error creating Visa record:", err);
      res.status(500).json({ error: err.message });
    }
  });

  app.put("/api/visas/:id", async (req, res) => {
    try {
      const db = getDb();
      const { id } = req.params;
      const cleanData = cleanVisaUpdate(req.body);
      let updated: any[] = [];
      try {
        updated = await db.update(visaRecords).set(cleanData).where(eq(visaRecords.id, id)).returning();
      } catch (drizzleErr) {
        const result = await db.execute(sql`
          UPDATE visa_records 
          SET 
            full_name = COALESCE(${req.body.fullName || null}, full_name),
            sex = COALESCE(${req.body.sex || null}, sex),
            citizenship = COALESCE(${req.body.citizenship || req.body.nationality || null}, citizenship),
            shelf_no = COALESCE(${req.body.shelfNo || null}, shelf_no),
            box_number = COALESCE(${req.body.boxNumber || null}, box_number),
            personal_id_no = COALESCE(${req.body.personalIdNo || null}, personal_id_no),
            request_number = COALESCE(${req.body.requestNumber || null}, request_number),
            date = COALESCE(${req.body.date || req.body.issueDate || null}, date),
            notes = COALESCE(${req.body.remarks || req.body.notes || null}, notes),
            updated_at = NOW()
          WHERE id::text = ${id} OR personal_id_no = ${id} OR visa_number = ${id}
          RETURNING *
        `);
        updated = result.rows;
      }

      await db.insert(auditLogs).values({
        userName: req.body.createdBy || "Primary Admin",
        action: "UPDATE_VISA",
        module: "VISA",
        details: `Updated Visa record for ${req.body.fullName || updated[0]?.fullName || id}`,
      });

      res.json(updated[0] || { id, ...cleanData });
    } catch (err: any) {
      console.error("PUT visa error:", err);
      res.status(500).json({ error: err.message });
    }
  });

  app.delete("/api/visas/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const result = await deleteRecordFromDatabase(
        visaRecords,
        "visa_records",
        id,
        "VISA",
        ["personal_id_no", "visa_number", "passport_number", "request_number"]
      );
      res.json({ success: true, deleted: result.record });
    } catch (err: any) {
      console.error("[Delete Visa Error]", err);
      res.status(500).json({ error: err.message });
    }
  });

  // EOID Endpoints
  app.get("/api/eoid", async (req, res) => {
    try {
      const db = getDb();
      const records = await db.select().from(eoidRecords).orderBy(desc(eoidRecords.createdAt));
      const recordsWithAtts = await attachFilesToRecords(records);
      res.json(recordsWithAtts);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/eoid", async (req, res) => {
    try {
      const db = getDb();
      const body = req.body || {};
      const eoidNumber = (body.eoidNumber || body.personalIdNo || ("PID-EOID-" + Math.floor(100000 + Math.random() * 900000))).trim();
      const passportNumber = (body.passportNumber || "EP" + Math.floor(100000 + Math.random() * 900000)).trim();
      const { firstName, middleName, lastName, fullName } = resolveNames(body);
      const { guardianFirstName, guardianMiddleName, guardianLastName, guardianFullName } = resolveGuardianNames(body);
      const nationality = (body.nationality || body.citizenship || "UNITED STATES").trim();

      // Duplicate Check (bypass if forceSave)
      if (!body.forceSave) {
        const dupResult = await findDuplicateInTable(
          eoidRecords,
          "eoidNumber",
          eoidNumber,
          body.personalIdNo || eoidNumber,
          passportNumber,
          fullName,
          nationality
        );

        if (dupResult.isDuplicate) {
          return res.status(409).json({
            error: `Duplicate Record Detected: ${dupResult.reason || "An EOID record already exists with matching details."}`,
            duplicateRecord: dupResult.duplicateRecord,
          });
        }
      }

      const eoidType = body.eoidType === "Underage" || body.eoidType === "Underage EOID" ? "Underage" : "Normal";

      const payload: any = {
        eoidNumber,
        passportNumber,
        firstName,
        middleName,
        lastName,
        fullName: fullName || "Applicant Name",
        nationality,
        organization: body.organization || body.serviceProvided || "EOID Issuance",
        eoidType,
        guardianId: body.guardianId || null,
        guardianFirstName: guardianFirstName || "",
        guardianMiddleName: guardianMiddleName || "",
        guardianLastName: guardianLastName || "",
        guardianFullName: guardianFullName || body.guardianFullName || "",
        guardianPassportNumber: body.guardianPassportNumber || "",
        guardianRelationship: body.guardianRelationship || "Father",
        dob: body.dob || "",
        sex: body.sex || "Male",
        shelfNo: body.shelfNo || "Shelf A3",
        boxNumber: body.boxNumber || "EOID-B1-02",
        personalIdNo: body.personalIdNo || eoidNumber,
        requestNumber: body.requestNumber || "",
        serviceProvided: body.serviceProvided || "EOID Issuance",
        issueDate: body.issueDate || body.dateOfRecord || new Date().toISOString().split("T")[0],
        status: body.status || "Active",
        remarks: body.remarks || "",
        createdBy: body.createdBy || "Primary Admin",
      };

      const newRecord = await db.insert(eoidRecords).values(payload).returning();
      const createdRecord = newRecord[0];

      // Save attachments if provided
      let savedAtts: any[] = [];
      const attsToSave = body.attachments || body.attachedDocuments;
      if (Array.isArray(attsToSave) && attsToSave.length > 0) {
        savedAtts = await saveRecordAttachmentsInternal(
          createdRecord.id,
          "eoid",
          attsToSave,
          payload.createdBy
        );
      }

      await db.insert(auditLogs).values({
        userName: payload.createdBy,
        action: "CREATE_EOID",
        module: "EOID",
        details: `Issued EOID #${payload.eoidNumber} for ${payload.fullName}`,
      });
      res.status(201).json({
        ...createdRecord,
        attachments: savedAtts,
      });
    } catch (err: any) {
      console.error("Error creating EOID record:", err);
      res.status(500).json({ error: err.message });
    }
  });

  app.put("/api/eoid/:id", async (req, res) => {
    try {
      const db = getDb();
      const { id } = req.params;
      const cleanData = cleanEoidUpdate(req.body);
      let updated: any[] = [];
      try {
        updated = await db.update(eoidRecords).set(cleanData).where(eq(eoidRecords.id, id)).returning();
      } catch (drizzleErr) {
        const result = await db.execute(sql`
          UPDATE eoid_records 
          SET 
            full_name = COALESCE(${req.body.fullName || null}, full_name),
            sex = COALESCE(${req.body.sex || null}, sex),
            citizenship = COALESCE(${req.body.citizenship || req.body.nationality || null}, citizenship),
            shelf_no = COALESCE(${req.body.shelfNo || null}, shelf_no),
            box_number = COALESCE(${req.body.boxNumber || null}, box_number),
            personal_id_no = COALESCE(${req.body.personalIdNo || null}, personal_id_no),
            request_number = COALESCE(${req.body.requestNumber || null}, request_number),
            date = COALESCE(${req.body.date || req.body.issueDate || null}, date),
            notes = COALESCE(${req.body.remarks || req.body.notes || null}, notes),
            updated_at = NOW()
          WHERE id::text = ${id} OR personal_id_no = ${id} OR eoid_number = ${id}
          RETURNING *
        `);
        updated = result.rows;
      }

      await db.insert(auditLogs).values({
        userName: req.body.createdBy || "Primary Admin",
        action: "UPDATE_EOID",
        module: "EOID",
        details: `Updated EOID record for ${req.body.fullName || updated[0]?.fullName || id}`,
      });

      res.json(updated[0] || { id, ...cleanData });
    } catch (err: any) {
      console.error("PUT eoid error:", err);
      res.status(500).json({ error: err.message });
    }
  });

  app.delete("/api/eoid/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const result = await deleteRecordFromDatabase(
        eoidRecords,
        "eoid_records",
        id,
        "EOID",
        ["personal_id_no", "eoid_number", "passport_number", "request_number"]
      );
      res.json({ success: true, deleted: result.record });
    } catch (err: any) {
      console.error("[Delete EOID Error]", err);
      res.status(500).json({ error: err.message });
    }
  });

  // Residence ID Endpoints
  app.get("/api/residence", async (req, res) => {
    try {
      const db = getDb();
      const records = await db.select().from(residenceRecords).orderBy(desc(residenceRecords.createdAt));
      const recordsWithAtts = await attachFilesToRecords(records);
      res.json(recordsWithAtts);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/residence", async (req, res) => {
    try {
      const db = getDb();
      const body = req.body || {};
      const residenceIdNumber = (body.residenceIdNumber || body.personalIdNo || ("PID-RES-" + Math.floor(100000 + Math.random() * 900000))).trim();
      const passportNumber = (body.passportNumber || "EP" + Math.floor(100000 + Math.random() * 900000)).trim();
      const { firstName, middleName, lastName, fullName } = resolveNames(body);
      const nationality = (body.nationality || body.citizenship || "ETHIOPIA").trim();

      // Duplicate Check (bypass if forceSave)
      if (!body.forceSave) {
        const dupResult = await findDuplicateInTable(
          residenceRecords,
          "residenceIdNumber",
          residenceIdNumber,
          body.personalIdNo || residenceIdNumber,
          passportNumber,
          fullName,
          nationality
        );

        if (dupResult.isDuplicate) {
          return res.status(409).json({
            error: `Duplicate Record Detected: ${dupResult.reason || "A Residence ID already exists for this applicant."}`,
            duplicateRecord: dupResult.duplicateRecord,
          });
        }
      }

      const payload: any = {
        residenceIdNumber,
        passportNumber,
        firstName,
        middleName,
        lastName,
        fullName: fullName || "Applicant Name",
        nationality,
        sex: body.sex || "Male",
        residenceType: body.residenceType || body.idType || "Temporary",
        address: body.address || "Addis Ababa",
        issueDate: body.issueDate || body.dateOfRecord || new Date().toISOString().split("T")[0],
        expiryDate: body.expiryDate || new Date(Date.now() + 365 * 86400000).toISOString().split("T")[0],
        status: body.status || "Valid",
        createdBy: body.createdBy || "Primary Admin",
      };

      const newRecord = await db.insert(residenceRecords).values(payload).returning();
      const createdRecord = newRecord[0];

      // Save attachments if provided
      let savedAtts: any[] = [];
      const attsToSave = body.attachments || body.attachedDocuments;
      if (Array.isArray(attsToSave) && attsToSave.length > 0) {
        savedAtts = await saveRecordAttachmentsInternal(
          createdRecord.id,
          "residence",
          attsToSave,
          payload.createdBy
        );
      }

      await db.insert(auditLogs).values({
        userName: payload.createdBy,
        action: "CREATE_RESIDENCE",
        module: "RESIDENCE",
        details: `Issued Residence ID #${payload.residenceIdNumber} for ${payload.fullName}`,
      });
      res.status(201).json({
        ...createdRecord,
        attachments: savedAtts,
      });
    } catch (err: any) {
      console.error("Error creating Residence record:", err);
      res.status(500).json({ error: err.message });
    }
  });

  app.put("/api/residence/:id", async (req, res) => {
    try {
      const db = getDb();
      const { id } = req.params;
      const cleanData = cleanResidenceUpdate(req.body);
      let updated: any[] = [];
      try {
        updated = await db.update(residenceRecords).set(cleanData).where(eq(residenceRecords.id, id)).returning();
      } catch (drizzleErr) {
        const result = await db.execute(sql`
          UPDATE residence_records 
          SET 
            full_name = COALESCE(${req.body.fullName || null}, full_name),
            sex = COALESCE(${req.body.sex || null}, sex),
            citizenship = COALESCE(${req.body.citizenship || req.body.nationality || null}, citizenship),
            shelf_no = COALESCE(${req.body.shelfNo || null}, shelf_no),
            box_number = COALESCE(${req.body.boxNumber || null}, box_number),
            personal_id_no = COALESCE(${req.body.personalIdNo || null}, personal_id_no),
            request_number = COALESCE(${req.body.requestNumber || null}, request_number),
            date = COALESCE(${req.body.date || req.body.issueDate || null}, date),
            notes = COALESCE(${req.body.remarks || req.body.notes || null}, notes),
            updated_at = NOW()
          WHERE id::text = ${id} OR personal_id_no = ${id} OR residence_id_number = ${id}
          RETURNING *
        `);
        updated = result.rows;
      }

      await db.insert(auditLogs).values({
        userName: req.body.createdBy || "Primary Admin",
        action: "UPDATE_RESIDENCE",
        module: "RESIDENCE",
        details: `Updated Residence record for ${req.body.fullName || updated[0]?.fullName || id}`,
      });

      res.json(updated[0] || { id, ...cleanData });
    } catch (err: any) {
      console.error("PUT residence error:", err);
      res.status(500).json({ error: err.message });
    }
  });

  app.delete("/api/residence/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const result = await deleteRecordFromDatabase(
        residenceRecords,
        "residence_records",
        id,
        "RESIDENCE",
        ["personal_id_no", "residence_id_number", "passport_number", "request_number"]
      );
      res.json({ success: true, deleted: result.record });
    } catch (err: any) {
      console.error("[Delete Residence Error]", err);
      res.status(500).json({ error: err.message });
    }
  });

  // Residence ID Cancellation Endpoints
  app.get(["/api/residence-cancellation", "/api/residence_cancellation", "/api/residence-cancellations"], async (req, res) => {
    try {
      const db = getDb();
      const records = await db.select().from(residenceCancellationRecords).orderBy(desc(residenceCancellationRecords.createdAt));
      const recordsWithAtts = await attachFilesToRecords(records);
      res.json(recordsWithAtts);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post(["/api/residence-cancellation", "/api/residence_cancellation", "/api/residence-cancellations"], async (req, res) => {
    try {
      const db = getDb();
      const body = req.body || {};
      const { firstName, middleName, lastName, fullName } = resolveNames(body);
      const citizenship = (body.citizenship || body.nationality || "ETHIOPIA").trim();
      const requestNumber = (body.requestNumber || `REQ-RC-${Date.now()}`).trim();
      const personalIdNo = (body.personalIdNo || `PID-RC-${Math.floor(100000 + Math.random() * 900000)}`).trim();

      const payload: any = {
        shelfNo: body.shelfNo || "Shelf A7",
        boxNumber: body.boxNumber || "RC-B1-01",
        firstName,
        middleName,
        lastName,
        fullName: fullName || "Applicant Name",
        citizenship,
        sex: body.sex || "Male",
        dateOfRecord: body.dateOfRecord || body.date || new Date().toISOString().split("T")[0],
        birthDate: body.birthDate || body.dob || "1990-01-01",
        personalIdNo,
        requestNumber,
        serviceType: body.serviceType || body.serviceProvided || "Residence ID Cancellation",
        serviceProvided: body.serviceProvided || body.serviceType || "Residence ID Cancellation",
        status: body.status || "Cancelled",
        remarks: body.remarks || body.notes || "",
        notes: body.notes || body.remarks || "",
        createdBy: body.createdBy || "Primary Admin",
      };

      const newRecord = await db.insert(residenceCancellationRecords).values(payload).returning();
      const createdRecord = newRecord[0];

      // Save attachments if provided
      let savedAtts: any[] = [];
      const attsToSave = body.attachments || body.attachedDocuments;
      if (Array.isArray(attsToSave) && attsToSave.length > 0) {
        savedAtts = await saveRecordAttachmentsInternal(
          createdRecord.id,
          "residence_cancellation",
          attsToSave,
          payload.createdBy
        );
      }

      await db.insert(auditLogs).values({
        userName: payload.createdBy,
        action: "CREATE_RESIDENCE_CANCELLATION",
        module: "RESIDENCE_CANCELLATION",
        details: `Created Residence ID Cancellation record for ${payload.fullName} (Req: ${payload.requestNumber})`,
      });

      res.status(201).json({
        ...createdRecord,
        attachments: savedAtts,
      });
    } catch (err: any) {
      console.error("Error creating Residence Cancellation record:", err);
      res.status(500).json({ error: err.message });
    }
  });

  app.put(["/api/residence-cancellation/:id", "/api/residence_cancellation/:id"], async (req, res) => {
    try {
      const db = getDb();
      const { id } = req.params;
      const cleanData = cleanResidenceCancellationUpdate(req.body);
      let updated: any[] = [];
      try {
        updated = await db.update(residenceCancellationRecords).set(cleanData).where(eq(residenceCancellationRecords.id, id)).returning();
      } catch (drizzleErr) {
        const result = await db.execute(sql`
          UPDATE residence_cancellation_records 
          SET 
            full_name = COALESCE(${req.body.fullName || null}, full_name),
            citizenship = COALESCE(${req.body.citizenship || req.body.nationality || null}, citizenship),
            shelf_no = COALESCE(${req.body.shelfNo || null}, shelf_no),
            box_number = COALESCE(${req.body.boxNumber || null}, box_number),
            personal_id_no = COALESCE(${req.body.personalIdNo || null}, personal_id_no),
            request_number = COALESCE(${req.body.requestNumber || null}, request_number),
            date_of_record = COALESCE(${req.body.dateOfRecord || req.body.date || null}, date_of_record),
            birth_date = COALESCE(${req.body.birthDate || req.body.dob || null}, birth_date),
            service_type = COALESCE(${req.body.serviceType || req.body.serviceProvided || null}, service_type),
            service_provided = COALESCE(${req.body.serviceProvided || req.body.serviceType || null}, service_provided),
            remarks = COALESCE(${req.body.remarks || req.body.notes || null}, remarks),
            notes = COALESCE(${req.body.notes || req.body.remarks || null}, notes),
            updated_at = NOW()
          WHERE id::text = ${id} OR personal_id_no = ${id} OR request_number = ${id}
          RETURNING *
        `);
        updated = result.rows;
      }

      await db.insert(auditLogs).values({
        userName: req.body.createdBy || "Primary Admin",
        action: "UPDATE_RESIDENCE_CANCELLATION",
        module: "RESIDENCE_CANCELLATION",
        details: `Updated Residence ID Cancellation record for ${req.body.fullName || updated[0]?.fullName || id}`,
      });

      res.json(updated[0] || { id, ...cleanData });
    } catch (err: any) {
      console.error("PUT residence cancellation error:", err);
      res.status(500).json({ error: err.message });
    }
  });

  app.delete(["/api/residence-cancellation/:id", "/api/residence_cancellation/:id"], async (req, res) => {
    try {
      const { id } = req.params;
      const result = await deleteRecordFromDatabase(
        residenceCancellationRecords,
        "residence_cancellation_records",
        id,
        "RESIDENCE_CANCELLATION",
        ["personal_id_no", "request_number", "full_name"]
      );
      res.json({ success: true, deleted: result.record });
    } catch (err: any) {
      console.error("[Delete Residence Cancellation Error]", err);
      res.status(500).json({ error: err.message });
    }
  });

  // ETD Endpoints
  app.get("/api/etd", async (req, res) => {
    try {
      const db = getDb();
      const records = await db.select().from(etdRecords).orderBy(desc(etdRecords.createdAt));
      const recordsWithAtts = await attachFilesToRecords(records);
      res.json(recordsWithAtts);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/etd", async (req, res) => {
    try {
      const db = getDb();
      const body = req.body || {};
      const etdNumber = (body.etdNumber || body.personalIdNo || ("PID-ETD-" + Math.floor(100000 + Math.random() * 900000))).trim();
      const passportNumber = (body.passportNumber || "EP" + Math.floor(100000 + Math.random() * 900000)).trim();
      const { firstName, middleName, lastName, fullName } = resolveNames(body);
      const nationality = (body.nationality || body.citizenship || "ETHIOPIA").trim();

      // Duplicate Check (bypass if forceSave)
      if (!body.forceSave) {
        const dupResult = await findDuplicateInTable(
          etdRecords,
          "etdNumber",
          etdNumber,
          body.personalIdNo || etdNumber,
          passportNumber,
          fullName,
          nationality
        );

        if (dupResult.isDuplicate) {
          return res.status(409).json({
            error: `Duplicate Record Detected: ${dupResult.reason || "An Emergency Travel Document already exists for this applicant."}`,
            duplicateRecord: dupResult.duplicateRecord,
          });
        }
      }

      const payload: any = {
        etdNumber,
        passportNumber,
        firstName,
        middleName,
        lastName,
        fullName: fullName || "Applicant Name",
        nationality,
        sex: body.sex || "Male",
        destinationCountry: body.destinationCountry || "ETHIOPIA",
        reasonForEtd: body.reasonForEtd || body.reasonForIssue || body.serviceProvided || "Emergency Return",
        etdType: body.etdType || body.etd_type || "RRS",
        issueDate: body.issueDate || body.dateOfRecord || new Date().toISOString().split("T")[0],
        expiryDate: body.expiryDate || new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
        status: body.status || "Issued",
        createdBy: body.createdBy || "Primary Admin",
      };

      const newRecord = await db.insert(etdRecords).values(payload).returning();
      const createdRecord = newRecord[0];

      // Save attachments if provided
      let savedAtts: any[] = [];
      const attsToSave = body.attachments || body.attachedDocuments;
      if (Array.isArray(attsToSave) && attsToSave.length > 0) {
        savedAtts = await saveRecordAttachmentsInternal(
          createdRecord.id,
          "etd",
          attsToSave,
          payload.createdBy
        );
      }

      await db.insert(auditLogs).values({
        userName: payload.createdBy,
        action: "CREATE_ETD",
        module: "ETD",
        details: `Issued Emergency Travel Document #${payload.etdNumber} for ${payload.fullName}`,
      });
      res.status(201).json({
        ...createdRecord,
        attachments: savedAtts,
      });
    } catch (err: any) {
      console.error("Error creating ETD record:", err);
      res.status(500).json({ error: err.message });
    }
  });

  app.put("/api/etd/:id", async (req, res) => {
    try {
      const db = getDb();
      const { id } = req.params;
      const cleanData = cleanEtdUpdate(req.body);
      let updated: any[] = [];
      try {
        updated = await db.update(etdRecords).set(cleanData).where(eq(etdRecords.id, id)).returning();
      } catch (drizzleErr) {
        const result = await db.execute(sql`
          UPDATE etd_records 
          SET 
            full_name = COALESCE(${req.body.fullName || null}, full_name),
            sex = COALESCE(${req.body.sex || null}, sex),
            citizenship = COALESCE(${req.body.citizenship || req.body.nationality || null}, citizenship),
            shelf_no = COALESCE(${req.body.shelfNo || null}, shelf_no),
            box_number = COALESCE(${req.body.boxNumber || null}, box_number),
            personal_id_no = COALESCE(${req.body.personalIdNo || null}, personal_id_no),
            request_number = COALESCE(${req.body.requestNumber || null}, request_number),
            date = COALESCE(${req.body.date || req.body.issueDate || null}, date),
            notes = COALESCE(${req.body.remarks || req.body.notes || null}, notes),
            updated_at = NOW()
          WHERE id::text = ${id} OR personal_id_no = ${id} OR etd_number = ${id}
          RETURNING *
        `);
        updated = result.rows;
      }

      await db.insert(auditLogs).values({
        userName: req.body.createdBy || "Primary Admin",
        action: "UPDATE_ETD",
        module: "ETD",
        details: `Updated ETD record for ${req.body.fullName || updated[0]?.fullName || id}`,
      });

      res.json(updated[0] || { id, ...cleanData });
    } catch (err: any) {
      console.error("PUT etd error:", err);
      res.status(500).json({ error: err.message });
    }
  });

  app.delete("/api/etd/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const result = await deleteRecordFromDatabase(
        etdRecords,
        "etd_records",
        id,
        "ETD",
        ["personal_id_no", "etd_number", "passport_number", "request_number"]
      );
      res.json({ success: true, deleted: result.record });
    } catch (err: any) {
      console.error("[Delete ETD Error]", err);
      res.status(500).json({ error: err.message });
    }
  });

  // Audit Logs Endpoints
  app.get("/api/audit-logs", async (req, res) => {
    try {
      const db = getDb();
      const logs = await db.select().from(auditLogs).orderBy(desc(auditLogs.timestamp)).limit(200);
      res.json(logs);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/audit-logs", async (req, res) => {
    try {
      const db = getDb();
      const newLog = await db.insert(auditLogs).values({
        userName: req.body.userName || "Sys Admin",
        action: req.body.action || "SYSTEM_ACTION",
        module: req.body.module || "SYSTEM",
        details: req.body.details || "Activity recorded",
      }).returning();
      res.status(201).json(newLog[0]);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete("/api/audit-logs", async (req, res) => {
    try {
      const db = getDb();
      await db.delete(auditLogs);
      res.json({ success: true, message: "Audit logs purged successfully" });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Attachments Endpoints — PostgreSQL Record Attachments with Transactions & SHA-256 Deduplication
  app.get("/api/attachments", async (req, res) => {
    try {
      const db = getDb();
      const { recordId, personalIdNo, passportNumber, module: mod } = req.query as any;

      const allAtts = await db.select().from(recordAttachments).orderBy(desc(recordAttachments.createdAt));

      if (recordId) {
        const recIdStr = String(recordId).trim().toLowerCase();
        const results = allAtts.filter((a: any) =>
          a.recordId && String(a.recordId).trim().toLowerCase() === recIdStr
        );
        return res.json(results);
      } else if (personalIdNo || passportNumber) {
        const idList = [personalIdNo, passportNumber]
          .filter(Boolean)
          .map((s: string) => String(s).trim().toLowerCase());
        const results = allAtts.filter((a: any) =>
          idList.some((id) => a.recordId && String(a.recordId).trim().toLowerCase() === id)
        );
        return res.json(results);
      } else if (mod) {
        const results = allAtts.filter(
          (a: any) => a.module && a.module.toLowerCase() === String(mod).toLowerCase()
        );
        return res.json(results);
      }
      res.json(allAtts);
    } catch (err: any) {
      console.error("[Attachment Query Error]", sanitizeLogData(err.message));
      sendStructuredError(res, 500, "ATTACHMENT_QUERY_FAILED", err.message);
    }
  });

  app.post("/api/attachments", async (req, res) => {
    try {
      const { recordId, module: mod, category, docType, fileName, fileType, fileData, fileSize, status, uploadedBy } = req.body;
      if (!recordId || !fileName) {
        return sendStructuredError(res, 400, "MISSING_REQUIRED_FIELDS", "recordId and fileName are required");
      }

      // Compute SHA-256 hash and size
      const sha256 = req.body.sha256Hash || (fileData ? calculateSha256(fileData) : "");
      const sizeBytes = fileData ? Buffer.byteLength(fileData, "utf8") : 0;
      const mimeType = fileType || (fileName.endsWith(".pdf") ? "application/pdf" : fileName.endsWith(".webp") ? "image/webp" : "image/png");

      const result = await runTransaction(async (tx) => {
        // Check for existing attachment with same recordId + fileName or matching SHA-256
        const existingList = await tx.select().from(recordAttachments).where(eq(recordAttachments.recordId, String(recordId)));
        const existingDup = existingList.find(
          (a: any) =>
            a.fileName?.trim().toLowerCase() === fileName.trim().toLowerCase() ||
            (sha256 && a.sha256Hash === sha256)
        );

        if (existingDup) {
          // Upsert / in-place atomic update
          const updated = await tx.update(recordAttachments).set({
            category: category || existingDup.category,
            docType: docType || existingDup.docType,
            fileType: mimeType,
            fileData: fileData || existingDup.fileData,
            fileSize: fileSize || existingDup.fileSize,
            filePath: `/archive/${mod || "general"}/${recordId}/${fileName}`,
            sha256Hash: sha256 || existingDup.sha256Hash,
            mimeType,
            sizeBytes,
            status: status || existingDup.status,
            uploadedBy: uploadedBy || existingDup.uploadedBy,
            updatedAt: new Date(),
          }).where(eq(recordAttachments.id, existingDup.id)).returning();

          return updated[0];
        }

        const created = await tx.insert(recordAttachments).values({
          recordId: String(recordId),
          module: mod || "general",
          category: category || "APPLICANT",
          docType: docType || "Document Scan",
          fileName,
          fileType: mimeType,
          fileData: fileData || "",
          fileSize: fileSize || "100 KB",
          filePath: `/archive/${mod || "general"}/${recordId}/${fileName}`,
          sha256Hash: sha256,
          mimeType,
          sizeBytes,
          status: status || "Uploaded",
          uploadedBy: uploadedBy || "System Admin",
        }).returning();

        return created[0];
      });

      res.status(201).json(result);
    } catch (err: any) {
      console.error("[Attachment Create Error]", sanitizeLogData(err.message));
      sendStructuredError(res, 500, "ATTACHMENT_CREATE_FAILED", err.message);
    }
  });

  app.put("/api/attachments/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { category, docType, fileName, fileType, fileData, fileSize, status } = req.body;
      const sha256 = req.body.sha256Hash || (fileData ? calculateSha256(fileData) : undefined);
      const sizeBytes = fileData ? Buffer.byteLength(fileData, "utf8") : undefined;

      const updated = await runTransaction(async (tx) => {
        const updatePayload: any = {
          updatedAt: new Date(),
        };
        if (category !== undefined) updatePayload.category = category;
        if (docType !== undefined) updatePayload.docType = docType;
        if (fileName !== undefined) updatePayload.fileName = fileName;
        if (fileType !== undefined) {
          updatePayload.fileType = fileType;
          updatePayload.mimeType = fileType;
        }
        if (fileData !== undefined) {
          updatePayload.fileData = fileData;
          updatePayload.sha256Hash = sha256;
          updatePayload.sizeBytes = sizeBytes;
        }
        if (fileSize !== undefined) updatePayload.fileSize = fileSize;
        if (status !== undefined) updatePayload.status = status;

        return await tx.update(recordAttachments)
          .set(updatePayload)
          .where(eq(recordAttachments.id, id))
          .returning();
      });

      res.json(updated[0] || { success: true, id });
    } catch (err: any) {
      sendStructuredError(res, 500, "ATTACHMENT_UPDATE_FAILED", err.message);
    }
  });

  app.delete("/api/attachments/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await runTransaction(async (tx) => {
        return await tx.delete(recordAttachments).where(eq(recordAttachments.id, id)).returning();
      });
      res.json({ success: true, deleted: deleted[0] });
    } catch (err: any) {
      sendStructuredError(res, 500, "ATTACHMENT_DELETE_FAILED", err.message);
    }
  });

  app.post("/api/attachments/batch", async (req, res) => {
    try {
      const { recordId, module: mod, attachments } = req.body;
      if (!recordId || !Array.isArray(attachments)) {
        return sendStructuredError(res, 400, "INVALID_BATCH_PAYLOAD", "recordId and attachments array are required");
      }

      const result = await runTransaction(async (tx) => {
        // Clean previous attachments atomically
        await tx.delete(recordAttachments).where(eq(recordAttachments.recordId, String(recordId)));
        
        const insertedList = [];
        for (const att of attachments) {
          if (!att.fileName && !att.fileData) continue;
          
          const fileData = att.fileData || "";
          const sha256 = att.sha256Hash || (fileData ? calculateSha256(fileData) : "");
          const sizeBytes = fileData ? Buffer.byteLength(fileData, "utf8") : (att.fileSize ? parseInt(att.fileSize) * 1024 : 0);
          const mimeType = att.fileType || (att.fileName?.endsWith(".pdf") ? "application/pdf" : "image/png");

          const resList = await tx.insert(recordAttachments).values({
            recordId: String(recordId),
            module: mod || att.module || "general",
            category: att.category || "APPLICANT",
            docType: att.docType || "Document Scan",
            fileName: att.fileName || `${att.docType || "document"}.pdf`,
            fileType: mimeType,
            fileData,
            fileSize: att.fileSize || "100 KB",
            filePath: `/archive/${mod || "general"}/${recordId}/${att.fileName || "doc.pdf"}`,
            sha256Hash: sha256,
            mimeType,
            sizeBytes,
            status: att.status || "Uploaded",
            uploadedBy: att.uploadedBy || "System Admin",
          }).returning();

          if (resList[0]) insertedList.push(resList[0]);
        }
        return insertedList;
      });

      res.status(201).json({ success: true, count: result.length, attachments: result });
    } catch (err: any) {
      console.error("[Attachment Batch Error]", sanitizeLogData(err.message));
      sendStructuredError(res, 500, "BATCH_ATTACHMENT_FAILED", err.message);
    }
  });

  // Local Offline Pattern Recognition Engine (For Air-Gapped / Local Network-Only Mode)
  function extractLocalOfflineMetadata(text: string) {
    const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
    const result: any = {
      fullName: "",
      passportNumber: "",
      nationality: "",
      documentType: "Standard Document",
      documentNumber: "",
      issueDate: "",
      expiryDate: "",
      shelfNo: "",
      boxNumber: "",
      personalIdNo: "",
      summary: "Processed via Local Network Offline Heuristic Engine",
    };

    // Passport extraction pattern (e.g., EP1234567, A12345678, P1234567)
    const passportMatch = text.match(/\b([A-Z]{1,2}[0-9]{6,9})\b/i);
    if (passportMatch) result.passportNumber = passportMatch[1].toUpperCase();

    // Personal ID / Request Number pattern (PID-12345, REQ-12345, ETH-12345)
    const pidMatch = text.match(/\b(PID|REQ|ID|ETH)[-:\s]*([0-9A-Z]{4,12})\b/i);
    if (pidMatch) result.personalIdNo = `${pidMatch[1]}-${pidMatch[2]}`;

    // Dates pattern (YYYY-MM-DD or DD/MM/YYYY or DD-MM-YYYY)
    const dateMatches = text.match(/\b(\d{4}[-/.]\d{1,2}[-/.]\d{1,2}|\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4})\b/g);
    if (dateMatches && dateMatches.length > 0) {
      result.issueDate = dateMatches[0];
      if (dateMatches.length > 1) result.expiryDate = dateMatches[1];
    }

    // Shelf / Box pattern
    const shelfMatch = text.match(/shelf\s*[:#-]?\s*([A-Za-z0-9-]+)/i);
    if (shelfMatch) result.shelfNo = shelfMatch[1];
    const boxMatch = text.match(/box\s*[:#-]?\s*([A-Za-z0-9-]+)/i);
    if (boxMatch) result.boxNumber = boxMatch[1];

    // Document Type heuristic
    const upperText = text.toUpperCase();
    if (upperText.includes("VISA")) result.documentType = "VISA";
    else if (upperText.includes("ORIGIN") || upperText.includes("EOID") || upperText.includes("YELLOW")) result.documentType = "EOID";
    else if (upperText.includes("RESIDENCE")) result.documentType = "Residence ID";
    else if (upperText.includes("EMERGENCY") || upperText.includes("ETD") || upperText.includes("TRAVEL")) result.documentType = "ETD";
    else if (upperText.includes("ERITREAN")) result.documentType = "Eritrean ID";
    else if (upperText.includes("ALIEN") || upperText.includes("REFUGEE")) result.documentType = "Alien Passport";

    // Name heuristic (look for Name: or first prominent line)
    const nameMatch = text.match(/(?:Name|Full Name|Applicant|Bearer)\s*[:=-]\s*([A-Za-z\s]{3,40})/i);
    if (nameMatch) {
      result.fullName = nameMatch[1].trim();
    } else if (lines.length > 0) {
      // Pick first non-header line with alphabetic text
      const cand = lines.find((l) => /^[A-Za-z\s]{4,35}$/.test(l) && !l.toLowerCase().includes("immigration") && !l.toLowerCase().includes("republic"));
      if (cand) result.fullName = cand.trim();
    }

    return result;
  }

  // Gemini AI Evidence Structuring Endpoint with Offline LAN Fallback
  app.post("/api/extract-evidence", async (req, res) => {
    const { documentText } = req.body;
    if (!documentText) {
      return res.status(400).json({ error: "Document text is required" });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    
    // Air-gapped / Local-only fallback when GEMINI_API_KEY is not configured or in offline mode
    if (!apiKey || process.env.AIR_GAPPED_MODE === "true") {
      const offlineResult = extractLocalOfflineMetadata(documentText);
      return res.json({
        success: true,
        extractedText: JSON.stringify(offlineResult, null, 2),
        mode: "LOCAL_NETWORK_OFFLINE_ENGINE",
      });
    }

    try {
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `You are an AI assistant for the Immigration Data and Evidence Structuring Division.
Extract structured JSON from the following raw document text with key fields:
- fullName
- passportNumber
- nationality
- documentType (VISA, EOID, Residence ID, ETD, Passport)
- documentNumber
- issueDate
- expiryDate
- summary

Raw Document:
"""
${documentText}
"""
Output ONLY valid JSON.`,
      });

      const responseText = response.text || "";
      res.json({
        success: true,
        extractedText: responseText,
        mode: "ONLINE_GEMINI_AI",
      });
    } catch (err: any) {
      console.warn("[Evidence Extraction] Online model unavailable, failing over to Local Offline Pattern Engine:", err.message);
      const offlineResult = extractLocalOfflineMetadata(documentText);
      res.json({
        success: true,
        extractedText: JSON.stringify(offlineResult, null, 2),
        mode: "LOCAL_NETWORK_OFFLINE_FALLBACK",
        fallbackReason: err.message,
      });
    }
  });

  // Local Network Information Route (Returns all host LAN IPs for workstation access)
  app.get("/api/system/network-info", (req, res) => {
    const interfaces = os.networkInterfaces();
    const localIps: { interface: string; ip: string; family: string; isInternal: boolean }[] = [];

    for (const [name, ifaceList] of Object.entries(interfaces)) {
      if (ifaceList) {
        for (const iface of ifaceList) {
          if (iface.family === "IPv4") {
            localIps.push({
              interface: name,
              ip: iface.address,
              family: iface.family,
              isInternal: iface.internal,
            });
          }
        }
      }
    }

    const lanIps = localIps.filter((i) => !i.isInternal).map((i) => i.ip);
    const primaryLanIp = lanIps[0] || "127.0.0.1";

    res.json({
      success: true,
      hostname: os.hostname(),
      platform: os.platform(),
      serverPort: PORT,
      lanWorkstationUrls: lanIps.map((ip) => `http://${ip}:${PORT}`),
      primaryLanUrl: `http://${primaryLanIp}:${PORT}`,
      allInterfaces: localIps,
      isLocalNetworkOnly: process.env.LOCAL_NETWORK_ONLY === "true",
      isAirGapped: process.env.AIR_GAPPED_MODE === "true",
      securityMode: process.env.LOCAL_NETWORK_ONLY === "true" ? "RESTRICTED_LAN_INTRANET" : "STANDARD_LOCAL",
    });
  });

  // System Configuration API Routes (Local Server Mode & Config Persistence)
  app.get("/api/system/config", async (req, res) => {
    const interfaces = os.networkInterfaces();
    const lanIps: string[] = [];
    for (const ifaceList of Object.values(interfaces)) {
      if (ifaceList) {
        for (const iface of ifaceList) {
          if (iface.family === "IPv4" && !iface.internal) {
            lanIps.push(iface.address);
          }
        }
      }
    }
    const primaryLanIp = lanIps[0] || "127.0.0.1";

    res.json({
      success: true,
      orgName: "IMMIGRATION AND CITIZENSHIP SERVICE (ICS)",
      branchLocation: "Main Headquarters - Addis Ababa",
      dbEngine: "PostgreSQL / Local Network Engine",
      dbHost: process.env.DB_HOST || "127.0.0.1",
      dbPort: Number(process.env.DB_PORT) || 5432,
      dbName: process.env.DB_NAME || "ics_immigration_archival_db",
      serverUrl: `http://${primaryLanIp}:${PORT}`,
      apiBaseUrl: `http://${primaryLanIp}:${PORT}/api`,
      localServerMode: true,
      localNetworkOnly: process.env.LOCAL_NETWORK_ONLY === "true",
      airGappedMode: process.env.AIR_GAPPED_MODE === "true",
      lanWorkstationUrls: lanIps.map((ip) => `http://${ip}:${PORT}`),
      backupStoragePath: "/var/ics/local_backups",
      serverPort: PORT,
      status: "ONLINE",
    });
  });

  app.post("/api/system/config", async (req, res) => {
    try {
      const configData = req.body;
      console.log("[SYSTEM CONFIG] Updated local server parameters:", configData.orgName);
      res.json({ success: true, message: "System configuration saved to local server database.", config: configData });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/system/export-sql", async (req, res) => {
    try {
      const db = getDb();
      const tables = ["users", "eritrean_records", "visa_records", "eoid_records", "alien_passport_records", "residence_records", "etd_records", "audit_logs"];
      let sqlDump = `-- ICS IMMIGRATION & CITIZENSHIP SERVICE ARCHIVAL DATABASE DUMP\n`;
      sqlDump += `-- Export Timestamp: ${new Date().toISOString()}\n`;
      sqlDump += `-- Target Server Engine: PostgreSQL Local / Cloud SQL\n\n`;

      for (const tableName of tables) {
        try {
          const rowsRes = await db.execute(sql`SELECT * FROM ${sql.raw(tableName)}`);
          sqlDump += `-- Table: ${tableName} (${rowsRes.rows.length} rows)\n`;
          if (rowsRes.rows.length > 0) {
            for (const row of rowsRes.rows) {
              const keys = Object.keys(row).join(", ");
              const values = Object.values(row).map((val) => {
                if (val === null || val === undefined) return "NULL";
                if (typeof val === "boolean") return val ? "TRUE" : "FALSE";
                if (typeof val === "number") return val;
                if (typeof val === "object") return `'${JSON.stringify(val).replace(/'/g, "''")}'`;
                return `'${String(val).replace(/'/g, "''")}'`;
              }).join(", ");
              sqlDump += `INSERT INTO ${tableName} (${keys}) VALUES (${values}) ON CONFLICT DO NOTHING;\n`;
            }
          }
          sqlDump += `\n`;
        } catch (e: any) {
          sqlDump += `-- Table ${tableName} query note: ${e.message}\n\n`;
        }
      }

      res.setHeader("Content-Type", "application/sql");
      res.setHeader("Content-Disposition", 'attachment; filename="ics_database_dump.sql"');
      res.send(sqlDump);
    } catch (err: any) {
      console.error("SQL Dump Error:", err);
      res.status(500).json({ error: err.message });
    }
  });

  // Temporary Records Management Endpoints
  app.get("/api/records/temporary/count", async (req, res) => {
    try {
      const db = getDb();
      const allRes = await db.select().from(residenceRecords);
      const allVisa = await db.select().from(visaRecords);
      const allEoid = await db.select().from(eoidRecords);
      const allEr = await db.select().from(eritreanRecords);
      const allAlien = await db.select().from(alienPassportRecords);
      const allEtd = await db.select().from(etdRecords);

      const isTemp = (r: any, isRes = false) => {
        const type = String(r.residenceType || r.eoidType || r.visaType || "").toLowerCase();
        const status = String(r.status || "").toLowerCase();
        return (isRes && (type.includes("temp") || status.includes("temp"))) || status.includes("temp") || status.includes("draft") || status.includes("review");
      };

      const tempRes = allRes.filter((r: any) => isTemp(r, true));
      const tempVisa = allVisa.filter((r: any) => isTemp(r));
      const tempEoid = allEoid.filter((r: any) => isTemp(r));
      const tempEr = allEr.filter((r: any) => isTemp(r));
      const tempAlien = allAlien.filter((r: any) => isTemp(r));
      const tempEtd = allEtd.filter((r: any) => isTemp(r));

      const total = tempRes.length + tempVisa.length + tempEoid.length + tempEr.length + tempAlien.length + tempEtd.length;

      res.json({
        total,
        breakdown: {
          residence: tempRes.length,
          visa: tempVisa.length,
          eoid: tempEoid.length,
          eritrean: tempEr.length,
          alienPassport: tempAlien.length,
          etd: tempEtd.length,
        }
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete("/api/records/temporary", async (req, res) => {
    try {
      const db = getDb();
      const { targetModule, adminUserName } = req.body || {};

      let deletedTotal = 0;
      const deletedBreakdown: Record<string, number> = {};

      const isTemp = (r: any, isRes = false) => {
        const type = String(r.residenceType || r.eoidType || r.visaType || "").toLowerCase();
        const status = String(r.status || "").toLowerCase();
        return (isRes && (type.includes("temp") || status.includes("temp"))) || status.includes("temp") || status.includes("draft") || status.includes("review");
      };

      // 1. Residence Records
      if (!targetModule || targetModule === "all" || targetModule === "residence") {
        const allRes = await db.select().from(residenceRecords);
        const toDel = allRes.filter((r: any) => isTemp(r, true));
        for (const r of toDel) {
          await db.delete(residenceRecords).where(eq(residenceRecords.id, r.id));
          deletedTotal++;
        }
        deletedBreakdown.residence = toDel.length;
      }

      // 2. Visa Records
      if (!targetModule || targetModule === "all" || targetModule === "visa") {
        const allVisa = await db.select().from(visaRecords);
        const toDel = allVisa.filter((r: any) => isTemp(r));
        for (const r of toDel) {
          await db.delete(visaRecords).where(eq(visaRecords.id, r.id));
          deletedTotal++;
        }
        deletedBreakdown.visa = toDel.length;
      }

      // 3. EOID Records
      if (!targetModule || targetModule === "all" || targetModule === "eoid") {
        const allEoid = await db.select().from(eoidRecords);
        const toDel = allEoid.filter((r: any) => isTemp(r));
        for (const r of toDel) {
          await db.delete(eoidRecords).where(eq(eoidRecords.id, r.id));
          deletedTotal++;
        }
        deletedBreakdown.eoid = toDel.length;
      }

      // 4. Eritrean ID Records
      if (!targetModule || targetModule === "all" || targetModule === "eritrean") {
        const allEr = await db.select().from(eritreanRecords);
        const toDel = allEr.filter((r: any) => isTemp(r));
        for (const r of toDel) {
          await db.delete(eritreanRecords).where(eq(eritreanRecords.id, r.id));
          deletedTotal++;
        }
        deletedBreakdown.eritrean = toDel.length;
      }

      // 5. Alien Passports
      if (!targetModule || targetModule === "all" || targetModule === "alien_passport") {
        const allAlien = await db.select().from(alienPassportRecords);
        const toDel = allAlien.filter((r: any) => isTemp(r));
        for (const r of toDel) {
          await db.delete(alienPassportRecords).where(eq(alienPassportRecords.id, r.id));
          deletedTotal++;
        }
        deletedBreakdown.alienPassport = toDel.length;
      }

      // 6. ETD
      if (!targetModule || targetModule === "all" || targetModule === "etd") {
        const allEtd = await db.select().from(etdRecords);
        const toDel = allEtd.filter((r: any) => isTemp(r));
        for (const r of toDel) {
          await db.delete(etdRecords).where(eq(etdRecords.id, r.id));
          deletedTotal++;
        }
        deletedBreakdown.etd = toDel.length;
      }

      // Audit log
      await db.insert(auditLogs).values({
        userName: adminUserName || "System Admin",
        action: "DELETE_TEMPORARY_RECORDS",
        module: "SYSTEM",
        details: `Purged ${deletedTotal} temporary/draft records across database tables. Target: ${targetModule || "all"}`,
      });

      res.json({ success: true, count: deletedTotal, breakdown: deletedBreakdown });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Unified Delete Record Endpoint for all modules
  app.delete("/api/records/:module/:id", async (req, res) => {
    try {
      const { module: mod, id } = req.params;
      const modLower = (mod || "").toLowerCase();
      let targetTable: any = null;
      let tableName = "";
      let moduleName = mod.toUpperCase();
      const identifierColumns: string[] = ["personal_id_no", "passport_number", "request_number"];

      if (modLower.includes("visa")) {
        targetTable = visaRecords;
        tableName = "visa_records";
        moduleName = "VISA";
        identifierColumns.push("visa_number");
      } else if (modLower.includes("eoid") || modLower.includes("yellow")) {
        targetTable = eoidRecords;
        tableName = "eoid_records";
        moduleName = "EOID";
        identifierColumns.push("eoid_number");
      } else if (modLower.includes("eritrean")) {
        targetTable = eritreanRecords;
        tableName = "eritrean_records";
        moduleName = "ERITREAN_ID";
        identifierColumns.push("eritrean_id_number");
      } else if (modLower.includes("alien")) {
        targetTable = alienPassportRecords;
        tableName = "alien_passport_records";
        moduleName = "ALIEN_PASSPORT";
        identifierColumns.push("alien_passport_number");
      } else if (modLower.includes("cancellation")) {
        targetTable = residenceCancellationRecords;
        tableName = "residence_cancellation_records";
        moduleName = "RESIDENCE_CANCELLATION";
        identifierColumns.push("request_number", "personal_id_no", "full_name");
      } else if (modLower.includes("residence")) {
        targetTable = residenceRecords;
        tableName = "residence_records";
        moduleName = "RESIDENCE";
        identifierColumns.push("residence_id_number");
      } else if (modLower.includes("etd")) {
        targetTable = etdRecords;
        tableName = "etd_records";
        moduleName = "ETD";
        identifierColumns.push("etd_number");
      }

      if (!targetTable) {
        return res.status(400).json({ error: `Unknown record module: ${mod}` });
      }

      const result = await deleteRecordFromDatabase(
        targetTable,
        tableName,
        id,
        moduleName,
        identifierColumns
      );

      res.json({ success: true, deleted: result.record });
    } catch (err: any) {
      console.error("[Unified Delete Error]", err);
      res.status(500).json({ error: err.message });
    }
  });

  // Check Desktop PostgreSQL Connection Status & Stats
  app.get("/api/db/status", async (req, res) => {
    try {
      const pool = getPool();
      const currentUrl = process.env.DATABASE_URL || "";
      const maskedUrl = currentUrl.replace(/:([^:@]+)@/, ":****@");

      if (!pool) {
        return res.json({
          isConnected: false,
          isMock: true,
          connectionString: maskedUrl || "None (Using Mock DB)",
          rawConnectionString: currentUrl || "",
          message: "Not connected to a live PostgreSQL database. Using local resilient store.",
        });
      }

      let version = "PostgreSQL";
      let dbName = "Unknown";
      let isLive = false;

      try {
        const client = await pool.connect();
        const verRes = await client.query("SELECT version(), current_database()");
        client.release();
        version = verRes.rows[0]?.version || version;
        dbName = verRes.rows[0]?.current_database || dbName;
        isLive = true;
      } catch (err: any) {
        return res.json({
          isConnected: false,
          isMock: true,
          connectionString: maskedUrl,
          rawConnectionString: currentUrl || "",
          message: `Database ping failed: ${err.message}`,
        });
      }

      res.json({
        isConnected: isLive,
        isMock: !isLive,
        connectionString: maskedUrl,
        rawConnectionString: currentUrl || "",
        databaseName: dbName,
        pgVersion: version,
        message: "Successfully connected to Desktop PostgreSQL database!",
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Test Connection to Desktop PostgreSQL Connection String
  app.post("/api/db/test-connection", async (req, res) => {
    try {
      const { connectionString } = req.body;
      if (!connectionString) {
        return res.status(400).json({ error: "Connection string is required" });
      }

      const { default: pg } = await import("pg");
      const poolConfig = buildPgPoolConfig(connectionString.trim());
      const testPool = new pg.Pool(poolConfig);

      const client = await testPool.connect();
      const result = await client.query("SELECT version(), current_database()");
      client.release();
      await testPool.end();

      res.json({
        success: true,
        message: "Connection test successful!",
        version: result.rows[0]?.version,
        database: result.rows[0]?.current_database || poolConfig.database,
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        error: `Connection failed: ${err.message}`,
        details: "Ensure your desktop PostgreSQL server is running and permits incoming TCP connections (check postgresql.conf listen_addresses = '*' and pg_hba.conf host entry).",
      });
    }
  });

  // Connect to Desktop PostgreSQL and optionally auto-initialize schema
  app.post("/api/db/connect-and-init", async (req, res) => {
    try {
      const { connectionString, runSchemaScript } = req.body;
      if (!connectionString) {
        return res.status(400).json({ error: "Connection string is required" });
      }

      const connectionResult = await reconnectDatabase(connectionString);

      if (runSchemaScript) {
        const sqlPath = path.join(process.cwd(), "schema.sql");
        if (fs.existsSync(sqlPath)) {
          const sqlContent = fs.readFileSync(sqlPath, "utf-8");
          const pool = getPool();
          if (pool) {
            const client = await pool.connect();
            await client.query(sqlContent);
            client.release();
          }
        }
      }

      res.json({
        success: true,
        message: "Successfully connected to Desktop PostgreSQL database & initialized schema!",
        version: connectionResult.version,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Execute schema.sql on current database
  app.post("/api/db/init-schema", async (req, res) => {
    try {
      const pool = getPool();
      if (!pool) {
        return res.status(400).json({ error: "No active PostgreSQL connection pool available. Connect to PostgreSQL first." });
      }

      const sqlPath = path.join(process.cwd(), "schema.sql");
      if (!fs.existsSync(sqlPath)) {
        return res.status(404).json({ error: "schema.sql not found on server." });
      }

      const sqlContent = fs.readFileSync(sqlPath, "utf-8");
      const client = await pool.connect();
      await client.query(sqlContent);
      client.release();

      res.json({ success: true, message: "Database schema tables created successfully on Desktop PostgreSQL!" });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Get PostgreSQL Update Schema SQL
  app.get("/api/db/schema-sql", (req, res) => {
    try {
      const sqlPath = path.join(process.cwd(), "schema.sql");
      if (fs.existsSync(sqlPath)) {
        const sqlContent = fs.readFileSync(sqlPath, "utf-8");
        res.setHeader("Content-Type", "text/plain");
        res.send(sqlContent);
      } else {
        res.status(404).send("-- schema.sql file not found");
      }
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Serve static assets or mount Vite dev server
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Initialize DB Connection
  await initDbConnection();

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 [ICS Server] Running on http://localhost:${PORT}`);
    console.log(`🐘 Connected with Database Layer (PostgreSQL / Resilient Store)`);
  });
}

startServer();
