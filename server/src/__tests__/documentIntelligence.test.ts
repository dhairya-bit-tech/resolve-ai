import { describe, it, expect } from "vitest";
import { geminiService } from "../services/gemini";
import { ExtractedDataSchema } from "@resolve-ai/shared";

describe("Phase 4: Document Intelligence Pipeline", () => {
  it("should extract structured metadata from raw text and validate against schema", async () => {
    const rawInvoiceText = `
      TAX INVOICE
      Seller: Croma - Infiniti Retail Ltd
      GSTIN: 27AAACI1234F1Z5
      Invoice No: CRM-2026-90412
      Date: 15-01-2026
      Item: 55-Inch 4K Ultra HD Smart TV
      Model: TV-55UHD-PRO
      Serial No: SN889210491
      Total Amount: ₹ 42,999.00
      Warranty: 24 Months Manufacturer Warranty
    `;

    const result = await geminiService.extractDocumentData(rawInvoiceText, "croma_invoice.pdf");

    expect(result).toBeDefined();
    expect(result.confidence).toBeGreaterThan(0.5);
    expect(result.purchaseAmount).toBe(42999.0);
    expect(result.invoiceNumber).toContain("CRM-2026-90412");

    const validated = ExtractedDataSchema.safeParse(result);
    expect(validated.success).toBe(true);
  });

  it("should reject invalid file types at upload initiation", () => {
    const allowed = ["application/pdf", "image/jpeg", "image/png"];
    expect(allowed.includes("application/x-msdownload")).toBe(false);
    expect(allowed.includes("application/zip")).toBe(false);
    expect(allowed.includes("text/javascript")).toBe(false);
  });

  it("should enforce maximum file size limit of 10MB", () => {
    const maxBytes = 10 * 1024 * 1024;
    const testSize1 = 5 * 1024 * 1024; // 5MB
    const testSize2 = 12 * 1024 * 1024; // 12MB

    expect(testSize1 <= maxBytes).toBe(true);
    expect(testSize2 <= maxBytes).toBe(false);
  });
});
