import { prisma } from "../../services/prisma";
import { geminiService } from "../../services/gemini";
import { complaintService } from "../complaints/complaint.service";
import { UserRole } from "@resolve-ai/shared";
import { config } from "../../config";

export class AIService {
  async analyzeComplaint(userId: string, role: UserRole, complaintId: string) {
    const complaint = await complaintService.getComplaintById(userId, role, complaintId);

    // Collect extracted document text and metadata
    const extractions = complaint.documents
      .map((d) => d.extraction?.extractedData)
      .filter(Boolean);

    // Generate AI assessment
    const analysis = await geminiService.analyzeComplaint(complaint, extractions);

    // Save to AIGeneration table for historical record & auditability
    await prisma.aIGeneration.create({
      data: {
        userId,
        complaintId,
        generationType: "COMPLAINT_ANALYSIS",
        input: {
          title: complaint.title,
          category: complaint.category,
          companyName: complaint.companyName,
          documentsCount: complaint.documents.length,
        },
        output: analysis as any,
        model: config.gemini.model,
      },
    });

    return analysis;
  }

  async submitFeedback(
    userId: string,
    data: { generationId: string; rating: number; feedback?: string | null }
  ) {
    return await prisma.aIFeedback.create({
      data: {
        userId,
        generationId: data.generationId,
        rating: data.rating,
        feedback: data.feedback ?? null,
      },
    });
  }
}

export const aiService = new AIService();
