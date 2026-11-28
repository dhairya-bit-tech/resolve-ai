import { describe, it, expect } from "vitest";
import { CreateReminderSchema, NOTIFICATION_TYPES, REMINDER_STATUSES } from "@resolve-ai/shared";

describe("Phase 8: Notifications and Reminders Services", () => {
  it("should validate reminder creation with future scheduled dates", () => {
    const validReminder = {
      title: "Follow up with Nodal Grievance Officer on 15-day cure notice",
      scheduledAt: "2026-12-15T10:00:00.000Z",
      complaintId: "11111111-1111-1111-1111-111111111111",
    };

    const parsed = CreateReminderSchema.safeParse(validReminder);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.title).toContain("Nodal Grievance Officer");
      expect(parsed.data.scheduledAt).toBe("2026-12-15T10:00:00.000Z");
    }
  });

  it("should reject invalid reminder titles or non-datetime strings", () => {
    const invalidDate = {
      title: "Valid Title",
      scheduledAt: "not-a-datetime",
    };
    const dateResult = CreateReminderSchema.safeParse(invalidDate);
    expect(dateResult.success).toBe(false);

    const emptyTitle = {
      title: "a", // Min length 2
      scheduledAt: "2026-12-15T10:00:00.000Z",
    };
    const titleResult = CreateReminderSchema.safeParse(emptyTitle);
    expect(titleResult.success).toBe(false);
  });

  it("should enforce supported notification types and reminder statuses", () => {
    expect(NOTIFICATION_TYPES).toContain("COMPLAINT_STATUS");
    expect(NOTIFICATION_TYPES).toContain("DOCUMENT_PROCESSED");
    expect(NOTIFICATION_TYPES).toContain("REMINDER_ALERT");
    expect(NOTIFICATION_TYPES).toContain("SYSTEM");

    expect(REMINDER_STATUSES).toContain("SCHEDULED");
    expect(REMINDER_STATUSES).toContain("SENT");
    expect(REMINDER_STATUSES).toContain("CANCELLED");
  });
});
