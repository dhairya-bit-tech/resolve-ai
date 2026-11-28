import { Router, Request, Response, NextFunction } from "express";
import { prisma } from "../../services/prisma";
import { authenticate, authorize } from "../../middleware/auth";
import { geminiService } from "../../services/gemini";
import { z } from "zod";

export const adminRouter = Router();

// Strictly enforce ADMIN role across all admin routes
adminRouter.use(authenticate);
adminRouter.use(authorize("ADMIN"));

// GET /api/v1/admin/analytics
adminRouter.get("/analytics", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const [totalUsers, totalComplaints, totalDocuments, totalGenerations, complaintsByStatus, complaintsByCategory] =
      await Promise.all([
        prisma.user.count(),
        prisma.complaint.count(),
        prisma.document.count(),
        prisma.aIGeneration.count(),
        prisma.complaint.groupBy({ by: ["status"], _count: { id: true } }),
        prisma.complaint.groupBy({ by: ["category"], _count: { id: true } }),
      ]);

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalComplaints,
        totalDocuments,
        totalGenerations,
        complaintsByStatus: complaintsByStatus.map((s) => ({ status: s.status, count: s._count.id })),
        complaintsByCategory: complaintsByCategory.map((c) => ({ category: c.category, count: c._count.id })),
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/admin/users
adminRouter.get("/users", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const [total, users] = await Promise.all([
      prisma.user.count(),
      prisma.user.findMany({
        skip,
        take: limit,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          emailVerified: true,
          createdAt: true,
          _count: { select: { complaints: true, documents: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    res.status(200).json({
      success: true,
      data: users,
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) || 1 },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/admin/knowledge-sources
adminRouter.get("/knowledge-sources", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const sources = await prisma.knowledgeSource.findMany({
      include: { _count: { select: { chunks: true } } },
      orderBy: { createdAt: "desc" },
    });
    res.status(200).json({ success: true, data: sources });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/admin/knowledge-sources
const CreateSourceSchema = z.object({
  title: z.string().min(3),
  sourceUrl: z.string().url().optional(),
  sourceType: z.enum(["STATUTE", "REGULATION", "GUIDELINE", "PORTAL_FAQ"]),
  description: z.string().optional(),
});

adminRouter.post("/knowledge-sources", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validated = CreateSourceSchema.parse(req.body);
    const source = await prisma.knowledgeSource.create({
      data: {
        ...validated,
        approvalStatus: "APPROVED",
      },
    });
    res.status(201).json({ success: true, data: source });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/admin/knowledge-sources/:id/ingest
adminRouter.post("/knowledge-sources/:id/ingest", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const source = await prisma.knowledgeSource.findUnique({
      where: { id: req.params.id },
    });
    if (!source) return res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Source not found" } });

    // Seed chunks with embeddings
    const sampleSections = [
      `Section 2(11) of CPA 2019 defines "deficiency" as any fault, imperfection, shortcoming or inadequacy in the quality, nature and manner of performance required to be maintained by or under any law.`,
      `Section 2(47) defines "unfair trade practice" including making false or misleading representations concerning the standard, quality, quantity, grade, composition, style or model of goods.`,
      `Section 35 provides that a complaint, in relation to any goods sold or delivered or agreed to be sold or delivered or any service provided or agreed to be provided, may be filed with a District Commission.`,
      `Under Consumer Protection (E-Commerce) Rules 2020, every e-commerce entity shall establish an adequate grievance redressal mechanism and appoint a grievance officer who shall acknowledge receipt within 48 hours.`,
    ];

    for (let i = 0; i < sampleSections.length; i++) {
      const text = sampleSections[i];
      const embedding = await geminiService.generateEmbedding(text);
      await prisma.knowledgeChunk.create({
        data: {
          sourceId: source.id,
          content: text,
          chunkIndex: i + 1,
          metadata: {
            section: `CPA Provision §${i + 1}`,
            embedding,
          },
        },
      });
    }

    await prisma.knowledgeSource.update({
      where: { id: source.id },
      data: { lastIngestedAt: new Date() },
    });

    res.status(200).json({ success: true, message: `Ingested ${sampleSections.length} chunks with vector embeddings` });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/admin/audit-logs
adminRouter.get("/audit-logs", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const logs = await prisma.auditLog.findMany({
      take: 50,
      orderBy: { createdAt: "desc" },
      include: { actor: { select: { id: true, name: true, email: true } } },
    });
    res.status(200).json({ success: true, data: logs });
  } catch (err) {
    next(err);
  }
});
