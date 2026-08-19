export interface VisaRecord {
  id: string;
  visaNumber: string;
  passportNumber: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  fullName: string;
  nationality: string;
  citizenship?: string;
  sex?: string;
  visaType: string;
  shelfNo?: string;
  boxNumber?: string;
  personalIdNo?: string;
  requestNumber?: string;
  serviceProvided?: string;
  date?: string;
  issueDate: string;
  expiryDate: string;
  status: string;
  remarks?: string;
  notes?: string;
  evidenceDocumentUrl?: string;
  createdBy?: string;
  createdAt: string;
  attachments?: any[];
}

export interface EoidRecord {
  id: string;
  eoidNumber?: string;
  passportNumber?: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  fullName: string;
  nationality?: string;
  citizenship?: string;
  organization?: string;
  issueDate?: string;
  status: string;
  remarks?: string;
  eoidType: string; // "Normal" | "Underage" (or "Normal EOID" | "Underage EOID")
  guardianId?: string;
  guardianFirstName?: string;
  guardianMiddleName?: string;
  guardianLastName?: string;
  guardianFullName?: string;
  guardianPassportNumber?: string;
  guardianRelationship?: string;
  dob?: string;
  sex?: string;
  shelfNo?: string;
  boxNumber?: string;
  personalIdNo?: string;
  requestNumber?: string;
  serviceProvided?: string;
  date?: string;
  dateOfRecord?: string;
  notes?: string;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
  attachments?: any[];
  hasScan?: boolean;
  scanCount?: number;
}

export interface ResidenceRecord {
  id: string;
  residenceIdNumber: string;
  passportNumber: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  fullName: string;
  nationality: string;
  citizenship?: string;
  sex?: string;
  residenceType: string;
  address?: string;
  shelfNo?: string;
  boxNumber?: string;
  personalIdNo?: string;
  requestNumber?: string;
  serviceProvided?: string;
  date?: string;
  issueDate: string;
  expiryDate: string;
  status: string;
  remarks?: string;
  notes?: string;
  createdBy?: string;
  createdAt: string;
  attachments?: any[];
}

export interface ResidenceCancellationRecord {
  id: string;
  shelfNo?: string;
  boxNumber?: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  fullName: string;
  citizenship?: string;
  nationality?: string;
  sex?: string;
  dateOfRecord?: string;
  date?: string;
  birthDate?: string;
  personalIdNo?: string;
  requestNumber?: string;
  serviceType?: string;
  serviceProvided?: string;
  status?: string;
  remarks?: string;
  notes?: string;
  createdBy?: string;
  createdAt: string;
  attachments?: any[];
}

export interface EtdRecord {
  id: string;
  etdNumber: string;
  passportNumber: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  fullName: string;
  nationality: string;
  destinationCountry?: string;
  reasonForEtd?: string;
  etdType?: string;
  shelfNo?: string;
  boxNumber?: string;
  personalIdNo?: string;
  sex?: string;
  citizenship?: string;
  requestNumber?: string;
  serviceProvided?: string;
  dateOfRecord?: string;
  date?: string;
  issueDate: string;
  expiryDate?: string;
  status: string;
  remarks?: string;
  notes?: string;
  createdBy?: string;
  createdAt: string;
  attachments?: any[];
}

export interface EritreanRecord {
  id: string;
  eritreanIdNumber: string;
  passportNumber: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  fullName: string;
  issueDate: string;
  status: string;
  shelfNo?: string;
  boxNumber?: string;
  personalIdNo?: string;
  sex?: string;
  citizenship?: string;
  requestNumber?: string;
  serviceProvided?: string;
  attachmentStatus?: string;
  scanCount?: number;
  remarks?: string;
  notes?: string;
  date?: string;
  createdBy?: string;
  createdAt: string;
  attachments?: any[];
}

export interface AlienPassportRecord {
  id: string;
  alienPassportNumber: string;
  passportNumber?: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  fullName: string;
  nationality: string;
  citizenship?: string;
  sex?: string;
  shelfNo?: string;
  boxNumber?: string;
  personalIdNo?: string;
  requestNumber?: string;
  serviceProvided?: string;
  date?: string;
  dateOfRecord?: string;
  issueDate: string;
  expiryDate: string;
  status: string;
  remarks?: string;
  notes?: string;
  createdBy?: string;
  createdAt: string;
  attachments?: any[];
}

export interface AuditLog {
  id: string;
  userId?: string;
  userName: string;
  action: string;
  module: string;
  details?: string;
  ipAddress?: string;
  timestamp: string;
}

export interface Stats {
  totalFiles: number;
  visas: number;
  eoids: number;
  residences: number;
  residenceCancellations?: number;
  etds: number;
  eritreanIds: number;
  alienPassports: number;
  yellowCards: number;
  underReview: number;
  auditLogs: number;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  role: string;
  department?: string;
  clearances?: string[] | string;
  permission?: string;
  isActive?: boolean;
}
