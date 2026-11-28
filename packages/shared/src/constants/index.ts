export const USER_ROLES = ["CONSUMER", "ADMIN", "SUPPORT_REVIEWER"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const COMPLAINT_STATUSES = [
  "DRAFT",
  "SUBMITTED",
  "UNDER_REVIEW",
  "WAITING_FOR_RESPONSE",
  "RESOLVED",
  "CLOSED",
] as const;
export type ComplaintStatus = (typeof COMPLAINT_STATUSES)[number];

export const VALID_STATUS_TRANSITIONS: Record<ComplaintStatus, ComplaintStatus[]> = {
  DRAFT: ["SUBMITTED", "CLOSED"],
  SUBMITTED: ["UNDER_REVIEW", "CLOSED"],
  UNDER_REVIEW: ["WAITING_FOR_RESPONSE", "RESOLVED", "CLOSED"],
  WAITING_FOR_RESPONSE: ["UNDER_REVIEW", "RESOLVED", "CLOSED"],
  RESOLVED: ["CLOSED"],
  CLOSED: ["UNDER_REVIEW"], // Reopen allowed only for staff
};

export const COMPLAINT_PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"] as const;
export type ComplaintPriority = (typeof COMPLAINT_PRIORITIES)[number];

export const COMPLAINT_CATEGORIES = [
  "E_COMMERCE",
  "ELECTRONICS_AND_APPLIANCES",
  "BANKING_AND_FINANCIAL",
  "TELECOM_AND_INTERNET",
  "AUTOMOTIVE",
  "TRAVEL_AND_AIRLINES",
  "HEALTHCARE_AND_MEDICAL",
  "REAL_ESTATE",
  "UTILITIES_AND_SERVICES",
  "OTHER",
] as const;
export type ComplaintCategory = (typeof COMPLAINT_CATEGORIES)[number];

export const DOCUMENT_PROCESSING_STATUSES = [
  "PENDING",
  "PROCESSING",
  "COMPLETED",
  "FAILED",
] as const;
export type DocumentProcessingStatus = (typeof DOCUMENT_PROCESSING_STATUSES)[number];

export const EXTRACTION_STATUSES = [
  "PENDING",
  "SUCCESS",
  "PARTIAL",
  "FAILED",
] as const;
export type ExtractionStatus = (typeof EXTRACTION_STATUSES)[number];

export const AI_GENERATION_TYPES = [
  "COMPLAINT_ANALYSIS",
  "LETTER_GENERATION",
  "RAG_QUERY",
  "DOCUMENT_EXTRACTION",
] as const;
export type AIGenerationType = (typeof AI_GENERATION_TYPES)[number];

export const KNOWLEDGE_SOURCE_TYPES = [
  "STATUTE",
  "REGULATION",
  "GUIDELINE",
  "PORTAL_FAQ",
] as const;
export type KnowledgeSourceType = (typeof KNOWLEDGE_SOURCE_TYPES)[number];

export const APPROVAL_STATUSES = ["PENDING", "APPROVED", "REJECTED"] as const;
export type ApprovalStatus = (typeof APPROVAL_STATUSES)[number];

export const NOTIFICATION_TYPES = [
  "COMPLAINT_STATUS",
  "DOCUMENT_PROCESSED",
  "REMINDER_ALERT",
  "SYSTEM",
] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export const REMINDER_STATUSES = ["SCHEDULED", "SENT", "CANCELLED"] as const;
export type ReminderStatus = (typeof REMINDER_STATUSES)[number];

export const CHAT_ROLES = ["USER", "ASSISTANT", "SYSTEM"] as const;
export type ChatRole = (typeof CHAT_ROLES)[number];

export const QUEUE_NAMES = {
  DOCUMENT_PROCESSING: "document-processing",
  OCR_PROCESSING: "ocr-processing",
  KNOWLEDGE_INGESTION: "knowledge-ingestion",
  EMBEDDING_GENERATION: "embedding-generation",
  AI_GENERATION: "ai-generation",
  NOTIFICATIONS: "notifications",
  REMINDERS: "reminders",
} as const;
