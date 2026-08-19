import { pgTable, text, timestamp, boolean, uuid, varchar, integer, uniqueIndex, index } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  role: varchar("role", { length: 50 }).notNull().default("officer"), // admin, supervisor, officer, auditor
  department: varchar("department", { length: 100 }).notNull().default("Immigration Evidence Structuring"),
  passwordHash: text("password_hash"),
  clearances: text("clearances"), // JSON string or comma-separated assigned modules: visa, eritrean, eoid, eoid_minor, residence, etd, alien_passport
  permission: varchar("permission", { length: 255 }).default("View"), // View, Add, Edit, Delete
  failedAttempts: integer("failed_attempts").notNull().default(0),
  isLocked: boolean("is_locked").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("users_email_idx").on(table.email),
]);

export const visaRecords = pgTable("visa_records", {
  id: uuid("id").defaultRandom().primaryKey(),
  visaNumber: varchar("visa_number", { length: 100 }),
  passportNumber: varchar("passport_number", { length: 100 }),
  firstName: varchar("first_name", { length: 100 }),
  middleName: varchar("middle_name", { length: 100 }),
  lastName: varchar("last_name", { length: 100 }),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  nationality: varchar("nationality", { length: 100 }),
  citizenship: varchar("citizenship", { length: 100 }),
  visaType: varchar("visa_type", { length: 100 }), // Tourist, Business, Diplomatic, Student, Transit, Work
  issueDate: varchar("issue_date", { length: 50 }),
  expiryDate: varchar("expiry_date", { length: 50 }),
  status: varchar("status", { length: 50 }).notNull().default("Active"), // Active, Expired, Revoked, Under Review
  remarks: text("remarks"),
  shelfNo: varchar("shelf_no", { length: 100 }),
  boxNumber: varchar("box_number", { length: 100 }),
  personalIdNo: varchar("personal_id_no", { length: 100 }),
  sex: varchar("sex", { length: 20 }),
  requestNumber: varchar("request_number", { length: 100 }),
  serviceProvided: varchar("service_provided", { length: 255 }),
  date: varchar("date", { length: 100 }),
  notes: text("notes"),
  evidenceDocumentUrl: text("evidence_document_url"),
  createdBy: varchar("created_by", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("visa_records_visa_number_idx").on(table.visaNumber),
  uniqueIndex("visa_records_passport_full_name_idx").on(table.passportNumber, table.fullName),
]);

export const eoidRecords = pgTable("eoid_records", {
  id: uuid("id").defaultRandom().primaryKey(),
  eoidNumber: varchar("eoid_number", { length: 100 }),
  passportNumber: varchar("passport_number", { length: 100 }),
  firstName: varchar("first_name", { length: 100 }),
  middleName: varchar("middle_name", { length: 100 }),
  lastName: varchar("last_name", { length: 100 }),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  nationality: varchar("nationality", { length: 100 }),
  citizenship: varchar("citizenship", { length: 100 }),
  organization: varchar("organization", { length: 255 }),
  issueDate: varchar("issue_date", { length: 50 }),
  status: varchar("status", { length: 50 }).notNull().default("Active"), // Active, Suspended, Expired
  remarks: text("remarks"),
  eoidType: varchar("eoid_type", { length: 100 }).notNull().default("Normal"), // Normal vs Underage
  guardianId: uuid("guardian_id").references(() => eoidRecords.id, { onDelete: "set null" }), // Foreign Key for Underage Dependent -> Adult Guardian EOID
  guardianFirstName: varchar("guardian_first_name", { length: 100 }),
  guardianMiddleName: varchar("guardian_middle_name", { length: 100 }),
  guardianLastName: varchar("guardian_last_name", { length: 100 }),
  guardianFullName: varchar("guardian_full_name", { length: 255 }),
  guardianPassportNumber: varchar("guardian_passport_number", { length: 100 }),
  guardianRelationship: varchar("guardian_relationship", { length: 100 }), // Father, Mother, Legal Guardian
  dob: varchar("dob", { length: 50 }),
  sex: varchar("sex", { length: 20 }),
  shelfNo: varchar("shelf_no", { length: 100 }),
  boxNumber: varchar("box_number", { length: 100 }),
  personalIdNo: varchar("personal_id_no", { length: 100 }),
  requestNumber: varchar("request_number", { length: 100 }),
  serviceProvided: varchar("service_provided", { length: 255 }),
  date: varchar("date", { length: 100 }),
  notes: text("notes"),
  createdBy: varchar("created_by", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("eoid_records_eoid_number_idx").on(table.eoidNumber),
  uniqueIndex("eoid_records_passport_full_name_idx").on(table.passportNumber, table.fullName),
  index("eoid_records_eoid_type_idx").on(table.eoidType),
  index("eoid_records_guardian_id_idx").on(table.guardianId),
  index("eoid_records_guardian_passport_idx").on(table.guardianPassportNumber),
]);

export const residenceRecords = pgTable("residence_records", {
  id: uuid("id").defaultRandom().primaryKey(),
  residenceIdNumber: varchar("residence_id_number", { length: 100 }),
  passportNumber: varchar("passport_number", { length: 100 }),
  firstName: varchar("first_name", { length: 100 }),
  middleName: varchar("middle_name", { length: 100 }),
  lastName: varchar("last_name", { length: 100 }),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  nationality: varchar("nationality", { length: 100 }),
  citizenship: varchar("citizenship", { length: 100 }),
  residenceType: varchar("residence_type", { length: 100 }).notNull().default("Temporary"), // Permanent, Temporary, Diplomatic
  address: text("address"),
  issueDate: varchar("issue_date", { length: 50 }),
  expiryDate: varchar("expiry_date", { length: 50 }),
  status: varchar("status", { length: 50 }).notNull().default("Valid"),
  shelfNo: varchar("shelf_no", { length: 100 }),
  boxNumber: varchar("box_number", { length: 100 }),
  personalIdNo: varchar("personal_id_no", { length: 100 }),
  sex: varchar("sex", { length: 20 }),
  requestNumber: varchar("request_number", { length: 100 }),
  serviceProvided: varchar("service_provided", { length: 255 }),
  date: varchar("date", { length: 100 }),
  notes: text("notes"),
  createdBy: varchar("created_by", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("residence_records_number_idx").on(table.residenceIdNumber),
  uniqueIndex("residence_records_passport_full_name_idx").on(table.passportNumber, table.fullName),
]);

export const residenceCancellationRecords = pgTable("residence_cancellation_records", {
  id: uuid("id").defaultRandom().primaryKey(),
  shelfNo: varchar("shelf_no", { length: 100 }),
  boxNumber: varchar("box_number", { length: 100 }),
  firstName: varchar("first_name", { length: 100 }),
  middleName: varchar("middle_name", { length: 100 }),
  lastName: varchar("last_name", { length: 100 }),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  citizenship: varchar("citizenship", { length: 100 }),
  nationality: varchar("nationality", { length: 100 }),
  sex: varchar("sex", { length: 20 }),
  dateOfRecord: varchar("date_of_record", { length: 100 }),
  birthDate: varchar("birth_date", { length: 100 }),
  personalIdNo: varchar("personal_id_no", { length: 100 }),
  requestNumber: varchar("request_number", { length: 100 }),
  serviceType: varchar("service_type", { length: 100 }).default("Residence ID Cancellation"),
  serviceProvided: varchar("service_provided", { length: 255 }).default("Residence ID Cancellation"),
  status: varchar("status", { length: 50 }).notNull().default("Cancelled"),
  notes: text("notes"),
  remarks: text("remarks"),
  createdBy: varchar("created_by", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("residence_cancellation_req_idx").on(table.requestNumber),
  index("residence_cancellation_name_idx").on(table.fullName),
]);

export const etdRecords = pgTable("etd_records", {
  id: uuid("id").defaultRandom().primaryKey(),
  etdNumber: varchar("etd_number", { length: 100 }),
  passportNumber: varchar("passport_number", { length: 100 }),
  firstName: varchar("first_name", { length: 100 }),
  middleName: varchar("middle_name", { length: 100 }),
  lastName: varchar("last_name", { length: 100 }),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  nationality: varchar("nationality", { length: 100 }),
  citizenship: varchar("citizenship", { length: 100 }),
  destinationCountry: varchar("destination_country", { length: 100 }),
  reasonForEtd: text("reason_for_etd"),
  etdType: varchar("etd_type", { length: 100 }).notNull().default("RRS"),
  issueDate: varchar("issue_date", { length: 50 }),
  expiryDate: varchar("expiry_date", { length: 50 }),
  status: varchar("status", { length: 50 }).notNull().default("Issued"),
  shelfNo: varchar("shelf_no", { length: 100 }),
  boxNumber: varchar("box_number", { length: 100 }),
  personalIdNo: varchar("personal_id_no", { length: 100 }),
  sex: varchar("sex", { length: 20 }),
  requestNumber: varchar("request_number", { length: 100 }),
  serviceProvided: varchar("service_provided", { length: 255 }),
  date: varchar("date", { length: 100 }),
  notes: text("notes"),
  createdBy: varchar("created_by", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("etd_records_number_idx").on(table.etdNumber),
  uniqueIndex("etd_records_passport_full_name_idx").on(table.passportNumber, table.fullName),
]);

export const eritreanRecords = pgTable("eritrean_records", {
  id: uuid("id").defaultRandom().primaryKey(),
  eritreanIdNumber: varchar("eritrean_id_number", { length: 100 }),
  passportNumber: varchar("passport_number", { length: 100 }),
  firstName: varchar("first_name", { length: 100 }),
  middleName: varchar("middle_name", { length: 100 }),
  lastName: varchar("last_name", { length: 100 }),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  issueDate: varchar("issue_date", { length: 50 }),
  status: varchar("status", { length: 50 }).notNull().default("Active"),
  shelfNo: varchar("shelf_no", { length: 100 }),
  boxNumber: varchar("box_number", { length: 100 }),
  personalIdNo: varchar("personal_id_no", { length: 100 }),
  sex: varchar("sex", { length: 20 }),
  citizenship: varchar("citizenship", { length: 100 }),
  requestNumber: varchar("request_number", { length: 100 }),
  serviceProvided: varchar("service_provided", { length: 255 }),
  attachmentStatus: varchar("attachment_status", { length: 50 }),
  scanCount: integer("scan_count").default(0),
  remarks: text("remarks"),
  notes: text("notes"),
  date: varchar("date", { length: 100 }),
  createdBy: varchar("created_by", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("eritrean_records_number_idx").on(table.eritreanIdNumber),
  uniqueIndex("eritrean_records_passport_full_name_idx").on(table.passportNumber, table.fullName),
]);

export const alienPassportRecords = pgTable("alien_passport_records", {
  id: uuid("id").defaultRandom().primaryKey(),
  alienPassportNumber: varchar("alien_passport_number", { length: 100 }),
  passportNumber: varchar("passport_number", { length: 100 }),
  firstName: varchar("first_name", { length: 100 }),
  middleName: varchar("middle_name", { length: 100 }),
  lastName: varchar("last_name", { length: 100 }),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  nationality: varchar("nationality", { length: 100 }),
  citizenship: varchar("citizenship", { length: 100 }),
  issueDate: varchar("issue_date", { length: 50 }),
  expiryDate: varchar("expiry_date", { length: 50 }),
  status: varchar("status", { length: 50 }).notNull().default("Active"),
  shelfNo: varchar("shelf_no", { length: 100 }),
  boxNumber: varchar("box_number", { length: 100 }),
  personalIdNo: varchar("personal_id_no", { length: 100 }),
  sex: varchar("sex", { length: 20 }),
  requestNumber: varchar("request_number", { length: 100 }),
  serviceProvided: varchar("service_provided", { length: 255 }),
  date: varchar("date", { length: 100 }),
  notes: text("notes"),
  remarks: text("remarks"),
  createdBy: varchar("created_by", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("alien_passport_records_number_idx").on(table.alienPassportNumber),
  uniqueIndex("alien_passport_records_name_nationality_idx").on(table.fullName, table.nationality),
]);

export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: varchar("user_id", { length: 255 }),
  userName: varchar("user_name", { length: 255 }).notNull(),
  action: varchar("action", { length: 100 }).notNull(), // CREATE, UPDATE, DELETE, SEARCH, EXPORT
  module: varchar("module", { length: 100 }).notNull(), // VISA, EOID, RESIDENCE, ETD, AIRPORT, SYSTEM
  details: text("details"),
  ipAddress: varchar("ip_address", { length: 50 }),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const recordAttachments = pgTable("record_attachments", {
  id: uuid("id").defaultRandom().primaryKey(),
  recordId: varchar("record_id", { length: 255 }).notNull(),
  module: varchar("module", { length: 100 }).notNull(), // visas, eoid, residence, etd, eritrean, alien_passport, yellow_card
  category: varchar("category", { length: 100 }).notNull().default("APPLICANT"),
  docType: varchar("doc_type", { length: 255 }).notNull().default("Document Scan"),
  fileName: text("file_name").notNull(),
  fileType: varchar("file_type", { length: 100 }),
  fileData: text("file_data"), // Base64 or Data URL stored directly in PostgreSQL
  fileSize: varchar("file_size", { length: 50 }),
  filePath: text("file_path"), // System archival file path reference
  sha256Hash: varchar("sha256_hash", { length: 64 }), // Deduplication & integrity cryptographic checksum
  mimeType: varchar("mime_type", { length: 100 }), // Verified MIME type from magic bytes
  sizeBytes: integer("size_bytes"), // Exact byte length
  status: varchar("status", { length: 50 }).notNull().default("Uploaded"),
  uploadedBy: varchar("uploaded_by", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("record_attachments_rec_fn_idx").on(table.recordId, table.fileName),
  uniqueIndex("record_attachments_sha_rec_idx").on(table.sha256Hash, table.recordId),
]);
