import { describe, it, expect } from "vitest";
import {
  VALID_STATUS_TRANSITIONS,
  ComplaintStatus,
  CreateComplaintSchema,
  TransitionStatusSchema,
} from "@resolve-ai/shared";

describe("Phase 3: Complaint State Machine & Business Rules", () => {
  it("should permit legal status transitions according to state machine", () => {
    // DRAFT -> SUBMITTED
    expect(VALID_STATUS_TRANSITIONS.DRAFT).toContain("SUBMITTED");
    expect(VALID_STATUS_TRANSITIONS.DRAFT).toContain("CLOSED");

    // SUBMITTED -> UNDER_REVIEW
    expect(VALID_STATUS_TRANSITIONS.SUBMITTED).toContain("UNDER_REVIEW");

    // UNDER_REVIEW -> WAITING_FOR_RESPONSE or RESOLVED
    expect(VALID_STATUS_TRANSITIONS.UNDER_REVIEW).toContain("WAITING_FOR_RESPONSE");
    expect(VALID_STATUS_TRANSITIONS.UNDER_REVIEW).toContain("RESOLVED");

    // RESOLVED -> CLOSED
    expect(VALID_STATUS_TRANSITIONS.RESOLVED).toContain("CLOSED");
  });

  it("should strictly forbid illegal status skips", () => {
    // DRAFT cannot jump directly to RESOLVED without investigation
    expect(VALID_STATUS_TRANSITIONS.DRAFT).not.toContain("RESOLVED");
    expect(VALID_STATUS_TRANSITIONS.DRAFT).not.toContain("WAITING_FOR_RESPONSE");

    // SUBMITTED cannot jump directly to RESOLVED
    expect(VALID_STATUS_TRANSITIONS.SUBMITTED).not.toContain("RESOLVED");
  });

  it("should validate transition input schema", () => {
    const valid = {
      newStatus: "SUBMITTED" as ComplaintStatus,
      description: "Consumer finalized documentation and submitted to merchant.",
    };
    const res = TransitionStatusSchema.safeParse(valid);
    expect(res.success).toBe(true);
  });

  it("should reject transition input without description", () => {
    const invalid = {
      newStatus: "SUBMITTED" as ComplaintStatus,
      description: "",
    };
    const res = TransitionStatusSchema.safeParse(invalid);
    expect(res.success).toBe(false);
  });
});
