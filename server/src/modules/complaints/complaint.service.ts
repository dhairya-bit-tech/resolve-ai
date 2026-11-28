import { prisma } from "../../services/prisma";
import {
  CreateComplaintInput,
  UpdateComplaintInput,
  TransitionStatusInput,
  ComplaintFilterQuery,
  UserRole,
  ComplaintStatus,
  VALID_STATUS_TRANSITIONS,
} from "@resolve-ai/shared";

export class ComplaintService {
  async createComplaint(userId: string, data: CreateComplaintInput) {
    return await prisma.$transaction(async (tx) => {
      const complaint = await tx.complaint.create({
        data: {
          userId,
          title: data.title,
          description: data.description,
          category: data.category,
          companyName: data.companyName,
          purchaseDate: data.purchaseDate ? new Date(data.purchaseDate) : null,
          purchaseAmount: data.purchaseAmount ?? null,
          productName: data.productName ?? null,
          priority: data.priority ?? "MEDIUM",
          status: "DRAFT",
        },
      });

      // Immutable initial event
      await tx.complaintEvent.create({
        data: {
          complaintId: complaint.id,
          actorId: userId,
          previousStatus: "DRAFT",
          newStatus: "DRAFT",
          description: "Complaint record initialized as DRAFT",
        },
      });

      return complaint;
    });
  }

  async getComplaints(userId: string, role: UserRole, query: ComplaintFilterQuery) {
    const where: any = {};

    // Strict Tenant Isolation: Consumers only see their own complaints
    if (role === "CONSUMER") {
      where.userId = userId;
    }

    if (query.status) {
      where.status = query.status;
    }

    if (query.category) {
      where.category = query.category;
    }

    if (query.priority) {
      where.priority = query.priority;
    }

    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: "insensitive" } },
        { companyName: { contains: query.search, mode: "insensitive" } },
        { productName: { contains: query.search, mode: "insensitive" } },
        { description: { contains: query.search, mode: "insensitive" } },
      ];
    }

    const page = query.page || 1;
    const limit = query.limit || 10;
    const skip = (page - 1) * limit;

    const [total, items] = await Promise.all([
      prisma.complaint.count({ where }),
      prisma.complaint.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [query.sortBy]: query.sortOrder },
        include: {
          _count: {
            select: { documents: true, events: true, draftVersions: true },
          },
        },
      }),
    ]);

    return {
      items,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  async getComplaintById(userId: string, role: UserRole, complaintId: string) {
    const complaint = await prisma.complaint.findUnique({
      where: { id: complaintId },
      include: {
        events: {
          orderBy: { createdAt: "desc" },
          include: { actor: { select: { id: true, name: true, role: true } } },
        },
        documents: {
          include: { extraction: true },
          orderBy: { createdAt: "desc" },
        },
        draftVersions: {
          orderBy: { version: "desc" },
        },
        reminders: {
          orderBy: { scheduledAt: "asc" },
        },
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    if (!complaint) {
      const err: any = new Error("Complaint not found");
      err.statusCode = 404;
      err.code = "NOT_FOUND";
      throw err;
    }

    // Access authorization check
    if (role === "CONSUMER" && complaint.userId !== userId) {
      const err: any = new Error("Forbidden: You do not have permission to view this complaint");
      err.statusCode = 403;
      err.code = "FORBIDDEN";
      throw err;
    }

    return complaint;
  }

  async updateComplaint(
    userId: string,
    role: UserRole,
    complaintId: string,
    data: UpdateComplaintInput
  ) {
    // Check existing
    const existing = await this.getComplaintById(userId, role, complaintId);

    if (role === "CONSUMER" && existing.status === "CLOSED") {
      const err: any = new Error("Closed complaints cannot be modified");
      err.statusCode = 400;
      err.code = "COMPLAINT_CLOSED";
      throw err;
    }

    const updateData: any = { ...data };
    if (data.purchaseDate) {
      updateData.purchaseDate = new Date(data.purchaseDate);
    }

    return await prisma.complaint.update({
      where: { id: complaintId },
      data: updateData,
    });
  }

  async transitionStatus(
    actorId: string,
    role: UserRole,
    complaintId: string,
    input: TransitionStatusInput
  ) {
    const complaint = await this.getComplaintById(actorId, role, complaintId);
    const currentStatus = complaint.status as ComplaintStatus;
    const targetStatus = input.newStatus;

    if (currentStatus === targetStatus) {
      const err: any = new Error(`Complaint is already in ${currentStatus} status`);
      err.statusCode = 400;
      err.code = "IDENTICAL_STATUS";
      throw err;
    }

    // Validate legal state transition
    const allowedTransitions = VALID_STATUS_TRANSITIONS[currentStatus] || [];
    if (!allowedTransitions.includes(targetStatus)) {
      const err: any = new Error(
        `Invalid status transition from ${currentStatus} to ${targetStatus}. Allowed: [${allowedTransitions.join(", ")}]`
      );
      err.statusCode = 400;
      err.code = "INVALID_STATUS_TRANSITION";
      throw err;
    }

    // Only Admin or Support Reviewer can reopen closed complaints
    if (currentStatus === "CLOSED" && role === "CONSUMER") {
      const err: any = new Error("Consumers cannot reopen closed complaints");
      err.statusCode = 403;
      err.code = "REOPEN_FORBIDDEN";
      throw err;
    }

    // Execute atomic status transition and immutable event logging
    return await prisma.$transaction(async (tx) => {
      const updated = await tx.complaint.update({
        where: { id: complaintId },
        data: { status: targetStatus },
      });

      await tx.complaintEvent.create({
        data: {
          complaintId,
          actorId,
          previousStatus: currentStatus,
          newStatus: targetStatus,
          description: input.description,
        },
      });

      return updated;
    });
  }

  async deleteComplaint(userId: string, role: UserRole, complaintId: string) {
    const complaint = await this.getComplaintById(userId, role, complaintId);

    // Consumers can only delete DRAFT complaints
    if (role === "CONSUMER" && complaint.status !== "DRAFT") {
      const err: any = new Error("Consumers can only delete complaints in DRAFT status");
      err.statusCode = 400;
      err.code = "DELETE_NOT_ALLOWED";
      throw err;
    }

    await prisma.complaint.delete({
      where: { id: complaintId },
    });

    return { id: complaintId, deleted: true };
  }

  async getComplaintEvents(userId: string, role: UserRole, complaintId: string) {
    // Enforce permission check
    await this.getComplaintById(userId, role, complaintId);

    return await prisma.complaintEvent.findMany({
      where: { complaintId },
      orderBy: { createdAt: "desc" },
      include: {
        actor: { select: { id: true, name: true, role: true } },
      },
    });
  }
}

export const complaintService = new ComplaintService();
