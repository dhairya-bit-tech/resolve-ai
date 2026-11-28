import { describe, it, expect } from "vitest";
import { letterService } from "../modules/letters/letter.service";
import { AIComplaintLetterSchema } from "@resolve-ai/shared";

describe("Phase 7: AI Complaint Letter Generation & Versioning", () => {
  const sampleLetter = {
    consumerInfo: {
      name: "Rahul Sharma",
      contactDetails: "rahul.sharma@example.com | +91 98765 43210",
    },
    merchantInfo: {
      name: "Apex Electronics Retail Ltd",
      address: "DLF Cyber City, Tower B, Gurugram, Haryana - 122002",
    },
    subject: "FORMAL NOTICE OF DEFECTIVE GOODS & DEFICIENCY IN SERVICE UNDER CPA 2019 — INVOICE: INV-2026-90412",
    purchaseDetails: "Product: UltraClean Front-Load Washing Machine | Price: INR 34,990 | Purchase Date: 12/01/2026",
    chronologyOfEvents: [
      "1. On 12/01/2026, the consumer purchased the washing machine under full payment.",
      "2. Within 14 days, the drum motor suffered severe mechanical breakdown causing water leakage.",
      "3. Service engineer visited on 20/01/2026, acknowledged defect, but the merchant refused replacement.",
    ],
    issueDescription: "The goods supplied suffer from an inherent manufacturing defect rendering them unfit for use, constituting deficiency of service under Section 2(11) of the Consumer Protection Act, 2019.",
    previousAttempts: "Sent 4 emails to support@apexelectronics.com and called nodal officer. No remedy provided.",
    requestedResolution: "Full refund of INR 34,990 to original payment method along with pickup of defective unit within 15 days.",
    supportingEvidenceList: ["Invoice_INV-2026-90412.pdf", "Technician_Inspection_Report.png"],
    closingStatement: "Take notice that if the aforesaid grievance is not addressed within 15 (fifteen) days from receipt, consumer legal proceedings will be initiated before the District Consumer Commission under Section 35 of the CPA 2019.",
    statutoryNotice: "Issued without prejudice to all remedies available under the Consumer Protection Act, 2019.",
  };

  it("should validate a complete formal complaint notice against AIComplaintLetterSchema", () => {
    const parseResult = AIComplaintLetterSchema.safeParse(sampleLetter);
    expect(parseResult.success).toBe(true);
    if (parseResult.success) {
      expect(parseResult.data.consumerInfo.name).toBe("Rahul Sharma");
      expect(parseResult.data.merchantInfo.name).toBe("Apex Electronics Retail Ltd");
      expect(parseResult.data.chronologyOfEvents.length).toBe(3);
      expect(parseResult.data.supportingEvidenceList.length).toBe(2);
      expect(parseResult.data.closingStatement).toContain("15 (fifteen) days");
    }
  });

  it("should reject invalid letter schemas missing mandatory statutory clauses", () => {
    const invalidLetter = {
      ...sampleLetter,
      closingStatement: "", // Missing mandatory closing notice
    };
    const parseResult = AIComplaintLetterSchema.safeParse(invalidLetter);
    expect(parseResult.success).toBe(false);
  });

  it("should generate clean, valid HTML export with mandatory disclaimers and consumer approval notice", () => {
    const mockDraft = {
      id: "draft-uuid-001",
      version: 1,
      content: sampleLetter,
      createdAt: new Date(),
    };

    const html = letterService.exportHtml(mockDraft);

    expect(html).toContain("<!DOCTYPE html>");
    expect(html).toContain("Rahul Sharma");
    expect(html).toContain("Apex Electronics Retail Ltd");
    expect(html).toContain("FORMAL NOTICE OF DEFECTIVE GOODS");
    expect(html).toContain("UltraClean Front-Load Washing Machine");
    expect(html).toContain("Technician_Inspection_Report.png");
    expect(html).toContain("ResolveAI Mandatory Verification Notice");
    expect(html).toContain("does not constitute formal legal representation");
  });
});
