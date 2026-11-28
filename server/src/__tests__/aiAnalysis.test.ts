import { describe, it, expect } from "vitest";
import { geminiService } from "../services/gemini";
import { AIComplaintAnalysisSchema, CreateAIFeedbackSchema } from "@resolve-ai/shared";

describe("Phase 5: Gemini AI Complaint Analysis", () => {
  it("should generate structured complaint gap analysis with CPA 2019 grounds", async () => {
    const mockComplaint = {
      title: "Smartphone Battery Swelling within 3 months, warranty refused",
      companyName: "MobileTech India Pvt Ltd",
      category: "ELECTRONICS_AND_APPLIANCES",
      productName: "MegaPhone X",
      purchaseAmount: 29999,
      purchaseDate: new Date("2025-11-10"),
      description: "Battery swelled pushing display off chassis. Authorized service center refused repair claiming water damage without opening the device. No water contact occurred.",
    };

    const mockExtractions = [
      {
        merchantName: "MobileTech India Pvt Ltd",
        invoiceNumber: "INV-7712",
        purchaseAmount: 29999,
        warrantyDuration: "1 Year",
      },
    ];

    const analysis = await geminiService.analyzeComplaint(mockComplaint, mockExtractions);

    expect(analysis).toBeDefined();
    expect(analysis.category).toBe(mockComplaint.category);
    expect(analysis.mainIssues.length).toBeGreaterThan(0);
    expect(analysis.suggestedNextSteps.length).toBeGreaterThan(0);
    expect(analysis.questionsToAskMerchant.length).toBeGreaterThan(0);
    expect(analysis.disclaimer).toContain("Consumer Protection Act");

    const validated = AIComplaintAnalysisSchema.safeParse(analysis);
    expect(validated.success).toBe(true);
  });

  it("should validate user feedback ratings", () => {
    const validFeedback = {
      generationId: "11111111-1111-1111-1111-111111111111",
      rating: 5,
      feedback: "Accurately identified deficiency in service!",
    };
    const validRes = CreateAIFeedbackSchema.safeParse(validFeedback);
    expect(validRes.success).toBe(true);

    const invalidRating = {
      generationId: "11111111-1111-1111-1111-111111111111",
      rating: 6, // Exceeds max 5
    };
    const invalidRes = CreateAIFeedbackSchema.safeParse(invalidRating);
    expect(invalidRes.success).toBe(false);
  });
});
