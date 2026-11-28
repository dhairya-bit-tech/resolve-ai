import { Request, Response, NextFunction } from "express";
import { complaintService } from "./complaint.service";
import {
  CreateComplaintSchema,
  UpdateComplaintSchema,
  TransitionStatusSchema,
  ComplaintFilterSchema,
} from "@resolve-ai/shared";

export class ComplaintController {
  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validated = CreateComplaintSchema.parse(req.body);
      const complaint = await complaintService.createComplaint(req.user!.id, validated);
      res.status(201).json({
        success: true,
        message: "Complaint created successfully",
        data: complaint,
      });
    } catch (err) {
      next(err);
    }
  };

  list = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const query = ComplaintFilterSchema.parse(req.query);
      const result = await complaintService.getComplaints(
        req.user!.id,
        req.user!.role,
        query
      );
      res.status(200).json({
        success: true,
        data: result.items,
        pagination: result.pagination,
      });
    } catch (err) {
      next(err);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const complaint = await complaintService.getComplaintById(
        req.user!.id,
        req.user!.role,
        req.params.id
      );
      res.status(200).json({
        success: true,
        data: complaint,
      });
    } catch (err) {
      next(err);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validated = UpdateComplaintSchema.parse(req.body);
      const updated = await complaintService.updateComplaint(
        req.user!.id,
        req.user!.role,
        req.params.id,
        validated
      );
      res.status(200).json({
        success: true,
        message: "Complaint updated successfully",
        data: updated,
      });
    } catch (err) {
      next(err);
    }
  };

  transition = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validated = TransitionStatusSchema.parse(req.body);
      const updated = await complaintService.transitionStatus(
        req.user!.id,
        req.user!.role,
        req.params.id,
        validated
      );
      res.status(200).json({
        success: true,
        message: `Status transitioned to ${validated.newStatus}`,
        data: updated,
      });
    } catch (err) {
      next(err);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await complaintService.deleteComplaint(
        req.user!.id,
        req.user!.role,
        req.params.id
      );
      res.status(200).json({
        success: true,
        message: "Complaint deleted successfully",
        data: result,
      });
    } catch (err) {
      next(err);
    }
  };

  getEvents = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const events = await complaintService.getComplaintEvents(
        req.user!.id,
        req.user!.role,
        req.params.id
      );
      res.status(200).json({
        success: true,
        data: events,
      });
    } catch (err) {
      next(err);
    }
  };
}

export const complaintController = new ComplaintController();
