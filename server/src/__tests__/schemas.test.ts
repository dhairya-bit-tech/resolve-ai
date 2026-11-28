import { describe, it, expect } from "vitest";
import {
  RegisterSchema,
  LoginSchema,
  CreateComplaintSchema,
  ExtractedDataSchema,
  AIComplaintAnalysisSchema,
  AIComplaintLetterSchema,
  AskAssistantSchema,
} from "@resolve-ai/shared";

describe("ResolveAI Shared Validation Schemas", () => {
  describe("RegisterSchema", () => {
    it("should accept valid registration input", () => {
      const valid = {
        name: "Devansh Mehta",
        email: "devansh@example.com",
        password: "SecurePassword123",
        role: "CONSUMER",
      };
      const result = RegisterSchema.safeParse(valid);
      expect(result.success).toBe(true);
    });

    it("should reject weak passwords", () => {
      const weak = {
        name: "Devansh",
        email: "devansh@example.com",
        password: "short",
      };
      const result = RegisterSchema.safeParse(weak);
      expect(result.success).toBe(false);
    });

    it("should reject invalid email", () => {
      const invalidEmail = {
        name: "Devansh",
        email: "not-an-email",
        password: "SecurePassword123",
      };
      const result = RegisterSchema.safeParse(invalidEmail);
      expect(result.success).toBe(false);
    });
  });

  describe("CreateComplaintSchema", () => {
    it("should accept valid complaint payload", () => {
      const complaint = {
        title: "Defective Microwave not serviced",
        description: "Purchased microwave does not heat food. Company refused warranty claiming physical abuse without inspection.",
        category: "ELECTRONICS_AND_APPLIANCES",
        companyName: "KitchenTech India Ltd",
        purchaseAmount: 8500,
        priority: "HIGH",
      };
      const result = CreateComplaintSchema.safeParse(complaint);
      expect(result.success).toBe(true);
    });

    it("should reject description that is too short", () => {
      const invalid = {
        title: "Bad product",
        description: "Short",
        category: "OTHER",
        companyName: "XYZ Corp",
      };
      const result = CreateComplaintSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });
  });

  describe("AIComplaintAnalysisSchema", () => {
    it("should validate structured AI complaint analysis", () => {
      const analysis = {
        summary: "Consumer purchased a microwave which failed to heat.",
        category: "ELECTRONICS_AND_APPLIANCES",
        mainIssues: ["Defective heating element", "Refusal of statutory warranty"],
        relevantFacts: ["Purchased on 12 Jan 2026", "Under 1 year manufacturer warranty"],
        missingInformation: ["Original purchase invoice tax breakdown"],
        evidenceGaps: ["Written denial letter from service center"],
        suggestedNextSteps: ["Issue formal grievance notice under CPA 2019 Section 35"],
        questionsToAskMerchant: ["What technical diagnosis established physical abuse?"],
        confidenceLevel: "HIGH",
        disclaimer: "Informational analysis only. Not legal advice.",
      };
      const result = AIComplaintAnalysisSchema.safeParse(analysis);
      expect(result.success).toBe(true);
    });
  });

  describe("AIComplaintLetterSchema", () => {
    it("should validate formal complaint letter structure", () => {
      const letter = {
        consumerInfo: {
          name: "Rajesh Kumar",
          contactDetails: "rajesh@example.com, +91 9876543210",
        },
        merchantInfo: {
          name: "KitchenTech India Ltd",
          address: "Bangalore, Karnataka",
        },
        subject: "FORMAL NOTICE OF DEFECTIVE GOODS UNDER CONSUMER PROTECTION ACT, 2019",
        purchaseDetails: "Microwave Oven Model KT-2026, Invoice #INV-8899",
        chronologyOfEvents: ["12 Jan 2026: Purchased", "15 Feb 2026: Defect reported"],
        issueDescription: "The magnetron failed to activate.",
        previousAttempts: "Contacted customer service twice via ticket #44321.",
        requestedResolution: "Immediate replacement of defective unit or full refund of INR 8,500.",
        supportingEvidenceList: ["Invoice #INV-8899", "Service center rejection slip"],
        closingStatement: "Please resolve this within 15 days of receipt.",
        statutoryNotice: "Issued without prejudice under the Consumer Protection Act, 2019.",
      };
      const result = AIComplaintLetterSchema.safeParse(letter);
      expect(result.success).toBe(true);
    });
  });

  describe("AskAssistantSchema", () => {
    it("should validate RAG query input", () => {
      const query = {
        question: "What is the limitation period for filing a consumer complaint in India?",
      };
      const result = AskAssistantSchema.safeParse(query);
      expect(result.success).toBe(true);
    });

    it("should reject empty question", () => {
      const query = { question: "" };
      const result = AskAssistantSchema.safeParse(query);
      expect(result.success).toBe(false);
    });
  });
});
