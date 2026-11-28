import { z } from "zod";
import {
  USER_ROLES,
  COMPLAINT_STATUSES,
  COMPLAINT_PRIORITIES,
  COMPLAINT_CATEGORIES,
  DOCUMENT_PROCESSING_STATUSES,
  EXTRACTION_STATUSES,
  AI_GENERATION_TYPES,
  KNOWLEDGE_SOURCE_TYPES,
  APPROVAL_STATUSES,
  NOTIFICATION_TYPES,
  REMINDER_STATUSES,
  CHAT_ROLES,
} from "../constants";

// Auth Schemas
export const RegisterSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Must contain at least one uppercase letter")
    .regex(/[0-9]/, "Must contain at least one number"),
  role: z.enum(USER_ROLES).default("CONSUMER"),
});
export type RegisterInput = z.infer<typeof RegisterSchema>;

export const LoginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});
export type LoginInput = z.infer<typeof LoginSchema>;

export const ForgotPasswordSchema = z.object({
  email: z.string().email("Invalid email address"),
});
export type ForgotPasswordInput = z.infer<typeof ForgotPasswordSchema>;

export const ResetPasswordSchema = z.object({
  token: z.string().min(1, "Reset token is required"),
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Must contain at least one uppercase letter")
    .regex(/[0-9]/, "Must contain at least one number"),
});
export type ResetPasswordInput = z.infer<typeof ResetPasswordSchema>;

// Complaint Schemas
export const CreateComplaintSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(200),
  description: z.string().min(10, "Description must be at least 10 characters"),
  category: z.enum(COMPLAINT_CATEGORIES),
  companyName: z.string().min(2, "Company name is required").max(150),
  purchaseDate: z.string().datetime().optional().nullable(),
  purchaseAmount: z.number().nonnegative().optional().nullable(),
  productName: z.string().max(150).optional().nullable(),
  priority: z.enum(COMPLAINT_PRIORITIES).default("MEDIUM"),
});
export type CreateComplaintInput = z.infer<typeof CreateComplaintSchema>;

export const UpdateComplaintSchema = CreateComplaintSchema.partial();
export type UpdateComplaintInput = z.infer<typeof UpdateComplaintSchema>;

export const TransitionStatusSchema = z.object({
  newStatus: z.enum(COMPLAINT_STATUSES),
  description: z.string().min(3, "Description of status change is required").max(500),
});
export type TransitionStatusInput = z.infer<typeof TransitionStatusSchema>;

export const ComplaintFilterSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  status: z.enum(COMPLAINT_STATUSES).optional(),
  category: z.enum(COMPLAINT_CATEGORIES).optional(),
  priority: z.enum(COMPLAINT_PRIORITIES).optional(),
  search: z.string().max(100).optional(),
  sortBy: z.enum(["createdAt", "updatedAt", "priority", "status"]).default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});
export type ComplaintFilterQuery = z.infer<typeof ComplaintFilterSchema>;

// Document Intelligence Schemas
export const ExtractedDataSchema = z.object({
  merchantName: z.string().nullable().optional(),
  productName: z.string().nullable().optional(),
  purchaseDate: z.string().nullable().optional(),
  purchaseAmount: z.number().nullable().optional(),
  invoiceNumber: z.string().nullable().optional(),
  warrantyDuration: z.string().nullable().optional(),
  warrantyExpiry: z.string().nullable().optional(),
  productIdentifiers: z.record(z.string()).nullable().optional(),
  confidence: z.number().min(0).max(1).default(0.8),
  rawSummary: z.string().optional(),
});
export type ExtractedData = z.infer<typeof ExtractedDataSchema>;

// AI Analysis Schema
export const AIComplaintAnalysisSchema = z.object({
  summary: z.string(),
  category: z.string(),
  mainIssues: z.array(z.string()),
  relevantFacts: z.array(z.string()),
  missingInformation: z.array(z.string()),
  evidenceGaps: z.array(z.string()),
  suggestedNextSteps: z.array(z.string()),
  questionsToAskMerchant: z.array(z.string()),
  legalGroundsReference: z.array(z.string()).optional(),
  confidenceLevel: z.enum(["HIGH", "MEDIUM", "LOW"]),
  disclaimer: z.string(),
});
export type AIComplaintAnalysis = z.infer<typeof AIComplaintAnalysisSchema>;

// AI Complaint Letter Schema
export const AIComplaintLetterSchema = z.object({
  consumerInfo: z.object({
    name: z.string().min(1, "Consumer name is required"),
    contactDetails: z.string().optional(),
  }),
  merchantInfo: z.object({
    name: z.string().min(1, "Merchant name is required"),
    address: z.string().optional(),
  }),
  subject: z.string().min(1, "Subject is required"),
  purchaseDetails: z.string(),
  chronologyOfEvents: z.array(z.string()),
  issueDescription: z.string().min(1, "Issue description is required"),
  previousAttempts: z.string(),
  requestedResolution: z.string().min(1, "Requested resolution is required"),
  supportingEvidenceList: z.array(z.string()),
  closingStatement: z.string().min(1, "Closing statement is required"),
  statutoryNotice: z.string().min(1, "Statutory notice is required"),
});
export type AIComplaintLetter = z.infer<typeof AIComplaintLetterSchema>;

// RAG Query & Chat Schemas
export const AskAssistantSchema = z.object({
  conversationId: z.string().uuid().optional(),
  question: z.string().min(2, "Question cannot be empty").max(1000),
});
export type AskAssistantInput = z.infer<typeof AskAssistantSchema>;

export const CitationSchema = z.object({
  sourceId: z.string(),
  sourceTitle: z.string(),
  sourceUrl: z.string().url().optional().nullable(),
  section: z.string().optional(),
  relevanceScore: z.number(),
});
export type Citation = z.infer<typeof CitationSchema>;

export const AssistantResponseSchema = z.object({
  answer: z.string(),
  citations: z.array(CitationSchema),
  isSufficientEvidence: z.boolean(),
  disclaimer: z.string(),
});
export type AssistantResponse = z.infer<typeof AssistantResponseSchema>;

// Reminder Schema
export const CreateReminderSchema = z.object({
  complaintId: z.string().uuid().optional().nullable(),
  title: z.string().min(2).max(200),
  scheduledAt: z.string().datetime(),
});
export type CreateReminderInput = z.infer<typeof CreateReminderSchema>;

// Feedback Schema
export const CreateAIFeedbackSchema = z.object({
  generationId: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  feedback: z.string().max(1000).optional().nullable(),
});
export type CreateAIFeedbackInput = z.infer<typeof CreateAIFeedbackSchema>;
