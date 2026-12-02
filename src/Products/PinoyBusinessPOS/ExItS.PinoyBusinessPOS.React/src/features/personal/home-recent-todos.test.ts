import { describe, expect, it } from "vitest";
import type { PersonalTodoDto } from "@/api/platform/personal-todo-client";
import {
  formatHomeRecentTodoDue,
  homeRecentTodoHasPriority,
  homeRecentTodoPriorityLabelKey,
  selectHomeRecentTodos,
} from "@/features/personal/home-recent-todos";
import type { MessageKey } from "@/i18n/messages";

const t = (key: MessageKey) => key;

/** Local calendar anchors so classifyTodoDue buckets stay stable across timezones. */
const now = new Date(2026, 10, 19, 12, 0, 0);
const overdueDue = new Date(2026, 10, 10, 9, 0, 0).toISOString();
const overdueDueLater = new Date(2026, 10, 15, 9, 0, 0).toISOString();
const todayDue = new Date(2026, 10, 19, 18, 0, 0).toISOString();
const upcomingDue = new Date(2026, 10, 25, 9, 0, 0).toISOString();

function todo(partial: Partial<PersonalTodoDto>): PersonalTodoDto {
  return {
    id: "cccccccc-cccc-cccc-cccc-cccccccccccc",
    ownerUserIdentityId: "11111111-1111-1111-1111-111111111111",
    title: "Buy milk",
    notes: null,
    dueAtUtc: null,
    reminderAtUtc: null,
    reminderNotifiedAtUtc: null,
    priority: "Normal",
    status: "Open",
    relatedEntityType: null,
    relatedEntityId: null,
    createdAtUtc: "2026-11-07T09:00:00Z",
    updatedAtUtc: "2026-11-07T09:00:00Z",
    completedAtUtc: null,
    version: 1,
    ...partial,
  };
}

describe("home-recent-todos", () => {
  it("returns only open tasks capped at five", () => {
    const items = selectHomeRecentTodos(
      [
        todo({ id: "cccccccc-cccc-cccc-cccc-ccccccccccc1", title: "A", status: "Completed" }),
        todo({ id: "cccccccc-cccc-cccc-cccc-ccccccccccc2", title: "B", createdAtUtc: "2026-11-01T00:00:00Z" }),
        todo({ id: "cccccccc-cccc-cccc-cccc-ccccccccccc3", title: "C", createdAtUtc: "2026-11-02T00:00:00Z" }),
        todo({ id: "cccccccc-cccc-cccc-cccc-ccccccccccc4", title: "D", createdAtUtc: "2026-11-03T00:00:00Z" }),
        todo({ id: "cccccccc-cccc-cccc-cccc-ccccccccccc5", title: "E", createdAtUtc: "2026-11-04T00:00:00Z" }),
        todo({ id: "cccccccc-cccc-cccc-cccc-ccccccccccc6", title: "F", createdAtUtc: "2026-11-05T00:00:00Z" }),
        todo({ id: "cccccccc-cccc-cccc-cccc-ccccccccccc7", title: "G", status: "Cancelled" }),
        todo({ id: "cccccccc-cccc-cccc-cccc-ccccccccccc8", title: "H", createdAtUtc: "2026-11-06T00:00:00Z" }),
      ],
      now,
    );
    expect(items).toHaveLength(5);
    expect(items.map((item) => item.title)).toEqual(["B", "C", "D", "E", "F"]);
    expect(items.every((item) => item.href.startsWith("/personal/todo/"))).toBe(true);
    expect(items.every((item) => item.priority === "Normal")).toBe(true);
  });

  it("prioritizes overdue, then due date, then creation date", () => {
    const items = selectHomeRecentTodos(
      [
        todo({
          id: "cccccccc-cccc-cccc-cccc-ccccccccccc1",
          title: "No due late create",
          dueAtUtc: null,
          createdAtUtc: "2026-11-10T00:00:00Z",
        }),
        todo({
          id: "cccccccc-cccc-cccc-cccc-ccccccccccc2",
          title: "Upcoming later",
          dueAtUtc: upcomingDue,
          createdAtUtc: "2026-11-01T00:00:00Z",
        }),
        todo({
          id: "cccccccc-cccc-cccc-cccc-ccccccccccc3",
          title: "Overdue older",
          dueAtUtc: overdueDue,
          createdAtUtc: "2026-11-02T00:00:00Z",
          priority: "High",
        }),
        todo({
          id: "cccccccc-cccc-cccc-cccc-ccccccccccc4",
          title: "Overdue newer",
          dueAtUtc: overdueDueLater,
          createdAtUtc: "2026-11-03T00:00:00Z",
        }),
        todo({
          id: "cccccccc-cccc-cccc-cccc-ccccccccccc5",
          title: "Today",
          dueAtUtc: todayDue,
          createdAtUtc: "2026-11-04T00:00:00Z",
        }),
        todo({
          id: "cccccccc-cccc-cccc-cccc-ccccccccccc6",
          title: "No due early create",
          dueAtUtc: null,
          createdAtUtc: "2026-11-01T00:00:00Z",
          priority: "None",
        }),
      ],
      now,
    );

    expect(items.map((item) => item.title)).toEqual([
      "Overdue older",
      "Overdue newer",
      "Today",
      "Upcoming later",
      "No due early create",
    ]);
    expect(items[0]?.dueBucket).toBe("overdue");
    expect(items[0]?.priority).toBe("High");
    expect(items[2]?.dueBucket).toBe("today");
    expect(items[4]?.priority).toBe("None");
  });

  it("formats due indicators and includes overdue date", () => {
    const overdueLabel = formatHomeRecentTodoDue(overdueDue, "overdue", t);
    expect(overdueLabel.startsWith("personal.todo.countOverdue")).toBe(true);
    expect(overdueLabel).toMatch(/Nov/);
    expect(formatHomeRecentTodoDue(todayDue, "today", t)).toBe("personal.todo.countToday");
    expect(formatHomeRecentTodoDue(null, "none", t)).toBe("personal.todo.noDue");
    expect(formatHomeRecentTodoDue(upcomingDue, "upcoming", t)).toMatch(/Nov/);
  });

  it("exposes priority labels for end-aligned meta display", () => {
    expect(homeRecentTodoHasPriority("High")).toBe(true);
    expect(homeRecentTodoHasPriority("Normal")).toBe(true);
    expect(homeRecentTodoHasPriority("Low")).toBe(true);
    expect(homeRecentTodoHasPriority("None")).toBe(false);
    expect(homeRecentTodoHasPriority(null)).toBe(false);
    expect(homeRecentTodoPriorityLabelKey("High")).toBe("personal.todo.priorityHigh");
    expect(homeRecentTodoPriorityLabelKey("Normal")).toBe("personal.todo.priorityNormal");
    expect(homeRecentTodoPriorityLabelKey("Low")).toBe("personal.todo.priorityLow");
  });
});
