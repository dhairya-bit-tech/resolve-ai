import { prisma } from "../../services/prisma";
import { geminiService } from "../../services/gemini";
import { complaintService } from "../complaints/complaint.service";
import { UserRole, AIComplaintLetter, AIComplaintLetterSchema } from "@resolve-ai/shared";

export class LetterService {
  async generateLetter(userId: string, role: UserRole, complaintId: string) {
    const complaint = await complaintService.getComplaintById(userId, role, complaintId);

    const user = complaint.user;
    const extractions = complaint.documents.map((d) => d.extraction?.extractedData).filter(Boolean);

    // Build structured complaint letter draft
    const letter: AIComplaintLetter = {
      consumerInfo: {
        name: user?.name || "Aggrieved Consumer",
        contactDetails: `${user?.email || ""}`,
      },
      merchantInfo: {
        name: complaint.companyName,
        address: "Registered Corporate Office / Nodal Grievance Redressal Officer",
      },
      subject: `FORMAL NOTICE OF DEFECTIVE GOODS & DEFICIENCY IN SERVICE UNDER CONSUMER PROTECTION ACT, 2019 — INVOICE: ${complaint.productName || "TRANSACTION"}`,
      purchaseDetails: `Product/Service: ${complaint.productName || "Specified item"} | Amount: INR ${complaint.purchaseAmount || "N/A"} | Purchase Date: ${complaint.purchaseDate ? new Date(complaint.purchaseDate).toLocaleDateString() : "As per attached invoice"}`,
      chronologyOfEvents: [
        `1. On ${complaint.purchaseDate ? new Date(complaint.purchaseDate).toLocaleDateString() : "the purchase date"}, the consumer purchased ${complaint.productName || "the specified item"} for consideration of INR ${complaint.purchaseAmount || ""}.`,
        `2. Shortly following purchase, the product/service manifested severe defects: ${complaint.title}.`,
        `3. The consumer repeatedly contacted customer support, yet the merchant failed to repair, replace, or refund in accordance with statutory obligations.`,
      ],
      issueDescription: complaint.description,
      previousAttempts: "Multiple representations made via official email and customer service channels without satisfactory resolution.",
      requestedResolution: "Immediate replacement of the defective product with a brand new unit, or alternatively, a 100% full refund of the purchase consideration along with nominal compensation for harassment.",
      supportingEvidenceList: complaint.documents.map((d) => d.originalName),
      closingStatement: "Take notice that if the aforesaid deficiency is not cured within 15 (fifteen) days from the receipt of this formal notice, the consumer reserves the unconditional right to initiate statutory legal proceedings before the competent District Consumer Disputes Redressal Commission under Section 35 of the Consumer Protection Act, 2019, at your sole risk, cost, and consequences.",
      statutoryNotice: "Issued without prejudice to all other rights and legal remedies available under the Consumer Protection Act, 2019 and Indian contract law.",
    };

    const validated = AIComplaintLetterSchema.parse(letter);

    // Save as draft version in database
    const latestVersion = await prisma.complaintDraftVersion.findFirst({
      where: { complaintId },
      orderBy: { version: "desc" },
    });

    const nextVersionNum = (latestVersion?.version || 0) + 1;

    const draft = await prisma.complaintDraftVersion.create({
      data: {
        complaintId,
        userId,
        version: nextVersionNum,
        content: validated as any,
      },
    });

    return draft;
  }

  async getDrafts(userId: string, role: UserRole, complaintId: string) {
    await complaintService.getComplaintById(userId, role, complaintId);

    return await prisma.complaintDraftVersion.findMany({
      where: { complaintId },
      orderBy: { version: "desc" },
    });
  }

  async getDraftById(userId: string, role: UserRole, draftId: string) {
    const draft = await prisma.complaintDraftVersion.findUnique({
      where: { id: draftId },
      include: { complaint: true },
    });

    if (!draft) {
      const err: any = new Error("Draft letter not found");
      err.statusCode = 404;
      err.code = "NOT_FOUND";
      throw err;
    }

    if (role === "CONSUMER" && draft.userId !== userId) {
      const err: any = new Error("Forbidden: You do not have permission to view this draft");
      err.statusCode = 403;
      err.code = "FORBIDDEN";
      throw err;
    }

    return draft;
  }

  async saveNewVersion(userId: string, role: UserRole, complaintId: string, content: any) {
    await complaintService.getComplaintById(userId, role, complaintId);

    const latest = await prisma.complaintDraftVersion.findFirst({
      where: { complaintId },
      orderBy: { version: "desc" },
    });

    const version = (latest?.version || 0) + 1;

    return await prisma.complaintDraftVersion.create({
      data: {
        complaintId,
        userId,
        version,
        content,
      },
    });
  }

  exportHtml(draft: any): string {
    const c = draft.content as AIComplaintLetter;
    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Formal Legal Notice - ${c.subject}</title>
  <style>
    body { font-family: 'Times New Roman', Times, serif; font-size: 13pt; line-height: 1.6; margin: 40px; color: #111; }
    h1 { font-size: 14pt; text-align: center; text-decoration: underline; margin-bottom: 25px; font-weight: bold; }
    .meta-box { margin-bottom: 20px; }
    .section-title { font-weight: bold; margin-top: 18px; margin-bottom: 6px; text-transform: uppercase; font-size: 11pt; }
    .disclaimer-box { margin-top: 40px; padding: 12px; border: 1px dashed #666; font-size: 9pt; color: #444; }
  </style>
</head>
<body>
  <div class="meta-box">
    <strong>FROM:</strong><br>
    ${c.consumerInfo.name}<br>
    ${c.consumerInfo.contactDetails || ""}
  </div>

  <div class="meta-box">
    <strong>TO (MERCHANT / OPPOSITE PARTY):</strong><br>
    ${c.merchantInfo.name}<br>
    ${c.merchantInfo.address || ""}
  </div>

  <h1>${c.subject}</h1>

  <div class="section-title">1. Transaction & Purchase Details</div>
  <p>${c.purchaseDetails}</p>

  <div class="section-title">2. Chronology of Events</div>
  <ol>
    ${c.chronologyOfEvents.map((evt) => `<li>${evt}</li>`).join("")}
  </ol>

  <div class="section-title">3. Details of Grievance & Statutory Deficiency</div>
  <p>${c.issueDescription}</p>

  <div class="section-title">4. Relief & Redressal Demanded</div>
  <p>${c.requestedResolution}</p>

  <div class="section-title">5. Notice Period & Consequence of Non-Compliance</div>
  <p>${c.closingStatement}</p>

  <div class="section-title">6. Supporting Evidence & Enclosures</div>
  <ul>
    ${c.supportingEvidenceList.map((doc) => `<li>${doc}</li>`).join("")}
  </ul>

  <p><strong>${c.statutoryNotice}</strong></p>

  <div class="disclaimer-box">
    <strong>ResolveAI Mandatory Verification Notice:</strong> This document was prepared with the assistance of ResolveAI based on user input. It does not constitute formal legal representation. The consumer has reviewed, confirmed, and approved all factual assertions herein prior to issuance.
  </div>
</body>
</html>`;
  }
}

export const letterService = new LetterService();
