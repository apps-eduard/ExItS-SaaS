import { describe, expect, it } from "vitest";
import {
  formatNotificationReference,
  resolveNotificationVisual,
} from "@/features/personal/notification-visual";

describe("notification-visual", () => {
  it("maps order, utang, connection, payment, and urgent accents", () => {
    expect(resolveNotificationVisual("CustomerOrderAccepted").accent).toBe("blue");
    expect(resolveNotificationVisual("CustomerOrderCompleted").accent).toBe("success");
    expect(resolveNotificationVisual("PersonalUtangInvitation").accent).toBe("violet");
    expect(resolveNotificationVisual("PersonalConnectionRequest").accent).toBe("teal");
    expect(resolveNotificationVisual("PersonalDebtRelationship").accent).toBe("warning");
    expect(
      resolveNotificationVisual("PersonalTodo", { title: "Urgent reminder" }).accent,
    ).toBe("danger");
  });

  it("formats short references and truncates long ids", () => {
    expect(formatNotificationReference("ORD-12")).toBe("ORD-12");
    expect(formatNotificationReference(null)).toBeNull();
    const long = "abcdefghijklmnopqrstuvwxyz0123456789EXTRA";
    expect(formatNotificationReference(long)).toMatch(/…/);
  });
});
