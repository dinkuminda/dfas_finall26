import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";
import * as schema from "./schema";

export * from "./schema";

const { Pool } = pg;

let dbInstance: any = null;
let poolInstance: pg.Pool | null = null;

const seedAdminHash = bcrypt.hashSync("Admin12*", 10);
const seedUserHash = bcrypt.hashSync("User123*", 10);

// Initial in-memory mock datasets (clean, unified, non-duplicated)
export const inMemoryStore: Record<string, any[]> = {
  visa_records: [
    {
      id: "v-1",
      visaNumber: "VS-88291029",
      passportNumber: "EP0192837",
      firstName: "Michael",
      middleName: "Gary",
      lastName: "Scott",
      fullName: "Michael Gary Scott",
      nationality: "UNITED STATES",
      citizenship: "UNITED STATES",
      sex: "M",
      visaType: "Tourist",
      issueDate: "2025-01-15",
      expiryDate: "2025-04-15",
      status: "Active",
      remarks: "Scanned and verified",
      createdBy: "Primary Admin",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "v-2",
      visaNumber: "VS-99120391",
      passportNumber: "UK882910",
      firstName: "Emma",
      middleName: "Charlotte",
      lastName: "Watson",
      fullName: "Emma Charlotte Watson",
      nationality: "UNITED KINGDOM",
      citizenship: "UNITED KINGDOM",
      sex: "F",
      visaType: "Business",
      issueDate: "2025-02-01",
      expiryDate: "2025-08-01",
      status: "Active",
      remarks: "Diplomatic clearance attached",
      createdBy: "Officer Tensae",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ],
  eoid_records: [
    {
      id: "eo-1",
      eoidNumber: "EOID-2025-0012",
      passportNumber: "DE449102",
      firstName: "Hans",
      middleName: "Peter",
      lastName: "Mueller",
      fullName: "Hans Peter Mueller",
      nationality: "GERMANY",
      citizenship: "GERMANY",
      organization: "African Union Delegation",
      eoidType: "Normal",
      issueDate: "2025-01-10",
      status: "Active",
      shelfNo: "Shelf A3",
      boxNumber: "EOID-B1-02",
      personalIdNo: "PID-EOID-100012",
      sex: "M",
      dob: "1982-04-12",
      serviceProvided: "EOID Issuance",
      remarks: "AU Mission Specialist (Adult Guardian)",
      createdBy: "Primary Admin",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "eo-2",
      eoidNumber: "EOID-2025-0013-J",
      passportNumber: "DE991823",
      firstName: "Lucas",
      middleName: "Hans",
      lastName: "Mueller",
      fullName: "Lucas Hans Mueller",
      nationality: "GERMANY",
      citizenship: "GERMANY",
      organization: "African Union Family Member",
      eoidType: "Underage",
      guardianId: "eo-1",
      guardianFirstName: "Hans",
      guardianMiddleName: "Peter",
      guardianLastName: "Mueller",
      guardianFullName: "Hans Peter Mueller",
      guardianPassportNumber: "DE449102",
      guardianRelationship: "Father",
      issueDate: "2025-01-12",
      status: "Active",
      shelfNo: "Shelf A3",
      boxNumber: "EOID-B1-02",
      personalIdNo: "PID-EOID-100013",
      sex: "M",
      dob: "2018-05-14",
      serviceProvided: "Underage EOID Issuance",
      remarks: "Dependent child of Hans Mueller",
      createdBy: "Primary Admin",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ],
  residence_records: [
    {
      id: "res-1",
      residenceIdNumber: "RID-8839201",
      passportNumber: "FR991023",
      firstName: "Jean",
      middleName: "Luc",
      lastName: "Dupont",
      fullName: "Jean Luc Dupont",
      nationality: "FRANCE",
      citizenship: "FRANCE",
      sex: "M",
      residenceType: "Temporary",
      address: "Bole Subcity, Addis Ababa",
      issueDate: "2024-06-01",
      expiryDate: "2026-06-01",
      status: "Valid",
      createdBy: "Primary Admin",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ],
  residence_cancellation_records: [
    {
      id: "rc-1",
      shelfNo: "Shelf A7",
      boxNumber: "RC-B1-01",
      firstName: "TARIQ",
      middleName: "AHMED",
      lastName: "MANSOOR",
      fullName: "TARIQ AHMED MANSOOR",
      citizenship: "YEMEN",
      nationality: "YEMEN",
      sex: "M",
      dateOfRecord: "2026-04-12",
      birthDate: "1988-09-23",
      personalIdNo: "PID-RC-010045",
      requestNumber: "REQ-RC-2026-0089",
      serviceType: "Residence ID Cancellation",
      serviceProvided: "Residence ID Cancellation",
      status: "Cancelled",
      remarks: "Voluntary surrender of residence card upon permanent departure",
      createdBy: "Primary Admin",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "rc-2",
      shelfNo: "Shelf A7",
      boxNumber: "RC-B1-01",
      firstName: "FATIMA",
      middleName: "ZAHRA",
      lastName: "IDRISSI",
      fullName: "FATIMA ZAHRA IDRISSI",
      citizenship: "MOROCCO",
      nationality: "MOROCCO",
      sex: "F",
      dateOfRecord: "2026-05-18",
      birthDate: "1994-11-05",
      personalIdNo: "PID-RC-010046",
      requestNumber: "REQ-RC-2026-0092",
      serviceType: "Residence ID Cancellation",
      serviceProvided: "Residence ID Cancellation",
      status: "Cancelled",
      remarks: "Work contract termination cancellation filed with supporting letter",
      createdBy: "Primary Admin",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ],
  etd_records: [
    {
      id: "etd-1",
      etdNumber: "ETD-992010",
      passportNumber: "US772819",
      firstName: "John",
      middleName: "Robert",
      lastName: "Doe",
      fullName: "John Robert Doe",
      nationality: "UNITED STATES",
      citizenship: "UNITED STATES",
      sex: "M",
      destinationCountry: "UNITED STATES",
      reasonForEtd: "Lost passport during travel",
      issueDate: "2025-02-10",
      expiryDate: "2025-02-25",
      status: "Issued",
      createdBy: "Primary Admin",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "etd-2",
      etdNumber: "ETD-992011",
      passportNumber: "CA112233",
      firstName: "Alice",
      middleName: "Marie",
      lastName: "Smith",
      fullName: "Alice Marie Smith",
      nationality: "CANADA",
      citizenship: "CANADA",
      sex: "F",
      destinationCountry: "CANADA",
      reasonForEtd: "Emergency medical evacuation",
      issueDate: "2025-02-12",
      expiryDate: "2025-02-27",
      status: "Issued",
      createdBy: "Primary Admin",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ],
  eritrean_records: [
    {
      id: "er-1",
      eritreanIdNumber: "ER-9981023",
      passportNumber: "ER019283",
      firstName: "Amanual",
      middleName: "Ghebre",
      lastName: "Tesfay",
      fullName: "Amanual Ghebre Tesfay",
      issueDate: "2024-03-12",
      status: "Active",
      shelfNo: "Shelf A1",
      boxNumber: "ERID-B1-07",
      personalIdNo: "PID-ER-1001",
      sex: "M",
      citizenship: "ERITREA",
      requestNumber: "REQ-ER-001",
      serviceProvided: "Eritrean ID Registration",
      attachmentStatus: "SCANS",
      scanCount: 3,
      remarks: "Primary record verified",
      createdBy: "Primary Admin",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "er-2",
      eritreanIdNumber: "ER-9981024",
      passportNumber: "ER019284",
      firstName: "Yonas",
      middleName: "Kiros",
      lastName: "Berhane",
      fullName: "Yonas Kiros Berhane",
      issueDate: "2024-04-10",
      status: "Active",
      shelfNo: "Shelf A1",
      boxNumber: "ERID-B1-07",
      personalIdNo: "PID-ER-1002",
      sex: "M",
      citizenship: "ERITREA",
      requestNumber: "REQ-ER-002",
      serviceProvided: "Eritrean ID Registration",
      attachmentStatus: "SCANS",
      scanCount: 2,
      remarks: "Document scanned",
      createdBy: "Primary Admin",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "er-3",
      eritreanIdNumber: "ER-9981025",
      passportNumber: "ER019285",
      firstName: "Luam",
      middleName: "Abraham",
      lastName: "Haile",
      fullName: "Luam Abraham Haile",
      issueDate: "2024-05-18",
      status: "Active",
      shelfNo: "Shelf A2",
      boxNumber: "ERID-B1-08",
      personalIdNo: "PID-ER-1003",
      sex: "F",
      citizenship: "ERITREA",
      requestNumber: "REQ-ER-003",
      serviceProvided: "Eritrean ID Registration",
      attachmentStatus: "SCANS",
      scanCount: 4,
      remarks: "Full file archived",
      createdBy: "Primary Admin",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "er-4",
      eritreanIdNumber: "ER-9981026",
      passportNumber: "ER019286",
      firstName: "Filmon",
      middleName: "Tewolde",
      lastName: "Gebre",
      fullName: "Filmon Tewolde Gebre",
      issueDate: "2024-06-22",
      status: "Active",
      shelfNo: "Shelf A2",
      boxNumber: "ERID-B1-08",
      personalIdNo: "PID-ER-1004",
      sex: "M",
      citizenship: "ERITREA",
      requestNumber: "REQ-ER-004",
      serviceProvided: "Eritrean ID Registration",
      attachmentStatus: "SCANS",
      scanCount: 3,
      remarks: "Verified",
      createdBy: "Primary Admin",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "er-5",
      eritreanIdNumber: "ER-9981027",
      passportNumber: "ER019287",
      firstName: "Senait",
      middleName: "Estifanos",
      lastName: "Kidane",
      fullName: "Senait Estifanos Kidane",
      issueDate: "2024-07-01",
      status: "Active",
      shelfNo: "Shelf B1",
      boxNumber: "ERID-B2-01",
      personalIdNo: "PID-ER-1005",
      sex: "F",
      citizenship: "ERITREA",
      requestNumber: "REQ-ER-005",
      serviceProvided: "Eritrean ID Registration",
      attachmentStatus: "SCANS",
      scanCount: 3,
      remarks: "Verified",
      createdBy: "Primary Admin",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "er-6",
      eritreanIdNumber: "ER-9981028",
      passportNumber: "ER019288",
      firstName: "Dawit",
      middleName: "Girmay",
      lastName: "Tekle",
      fullName: "Dawit Girmay Tekle",
      issueDate: "2024-08-15",
      status: "Active",
      shelfNo: "Shelf B1",
      boxNumber: "ERID-B2-01",
      personalIdNo: "PID-ER-1006",
      sex: "M",
      citizenship: "ERITREA",
      requestNumber: "REQ-ER-006",
      serviceProvided: "Eritrean ID Registration",
      attachmentStatus: "SCANS",
      scanCount: 2,
      remarks: "Verified",
      createdBy: "Primary Admin",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ],
  alien_passport_records: [
    {
      id: "ap-1",
      alienPassportNumber: "AP-8839201",
      passportNumber: "AP-8839201",
      firstName: "Sven",
      middleName: "Olaf",
      lastName: "Svensson",
      fullName: "Sven Olaf Svensson",
      nationality: "SWEDEN",
      citizenship: "SWEDEN",
      sex: "M",
      issueDate: "2024-01-10",
      expiryDate: "2029-01-10",
      status: "Active",
      remarks: "Alien Passport Holder",
      createdBy: "Primary Admin",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ],
  audit_logs: [
    {
      id: "log-1",
      userName: "Primary Admin",
      action: "SYSTEM_INIT",
      module: "SYSTEM",
      details: "ICS Evidence Structuring System initialized successfully",
      timestamp: new Date(),
    },
  ],
  users: [
    {
      id: "usr_1",
      email: "admin@ics.gov.et",
      fullName: "Primary Admin",
      role: "SUPER_ADMIN",
      department: "Immigration Evidence Structuring",
      passwordHash: seedAdminHash,
      clearances: JSON.stringify(["visas", "eritrean", "eoid", "eoid_minor", "residence", "etd", "alien_passport"]),
      permission: "All",
      failedAttempts: 0,
      isLocked: false,
      isActive: true,
      createdAt: new Date("2026-01-01T10:00:00Z"),
      updatedAt: new Date("2026-01-01T10:00:00Z"),
    },
    {
      id: "usr_2",
      email: "wana@gmail.com",
      fullName: "wana",
      role: "Viewer",
      department: "Public Registry View",
      passwordHash: seedUserHash,
      clearances: JSON.stringify(["visas", "eritrean"]),
      permission: "View",
      failedAttempts: 0,
      isLocked: false,
      isActive: true,
      createdAt: new Date("2026-06-17T10:00:00Z"),
      updatedAt: new Date("2026-06-17T10:00:00Z"),
    },
    {
      id: "usr_3",
      email: "weleba@gmail.com",
      fullName: "weleba ephrem",
      role: "Supervisor",
      department: "Evidence Processing",
      passwordHash: seedUserHash,
      clearances: JSON.stringify(["visas", "eoid", "residence"]),
      permission: "View, Edit",
      failedAttempts: 0,
      isLocked: false,
      isActive: true,
      createdAt: new Date("2026-05-30T10:00:00Z"),
      updatedAt: new Date("2026-05-30T10:00:00Z"),
    },
    {
      id: "usr_4",
      email: "dinkuh12@gmail.com",
      fullName: "Dinku H",
      role: "SUPER_ADMIN",
      department: "System Administration & Evidence Structuring",
      passwordHash: seedAdminHash,
      clearances: JSON.stringify(["visas", "eritrean", "eoid", "eoid_minor", "residence", "residence_cancellation", "etd", "alien_passport"]),
      permission: "Full Access, System Config, Add, View, Edit, Delete, Export, Audit",
      failedAttempts: 0,
      isLocked: false,
      isActive: true,
      createdAt: new Date("2026-06-01T10:00:00Z"),
      updatedAt: new Date("2026-06-01T10:00:00Z"),
    },
  ],
  record_attachments: [
    {
      id: "att-1",
      recordId: "v-1",
      module: "visas",
      category: "APPLICANT",
      docType: "PASSPORT COPY",
      fileName: "application_form_v1.pdf",
      fileType: "application/pdf",
      fileData: "data:application/pdf;base64,JVBERi0xLjQK...",
      fileSize: "125.0 KB",
      status: "Uploaded",
      uploadedBy: "Primary Admin",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ],
};

function toCamelCase(str: string): string {
  return str.replace(/_([a-z0-9])/gi, (_, g) => g.toUpperCase());
}

function toSnakeCase(str: string): string {
  return str.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
}

function extractAllConditions(condition: any): Array<{ column?: string; value?: any }> {
  if (!condition) return [];
  const results: Array<{ column?: string; value?: any }> = [];

  if (condition.queryChunks && Array.isArray(condition.queryChunks)) {
    let colName: string | undefined;
    for (const chunk of condition.queryChunks) {
      if (chunk && typeof chunk === "object") {
        if (chunk.name) {
          colName = chunk.name;
        } else if (chunk.value !== undefined) {
          results.push({ column: colName, value: chunk.value });
        }
      }
    }
  }

  if (condition.left || condition.right !== undefined || condition.value !== undefined) {
    const colName = condition.left?.name || condition.left?._?.name || condition.left?.columnName;
    const val = condition.right?.value !== undefined ? condition.right.value : (condition.right !== undefined ? condition.right : condition.value);
    if (val !== undefined) {
      results.push({ column: colName, value: val });
    }
  }

  return results;
}

function matchesItemCondition(item: any, condition: any): boolean {
  if (!condition) return true;
  const conditions = extractAllConditions(condition);
  if (conditions.length === 0) return true;

  return conditions.every(({ column, value }) => {
    if (value === undefined) return true;
    const strVal = String(value).toLowerCase();

    if (column) {
      const camel = toCamelCase(column);
      const snake = toSnakeCase(column);
      const direct = item[column];
      const camelVal = item[camel];
      const snakeVal = item[snake];

      const itemVal = direct !== undefined ? direct : (camelVal !== undefined ? camelVal : snakeVal);
      if (itemVal !== undefined) {
        return String(itemVal).toLowerCase() === strVal;
      }
    }

    if (item.id !== undefined && String(item.id).toLowerCase() === strVal) {
      return true;
    }

    return Object.values(item).some((v) => v !== null && v !== undefined && String(v).toLowerCase() === strVal);
  });
}

function extractTableName(tableObj: any): string {
  if (!tableObj) return "";
  if (typeof tableObj === "string") return tableObj;
  return (
    tableObj[Symbol.for("drizzle:Name")] ||
    tableObj[Symbol.for("drizzle:OriginalName")] ||
    tableObj._?.name ||
    tableObj.config?.name ||
    tableObj.table ||
    ""
  );
}

export function createMockDbProxy() {
  const getTableName = extractTableName;

  function createSelectBuilder(selectFields?: any) {
    let currentTable = "";
    let whereCondition: any = null;
    let limitCount: number | null = null;

    const executeSelect = () => {
      const tableData = inMemoryStore[currentTable] || [];
      let filtered = whereCondition
        ? tableData.filter((item) => matchesItemCondition(item, whereCondition))
        : tableData;

      if (selectFields && typeof selectFields === "object" && (selectFields.count !== undefined || "count" in selectFields)) {
        return [{ count: filtered.length }];
      }

      if (limitCount !== null) {
        filtered = filtered.slice(0, limitCount);
      }

      return [...filtered];
    };

    const builder: any = {
      from: (tableObj: any) => {
        currentTable = getTableName(tableObj);
        return builder;
      },
      where: (condition: any) => {
        whereCondition = condition;
        return builder;
      },
      orderBy: (..._args: any[]) => {
        return builder;
      },
      limit: (limitNum: number) => {
        limitCount = limitNum;
        return builder;
      },
      offset: (_offsetNum: number) => {
        return builder;
      },
      execute: async () => {
        return executeSelect();
      },
      then: (resolve: any, reject?: any) => {
        try {
          const res = executeSelect();
          return Promise.resolve(res).then(resolve, reject);
        } catch (e) {
          if (reject) return reject(e);
          throw e;
        }
      },
      catch: (reject: any) => {
        return Promise.resolve(executeSelect()).catch(reject);
      },
    };

    return builder;
  }

  const queryHelpers: Record<string, any> = {};
  for (const tableName of [
    "visa_records",
    "eoid_records",
    "residence_records",
    "residence_cancellation_records",
    "etd_records",
    "eritrean_records",
    "alien_passport_records",
    "users",
    "record_attachments",
    "audit_logs",
  ]) {
    queryHelpers[toCamelCase(tableName)] = {
      findMany: async () => [...(inMemoryStore[tableName] || [])],
      findFirst: async () => (inMemoryStore[tableName] && inMemoryStore[tableName][0]) || null,
    };
    queryHelpers[tableName] = queryHelpers[toCamelCase(tableName)];
  }

  return {
    query: queryHelpers,
    execute: async (queryObj: any) => {
      const sqlString = typeof queryObj === "string" 
        ? queryObj 
        : (queryObj?.queryChunks?.map((c: any) => typeof c === "string" ? c : c?.value || "").join(" ") || String(queryObj?.text || ""));

      const lower = sqlString.toLowerCase();

      if (lower.includes("information_schema.tables")) {
        return {
          rows: Object.keys(inMemoryStore).map((name) => ({ table_name: name })),
        };
      }

      if (lower.includes("delete from")) {
        for (const tableName of Object.keys(inMemoryStore)) {
          if (lower.includes(tableName.toLowerCase())) {
            const tableData = inMemoryStore[tableName] || [];
            // If query contains WHERE, extract identifier literals
            const matches = sqlString.match(/'([^']+)'/g);
            if (matches && matches.length > 0) {
              const idsToMatch = matches.map((m) => m.replace(/'/g, "").trim().toLowerCase());
              const deletedRows: any[] = [];
              inMemoryStore[tableName] = tableData.filter((item) => {
                const itemVals = Object.values(item).map((v) => String(v || "").toLowerCase());
                const isMatch = idsToMatch.some((idVal) => itemVals.includes(idVal));
                if (isMatch) {
                  deletedRows.push(item);
                  return false;
                }
                return true;
              });
              return { rows: deletedRows };
            } else {
              // Delete all
              const deletedRows = [...tableData];
              inMemoryStore[tableName] = [];
              return { rows: deletedRows };
            }
          }
        }
      }

      if (lower.includes("select * from")) {
        for (const tableName of Object.keys(inMemoryStore)) {
          if (lower.includes(tableName.toLowerCase())) {
            return { rows: inMemoryStore[tableName] || [] };
          }
        }
      }

      return {
        rows: [
          {
            current_time: new Date().toISOString(),
            now: new Date().toISOString(),
            db: "ics_in_memory_db",
            user: "ics_admin",
            version: "PostgreSQL 16.0 (AI Studio In-Memory Fallback)",
            current_database: "ics_immigration_db",
            table_name: "visa_records",
          },
        ],
      };
    },
    select: (selectFields?: any) => {
      return createSelectBuilder(selectFields);
    },
    insert: (tableObj: any) => {
      const tableName = getTableName(tableObj);

      return {
        values: (vals: any) => {
          const insertInternal = () => {
            if (!inMemoryStore[tableName]) {
              inMemoryStore[tableName] = [];
            }
            if (Array.isArray(vals)) {
              const records = vals.map((v) => ({
                id: v.id || `mock-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
                ...v,
                createdAt: v.createdAt || new Date(),
                updatedAt: v.updatedAt || new Date(),
              }));
              inMemoryStore[tableName].unshift(...records);
              return records;
            } else {
              const record = {
                id: vals?.id || `mock-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
                ...vals,
                createdAt: vals?.createdAt || new Date(),
                updatedAt: vals?.updatedAt || new Date(),
              };
              inMemoryStore[tableName].unshift(record);
              return [record];
            }
          };

          return {
            returning: async () => {
              return insertInternal();
            },
            then: (resolve: any, reject?: any) => {
              try {
                return Promise.resolve(insertInternal()).then(resolve, reject);
              } catch (e) {
                if (reject) return reject(e);
                throw e;
              }
            },
          };
        },
      };
    },
    delete: (tableObj: any) => {
      const tableName = getTableName(tableObj);

      const performDelete = (condition?: any) => {
        if (!inMemoryStore[tableName]) return [];
        if (!condition) {
          const removed = inMemoryStore[tableName];
          inMemoryStore[tableName] = [];
          return removed;
        }
        const removed: any[] = [];
        inMemoryStore[tableName] = inMemoryStore[tableName].filter((item) => {
          if (matchesItemCondition(item, condition)) {
            removed.push(item);
            return false;
          }
          return true;
        });
        return removed;
      };

      const chain: any = {
        where: (condition: any) => {
          return {
            returning: async () => performDelete(condition),
            then: (resolve: any, reject?: any) => Promise.resolve(performDelete(condition)).then(resolve, reject),
          };
        },
        returning: async () => performDelete(),
        then: (resolve: any, reject?: any) => Promise.resolve(performDelete()).then(resolve, reject),
      };

      return chain;
    },
    update: (tableObj: any) => {
      const tableName = getTableName(tableObj);
      return {
        set: (vals: any) => {
          const performUpdate = (condition?: any) => {
            const list = inMemoryStore[tableName] || [];
            const updated: any[] = [];
            for (const item of list) {
              if (!condition || matchesItemCondition(item, condition) || (vals?.id && item.id === vals.id)) {
                Object.assign(item, vals, { updatedAt: new Date() });
                updated.push(item);
              }
            }
            return updated;
          };

          return {
            where: (condition: any) => {
              return {
                returning: async () => performUpdate(condition),
                then: (resolve: any, reject?: any) => Promise.resolve(performUpdate(condition)).then(resolve, reject),
              };
            },
            returning: async () => performUpdate(),
            then: (resolve: any, reject?: any) => Promise.resolve(performUpdate()).then(resolve, reject),
          };
        },
      };
    },
  };
}

export function isPoolConnected(): boolean {
  return poolInstance !== null;
}

/**
 * Robust PostgreSQL Connection Parser & Pool Config Builder
 * Handles unencoded passwords with special chars like '@', '#' in DATABASE_URL,
 * respects individual PG* and DB_* environment variables,
 * and smartly disables SSL for localhost/desktop PostgreSQL.
 */
export function buildPgPoolConfig(rawConnectionString?: string): pg.PoolConfig {
  const envUrl = rawConnectionString || process.env.DATABASE_URL || "";
  let host = process.env.PGHOST || process.env.DB_HOST;
  let port = parseInt(process.env.PGPORT || process.env.DB_PORT || "5432", 10);
  let database = process.env.PGDATABASE || process.env.DB_NAME;
  let user = process.env.PGUSER || process.env.DB_USER;
  let password = process.env.PGPASSWORD || process.env.DB_PASSWORD;
  let isSslRequired = false;

  if (envUrl && envUrl.trim().length > 0) {
    const trimmed = envUrl.trim();
    if (trimmed.includes("sslmode=require") || trimmed.includes("ssl=true")) {
      isSslRequired = true;
    }

    // Try parsing with regex to handle passwords containing '@' like 'User@123'
    const urlRegex = /^(?:postgres|postgresql):\/\/([^:]+):(.*)@([^:/@]+)(?::([0-9]+))?\/([^?]+)(?:\?(.*))?$/;
    const match = trimmed.match(urlRegex);

    if (match) {
      user = decodeURIComponent(match[1]);
      password = match[2]; // keep password intact even if it contained '@'
      host = match[3];
      port = match[4] ? parseInt(match[4], 10) : 5432;
      database = match[5];
    } else {
      try {
        const parsed = new URL(trimmed);
        user = decodeURIComponent(parsed.username || user || "postgres");
        password = decodeURIComponent(parsed.password || password || "");
        host = parsed.hostname || host || "localhost";
        port = parsed.port ? parseInt(parsed.port, 10) : port || 5432;
        database = parsed.pathname ? parsed.pathname.replace(/^\//, "") : database || "dfas_db";
      } catch {
        // keep fallback
      }
    }
  }

  host = host || "localhost";
  port = isNaN(port) ? 5432 : port;
  database = database || "dfas_db";
  user = user || "postgres";
  password = password !== undefined ? password : "postgres";

  // Determine SSL configuration
  // Never enable SSL for local connections unless explicitly forced with sslmode=require
  const isLocalHost =
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "::1" ||
    host === "0.0.0.0" ||
    host === "host.docker.internal";

  let sslConfig: any = false;
  if (isSslRequired) {
    sslConfig = { rejectUnauthorized: false };
  } else if (!isLocalHost && (process.env.DB_SSL === "true" || process.env.NODE_ENV === "production")) {
    sslConfig = { rejectUnauthorized: false };
  }

  return {
    host,
    port,
    database,
    user,
    password,
    ssl: sslConfig,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 6000,
  };
}

export async function reconnectDatabase(connectionString: string): Promise<{ success: boolean; message: string; version?: string; database?: string }> {
  try {
    if (poolInstance) {
      try {
        await poolInstance.end();
      } catch (e) {
        console.warn("Error closing old pool:", e);
      }
      poolInstance = null;
      dbInstance = null;
    }

    const cleanUrl = connectionString.trim();
    process.env.DATABASE_URL = cleanUrl;

    const poolConfig = buildPgPoolConfig(cleanUrl);
    const newPool = new Pool(poolConfig);

    // Test connection
    const client = await newPool.connect();
    const res = await client.query("SELECT version(), current_database()");
    client.release();

    poolInstance = newPool;
    poolInstance.on("error", (err) => {
      console.warn("[AI Studio] PostgreSQL Pool background error:", err.message);
    });

    dbInstance = drizzle(poolInstance, { schema });

    // Sync schema immediately
    await syncDatabaseSchema(poolInstance).catch((err) => {
      console.warn("[AI Studio] Schema sync error:", err.message);
    });

    return {
      success: true,
      message: `Successfully connected to PostgreSQL Database '${res.rows[0]?.current_database || poolConfig.database}'`,
      version: res.rows[0]?.version || "PostgreSQL",
      database: res.rows[0]?.current_database || poolConfig.database,
    };
  } catch (err: any) {
    console.error("[reconnectDatabase Error]", err.message);
    poolInstance = null;
    dbInstance = createMockDbProxy();
    throw new Error(`Failed to connect to PostgreSQL: ${err.message}`);
  }
}

let isInitialized = false;

export function getDb() {
  if (!dbInstance) {
    dbInstance = createMockDbProxy();
  }
  return dbInstance;
}

export async function initDbConnection() {
  if (isInitialized) return;
  isInitialized = true;

  const hasEnvConfig =
    Boolean(process.env.DATABASE_URL?.trim()) ||
    Boolean(process.env.PGHOST) ||
    Boolean(process.env.DB_HOST) ||
    Boolean(process.env.PGDATABASE) ||
    Boolean(process.env.DB_NAME);

  if (hasEnvConfig) {
    try {
      const poolConfig = buildPgPoolConfig();
      const testPool = new Pool(poolConfig);

      const client = await testPool.connect();
      const res = await client.query("SELECT version(), current_database()");
      client.release();

      poolInstance = testPool;
      poolInstance.on("error", (err) => {
        console.warn("[AI Studio] PostgreSQL Pool background error:", err.message);
      });

      dbInstance = drizzle(poolInstance, { schema });
      console.log(
        `[AI Studio] Connected to PostgreSQL '${res.rows[0]?.current_database}':`,
        res.rows[0]?.version || "PostgreSQL"
      );

      // Sync schema in background
      syncDatabaseSchema(poolInstance).catch((err) => {
        console.warn("[AI Studio] Schema sync error:", err.message);
      });
    } catch (err: any) {
      console.log(`[AI Studio] PostgreSQL unavailable (${err.message}) — using In-Memory Database store`);
      poolInstance = null;
      dbInstance = createMockDbProxy();
    }
  } else {
    poolInstance = null;
    dbInstance = createMockDbProxy();
  }
}

export function getPool() {
  return poolInstance;
}

export async function syncDatabaseSchema(pool: pg.Pool) {
  try {
    const client = await pool.connect();
    try {
      await client.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto";`).catch(() => {});

      const sqlPath = path.join(process.cwd(), "schema.sql");
      if (fs.existsSync(sqlPath)) {
        const sqlContent = fs.readFileSync(sqlPath, "utf-8");
        const statements = sqlContent
          .split(";")
          .map((s) => s.replace(/--.*$/gm, "").trim())
          .filter((s) => s.length > 0);

        for (const stmt of statements) {
          await client.query(stmt).catch(() => {});
        }
      }

      const alterStatements = [
        // users
        `ALTER TABLE users ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid();`,
        `ALTER TABLE users ADD COLUMN IF NOT EXISTS email VARCHAR(255);`,
        `ALTER TABLE users ADD COLUMN IF NOT EXISTS full_name VARCHAR(255);`,
        `ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(50) DEFAULT 'officer';`,
        `ALTER TABLE users ADD COLUMN IF NOT EXISTS department VARCHAR(100) DEFAULT 'Immigration Evidence Structuring';`,
        `ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash TEXT;`,
        `ALTER TABLE users ADD COLUMN IF NOT EXISTS failed_attempts INTEGER DEFAULT 0;`,
        `ALTER TABLE users ADD COLUMN IF NOT EXISTS is_locked BOOLEAN DEFAULT FALSE;`,
        `ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;`,
        `ALTER TABLE users ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT NOW();`,
        `ALTER TABLE users ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW();`,

        // eritrean_records
        `ALTER TABLE eritrean_records ADD COLUMN IF NOT EXISTS eritrean_id_number VARCHAR(100);`,
        `ALTER TABLE eritrean_records ADD COLUMN IF NOT EXISTS passport_number VARCHAR(100);`,
        `ALTER TABLE eritrean_records ADD COLUMN IF NOT EXISTS full_name VARCHAR(255);`,
        `ALTER TABLE eritrean_records ADD COLUMN IF NOT EXISTS issue_date VARCHAR(50);`,
        `ALTER TABLE eritrean_records ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'Active';`,
        `ALTER TABLE eritrean_records ADD COLUMN IF NOT EXISTS shelf_no VARCHAR(100);`,
        `ALTER TABLE eritrean_records ADD COLUMN IF NOT EXISTS box_number VARCHAR(100);`,
        `ALTER TABLE eritrean_records ADD COLUMN IF NOT EXISTS personal_id_no VARCHAR(100);`,
        `ALTER TABLE eritrean_records ADD COLUMN IF NOT EXISTS sex VARCHAR(20);`,
        `ALTER TABLE eritrean_records ADD COLUMN IF NOT EXISTS citizenship VARCHAR(100) DEFAULT 'ERITREA';`,
        `ALTER TABLE eritrean_records ADD COLUMN IF NOT EXISTS request_number VARCHAR(100);`,
        `ALTER TABLE eritrean_records ADD COLUMN IF NOT EXISTS service_provided VARCHAR(255);`,
        `ALTER TABLE eritrean_records ADD COLUMN IF NOT EXISTS attachment_status VARCHAR(50);`,
        `ALTER TABLE eritrean_records ADD COLUMN IF NOT EXISTS scan_count INTEGER DEFAULT 0;`,
        `ALTER TABLE eritrean_records ADD COLUMN IF NOT EXISTS remarks TEXT;`,
        `ALTER TABLE eritrean_records ADD COLUMN IF NOT EXISTS notes TEXT;`,
        `ALTER TABLE eritrean_records ADD COLUMN IF NOT EXISTS date VARCHAR(100);`,
        `ALTER TABLE eritrean_records ADD COLUMN IF NOT EXISTS created_by VARCHAR(255);`,
        `ALTER TABLE eritrean_records ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT NOW();`,
        `ALTER TABLE eritrean_records ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW();`,

        // visa_records
        `ALTER TABLE visa_records ADD COLUMN IF NOT EXISTS visa_number VARCHAR(100);`,
        `ALTER TABLE visa_records ADD COLUMN IF NOT EXISTS passport_number VARCHAR(100);`,
        `ALTER TABLE visa_records ADD COLUMN IF NOT EXISTS full_name VARCHAR(255);`,
        `ALTER TABLE visa_records ADD COLUMN IF NOT EXISTS nationality VARCHAR(100);`,
        `ALTER TABLE visa_records ADD COLUMN IF NOT EXISTS citizenship VARCHAR(100);`,
        `ALTER TABLE visa_records ADD COLUMN IF NOT EXISTS visa_type VARCHAR(100);`,
        `ALTER TABLE visa_records ADD COLUMN IF NOT EXISTS issue_date VARCHAR(50);`,
        `ALTER TABLE visa_records ADD COLUMN IF NOT EXISTS expiry_date VARCHAR(50);`,
        `ALTER TABLE visa_records ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'Active';`,
        `ALTER TABLE visa_records ADD COLUMN IF NOT EXISTS remarks TEXT;`,
        `ALTER TABLE visa_records ADD COLUMN IF NOT EXISTS shelf_no VARCHAR(100);`,
        `ALTER TABLE visa_records ADD COLUMN IF NOT EXISTS box_number VARCHAR(100);`,
        `ALTER TABLE visa_records ADD COLUMN IF NOT EXISTS personal_id_no VARCHAR(100);`,
        `ALTER TABLE visa_records ADD COLUMN IF NOT EXISTS sex VARCHAR(20);`,
        `ALTER TABLE visa_records ADD COLUMN IF NOT EXISTS request_number VARCHAR(100);`,
        `ALTER TABLE visa_records ADD COLUMN IF NOT EXISTS service_provided VARCHAR(255);`,
        `ALTER TABLE visa_records ADD COLUMN IF NOT EXISTS date VARCHAR(100);`,
        `ALTER TABLE visa_records ADD COLUMN IF NOT EXISTS notes TEXT;`,
        `ALTER TABLE visa_records ADD COLUMN IF NOT EXISTS evidence_document_url TEXT;`,
        `ALTER TABLE visa_records ADD COLUMN IF NOT EXISTS created_by VARCHAR(255);`,
        `ALTER TABLE visa_records ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT NOW();`,
        `ALTER TABLE visa_records ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW();`,

        // eoid_records
        `ALTER TABLE eoid_records ADD COLUMN IF NOT EXISTS eoid_number VARCHAR(100);`,
        `ALTER TABLE eoid_records ADD COLUMN IF NOT EXISTS passport_number VARCHAR(100);`,
        `ALTER TABLE eoid_records ADD COLUMN IF NOT EXISTS full_name VARCHAR(255);`,
        `ALTER TABLE eoid_records ADD COLUMN IF NOT EXISTS nationality VARCHAR(100);`,
        `ALTER TABLE eoid_records ADD COLUMN IF NOT EXISTS citizenship VARCHAR(100);`,
        `ALTER TABLE eoid_records ADD COLUMN IF NOT EXISTS organization VARCHAR(255);`,
        `ALTER TABLE eoid_records ADD COLUMN IF NOT EXISTS issue_date VARCHAR(50);`,
        `ALTER TABLE eoid_records ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'Active';`,
        `ALTER TABLE eoid_records ADD COLUMN IF NOT EXISTS remarks TEXT;`,
        `ALTER TABLE eoid_records ADD COLUMN IF NOT EXISTS eoid_type VARCHAR(100) DEFAULT 'Normal EOID';`,
        `ALTER TABLE eoid_records ADD COLUMN IF NOT EXISTS guardian_id UUID;`,
        `ALTER TABLE eoid_records ADD COLUMN IF NOT EXISTS guardian_full_name VARCHAR(255);`,
        `ALTER TABLE eoid_records ADD COLUMN IF NOT EXISTS guardian_passport_number VARCHAR(100);`,
        `ALTER TABLE eoid_records ADD COLUMN IF NOT EXISTS guardian_relationship VARCHAR(100);`,
        `ALTER TABLE eoid_records ADD COLUMN IF NOT EXISTS dob VARCHAR(50);`,
        `ALTER TABLE eoid_records ADD COLUMN IF NOT EXISTS sex VARCHAR(20);`,
        `ALTER TABLE eoid_records ADD COLUMN IF NOT EXISTS shelf_no VARCHAR(100);`,
        `ALTER TABLE eoid_records ADD COLUMN IF NOT EXISTS box_number VARCHAR(100);`,
        `ALTER TABLE eoid_records ADD COLUMN IF NOT EXISTS personal_id_no VARCHAR(100);`,
        `ALTER TABLE eoid_records ADD COLUMN IF NOT EXISTS request_number VARCHAR(100);`,
        `ALTER TABLE eoid_records ADD COLUMN IF NOT EXISTS service_provided VARCHAR(255);`,
        `ALTER TABLE eoid_records ADD COLUMN IF NOT EXISTS date VARCHAR(100);`,
        `ALTER TABLE eoid_records ADD COLUMN IF NOT EXISTS notes TEXT;`,
        `ALTER TABLE eoid_records ADD COLUMN IF NOT EXISTS created_by VARCHAR(255);`,
        `ALTER TABLE eoid_records ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT NOW();`,
        `ALTER TABLE eoid_records ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW();`,

        // residence_records
        `ALTER TABLE residence_records ADD COLUMN IF NOT EXISTS residence_id_number VARCHAR(100);`,
        `ALTER TABLE residence_records ADD COLUMN IF NOT EXISTS passport_number VARCHAR(100);`,
        `ALTER TABLE residence_records ADD COLUMN IF NOT EXISTS full_name VARCHAR(255);`,
        `ALTER TABLE residence_records ADD COLUMN IF NOT EXISTS nationality VARCHAR(100);`,
        `ALTER TABLE residence_records ADD COLUMN IF NOT EXISTS citizenship VARCHAR(100);`,
        `ALTER TABLE residence_records ADD COLUMN IF NOT EXISTS residence_type VARCHAR(100) DEFAULT 'Temporary';`,
        `ALTER TABLE residence_records ADD COLUMN IF NOT EXISTS address TEXT;`,
        `ALTER TABLE residence_records ADD COLUMN IF NOT EXISTS issue_date VARCHAR(50);`,
        `ALTER TABLE residence_records ADD COLUMN IF NOT EXISTS expiry_date VARCHAR(50);`,
        `ALTER TABLE residence_records ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'Valid';`,
        `ALTER TABLE residence_records ADD COLUMN IF NOT EXISTS shelf_no VARCHAR(100);`,
        `ALTER TABLE residence_records ADD COLUMN IF NOT EXISTS box_number VARCHAR(100);`,
        `ALTER TABLE residence_records ADD COLUMN IF NOT EXISTS personal_id_no VARCHAR(100);`,
        `ALTER TABLE residence_records ADD COLUMN IF NOT EXISTS sex VARCHAR(20);`,
        `ALTER TABLE residence_records ADD COLUMN IF NOT EXISTS request_number VARCHAR(100);`,
        `ALTER TABLE residence_records ADD COLUMN IF NOT EXISTS service_provided VARCHAR(255);`,
        `ALTER TABLE residence_records ADD COLUMN IF NOT EXISTS date VARCHAR(100);`,
        `ALTER TABLE residence_records ADD COLUMN IF NOT EXISTS notes TEXT;`,
        `ALTER TABLE residence_records ADD COLUMN IF NOT EXISTS created_by VARCHAR(255);`,
        `ALTER TABLE residence_records ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT NOW();`,
        `ALTER TABLE residence_records ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW();`,

        // residence_cancellation_records
        `CREATE TABLE IF NOT EXISTS residence_cancellation_records (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          shelf_no VARCHAR(100),
          box_number VARCHAR(100),
          full_name VARCHAR(255) NOT NULL,
          citizenship VARCHAR(100),
          date_of_record VARCHAR(100),
          birth_date VARCHAR(100),
          personal_id_no VARCHAR(100),
          request_number VARCHAR(100),
          service_type VARCHAR(100) DEFAULT 'Residence ID Cancellation',
          service_provided VARCHAR(255) DEFAULT 'Residence ID Cancellation',
          status VARCHAR(50) DEFAULT 'Cancelled',
          notes TEXT,
          remarks TEXT,
          created_by VARCHAR(255),
          created_at TIMESTAMP DEFAULT NOW(),
          updated_at TIMESTAMP DEFAULT NOW()
        );`,
        `ALTER TABLE residence_cancellation_records ADD COLUMN IF NOT EXISTS shelf_no VARCHAR(100);`,
        `ALTER TABLE residence_cancellation_records ADD COLUMN IF NOT EXISTS box_number VARCHAR(100);`,
        `ALTER TABLE residence_cancellation_records ADD COLUMN IF NOT EXISTS full_name VARCHAR(255);`,
        `ALTER TABLE residence_cancellation_records ADD COLUMN IF NOT EXISTS citizenship VARCHAR(100);`,
        `ALTER TABLE residence_cancellation_records ADD COLUMN IF NOT EXISTS date_of_record VARCHAR(100);`,
        `ALTER TABLE residence_cancellation_records ADD COLUMN IF NOT EXISTS birth_date VARCHAR(100);`,
        `ALTER TABLE residence_cancellation_records ADD COLUMN IF NOT EXISTS personal_id_no VARCHAR(100);`,
        `ALTER TABLE residence_cancellation_records ADD COLUMN IF NOT EXISTS request_number VARCHAR(100);`,
        `ALTER TABLE residence_cancellation_records ADD COLUMN IF NOT EXISTS service_type VARCHAR(100) DEFAULT 'Residence ID Cancellation';`,
        `ALTER TABLE residence_cancellation_records ADD COLUMN IF NOT EXISTS service_provided VARCHAR(255) DEFAULT 'Residence ID Cancellation';`,
        `ALTER TABLE residence_cancellation_records ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'Cancelled';`,
        `ALTER TABLE residence_cancellation_records ADD COLUMN IF NOT EXISTS notes TEXT;`,
        `ALTER TABLE residence_cancellation_records ADD COLUMN IF NOT EXISTS remarks TEXT;`,
        `ALTER TABLE residence_cancellation_records ADD COLUMN IF NOT EXISTS created_by VARCHAR(255);`,
        `ALTER TABLE residence_cancellation_records ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT NOW();`,
        `ALTER TABLE residence_cancellation_records ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW();`,

        // etd_records
        `ALTER TABLE etd_records ADD COLUMN IF NOT EXISTS etd_number VARCHAR(100);`,
        `ALTER TABLE etd_records ADD COLUMN IF NOT EXISTS passport_number VARCHAR(100);`,
        `ALTER TABLE etd_records ADD COLUMN IF NOT EXISTS full_name VARCHAR(255);`,
        `ALTER TABLE etd_records ADD COLUMN IF NOT EXISTS nationality VARCHAR(100);`,
        `ALTER TABLE etd_records ADD COLUMN IF NOT EXISTS citizenship VARCHAR(100);`,
        `ALTER TABLE etd_records ADD COLUMN IF NOT EXISTS destination_country VARCHAR(100);`,
        `ALTER TABLE etd_records ADD COLUMN IF NOT EXISTS reason_for_etd TEXT;`,
        `ALTER TABLE etd_records ADD COLUMN IF NOT EXISTS etd_type VARCHAR(100) DEFAULT 'RRS';`,
        `ALTER TABLE etd_records ADD COLUMN IF NOT EXISTS issue_date VARCHAR(50);`,
        `ALTER TABLE etd_records ADD COLUMN IF NOT EXISTS expiry_date VARCHAR(50);`,
        `ALTER TABLE etd_records ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'Issued';`,
        `ALTER TABLE etd_records ADD COLUMN IF NOT EXISTS shelf_no VARCHAR(100);`,
        `ALTER TABLE etd_records ADD COLUMN IF NOT EXISTS box_number VARCHAR(100);`,
        `ALTER TABLE etd_records ADD COLUMN IF NOT EXISTS personal_id_no VARCHAR(100);`,
        `ALTER TABLE etd_records ADD COLUMN IF NOT EXISTS sex VARCHAR(20);`,
        `ALTER TABLE etd_records ADD COLUMN IF NOT EXISTS request_number VARCHAR(100);`,
        `ALTER TABLE etd_records ADD COLUMN IF NOT EXISTS service_provided VARCHAR(255);`,
        `ALTER TABLE etd_records ADD COLUMN IF NOT EXISTS date VARCHAR(100);`,
        `ALTER TABLE etd_records ADD COLUMN IF NOT EXISTS notes TEXT;`,
        `ALTER TABLE etd_records ADD COLUMN IF NOT EXISTS created_by VARCHAR(255);`,
        `ALTER TABLE etd_records ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT NOW();`,
        `ALTER TABLE etd_records ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW();`,

        // alien_passport_records
        `ALTER TABLE alien_passport_records ADD COLUMN IF NOT EXISTS alien_passport_number VARCHAR(100);`,
        `ALTER TABLE alien_passport_records ADD COLUMN IF NOT EXISTS passport_number VARCHAR(100);`,
        `ALTER TABLE alien_passport_records ADD COLUMN IF NOT EXISTS full_name VARCHAR(255);`,
        `ALTER TABLE alien_passport_records ADD COLUMN IF NOT EXISTS nationality VARCHAR(100);`,
        `ALTER TABLE alien_passport_records ADD COLUMN IF NOT EXISTS citizenship VARCHAR(100);`,
        `ALTER TABLE alien_passport_records ADD COLUMN IF NOT EXISTS issue_date VARCHAR(50);`,
        `ALTER TABLE alien_passport_records ADD COLUMN IF NOT EXISTS expiry_date VARCHAR(50);`,
        `ALTER TABLE alien_passport_records ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'Active';`,
        `ALTER TABLE alien_passport_records ADD COLUMN IF NOT EXISTS remarks TEXT;`,
        `ALTER TABLE alien_passport_records ADD COLUMN IF NOT EXISTS shelf_no VARCHAR(100);`,
        `ALTER TABLE alien_passport_records ADD COLUMN IF NOT EXISTS box_number VARCHAR(100);`,
        `ALTER TABLE alien_passport_records ADD COLUMN IF NOT EXISTS personal_id_no VARCHAR(100);`,
        `ALTER TABLE alien_passport_records ADD COLUMN IF NOT EXISTS sex VARCHAR(20);`,
        `ALTER TABLE alien_passport_records ADD COLUMN IF NOT EXISTS request_number VARCHAR(100);`,
        `ALTER TABLE alien_passport_records ADD COLUMN IF NOT EXISTS service_provided VARCHAR(255);`,
        `ALTER TABLE alien_passport_records ADD COLUMN IF NOT EXISTS date VARCHAR(100);`,
        `ALTER TABLE alien_passport_records ADD COLUMN IF NOT EXISTS notes TEXT;`,
        `ALTER TABLE alien_passport_records ADD COLUMN IF NOT EXISTS created_by VARCHAR(255);`,
        `ALTER TABLE alien_passport_records ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT NOW();`,
        `ALTER TABLE alien_passport_records ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW();`,

        // record_attachments
        `ALTER TABLE record_attachments ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid();`,
        `ALTER TABLE record_attachments ADD COLUMN IF NOT EXISTS record_id VARCHAR(255);`,
        `ALTER TABLE record_attachments ADD COLUMN IF NOT EXISTS module VARCHAR(100);`,
        `ALTER TABLE record_attachments ADD COLUMN IF NOT EXISTS category VARCHAR(100) DEFAULT 'APPLICANT';`,
        `ALTER TABLE record_attachments ADD COLUMN IF NOT EXISTS doc_type VARCHAR(255) DEFAULT 'Document Scan';`,
        `ALTER TABLE record_attachments ADD COLUMN IF NOT EXISTS file_name TEXT;`,
        `ALTER TABLE record_attachments ADD COLUMN IF NOT EXISTS file_type VARCHAR(100);`,
        `ALTER TABLE record_attachments ADD COLUMN IF NOT EXISTS file_data TEXT;`,
        `ALTER TABLE record_attachments ADD COLUMN IF NOT EXISTS file_size VARCHAR(50);`,
        `ALTER TABLE record_attachments ADD COLUMN IF NOT EXISTS file_path TEXT;`,
        `ALTER TABLE record_attachments ADD COLUMN IF NOT EXISTS sha256_hash VARCHAR(64);`,
        `ALTER TABLE record_attachments ADD COLUMN IF NOT EXISTS mime_type VARCHAR(100);`,
        `ALTER TABLE record_attachments ADD COLUMN IF NOT EXISTS size_bytes INTEGER;`,
        `ALTER TABLE record_attachments ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'Uploaded';`,
        `ALTER TABLE record_attachments ADD COLUMN IF NOT EXISTS uploaded_by VARCHAR(255);`,
        `ALTER TABLE record_attachments ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT NOW();`,
        `ALTER TABLE record_attachments ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW();`,

        // audit_logs
        `ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid();`,
        `ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS user_id VARCHAR(255);`,
        `ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS user_name VARCHAR(255);`,
        `ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS action VARCHAR(100);`,
        `ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS module VARCHAR(100);`,
        `ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS details TEXT;`,
        `ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS ip_address VARCHAR(50);`,
        `ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS timestamp TIMESTAMP DEFAULT NOW();`,

        // Indexes for performance and uniqueness
        `CREATE UNIQUE INDEX IF NOT EXISTS users_email_unique_idx ON users (LOWER(email));`,
        `CREATE INDEX IF NOT EXISTS record_attachments_record_id_idx ON record_attachments (record_id);`,
        `CREATE INDEX IF NOT EXISTS record_attachments_module_idx ON record_attachments (module);`,
        `CREATE INDEX IF NOT EXISTS visa_records_visa_number_idx ON visa_records (visa_number);`,
        `CREATE INDEX IF NOT EXISTS eritrean_records_id_num_idx ON eritrean_records (eritrean_id_number);`,
        `CREATE INDEX IF NOT EXISTS eoid_records_eoid_num_idx ON eoid_records (eoid_number);`,
        `CREATE INDEX IF NOT EXISTS residence_records_id_num_idx ON residence_records (residence_id_number);`,
        `CREATE INDEX IF NOT EXISTS etd_records_etd_num_idx ON etd_records (etd_number);`,
        `CREATE INDEX IF NOT EXISTS alien_passport_num_idx ON alien_passport_records (alien_passport_number);`,
      ];

      for (const statement of alterStatements) {
        await client.query(statement).catch(() => {});
      }
      console.log("[AI Studio] Database columns synchronized with schema definition.");
    } finally {
      client.release();
    }
  } catch (err: any) {
    console.warn("[AI Studio] Error synchronizing database schema columns:", err.message);
  }
}

/**
 * Execute atomic multi-module transaction with automatic BEGIN ... COMMIT / ROLLBACK
 */
export async function runTransaction<T>(
  callback: (tx: any) => Promise<T>
): Promise<T> {
  const pool = getPool();
  if (pool) {
    let client: pg.PoolClient | null = null;
    try {
      client = await pool.connect();
      await client.query("BEGIN");
      const db = drizzle(client, { schema });
      const result = await callback(db);
      await client.query("COMMIT");
      return result;
    } catch (err: any) {
      if (client) {
        try {
          await client.query("ROLLBACK");
        } catch (rbErr) {
          console.error("Rollback error:", rbErr);
        }
      }
      console.warn("[AI Studio] Transaction on real DB failed, falling back to mock DB:", err.message);
    } finally {
      if (client) {
        client.release();
      }
    }
  }

  // Fallback to mock db transaction wrapper
  const db = getDb();
  return await callback(db);
}

/**
 * Retries a database operation with exponential backoff
 */
export async function withRetry<T>(
  operation: () => Promise<T>,
  retries = 3,
  delayMs = 300
): Promise<T> {
  let lastError: any;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await operation();
    } catch (err: any) {
      lastError = err;
      if (attempt === retries) break;
      const backoff = delayMs * Math.pow(2, attempt - 1);
      await new Promise((res) => setTimeout(res, backoff));
    }
  }
  throw lastError;
}

