/**
 * SAMPLE / CONCEPT content only — not live balances, not API data.
 * Shapes mirror Personal Home contracts for layout exploration.
 */

export const CONCEPT_SAMPLE_BANNER =
  "Sample concept content — not live financial data. Functional Personal Home is unchanged.";

export type ConceptKpi = {
  id: string;
  label: string;
  /** Display string only — inventing live money as real is forbidden */
  sampleAmount: string;
  tone: "neutral" | "lent" | "owe" | "warn";
  hint: string;
};

export type ConceptActivity = {
  id: string;
  title: string;
  detail: string;
  when: string;
  kind: "payment" | "loan" | "todo" | "order";
};

export type ConceptTodo = {
  id: string;
  title: string;
  due: string;
  urgent: boolean;
};

export type ConceptQuickAction = {
  id: string;
  label: string;
  tone: "primary" | "lent" | "owe" | "people" | "stores";
};

export const SAMPLE_KPIS: ConceptKpi[] = [
  {
    id: "lent",
    label: "I lent",
    sampleAmount: "₱12,450.00",
    tone: "lent",
    hint: "Sample",
  },
  {
    id: "owe",
    label: "I owe",
    sampleAmount: "₱3,280.00",
    tone: "owe",
    hint: "Sample",
  },
  {
    id: "stores",
    label: "Stores to pay",
    sampleAmount: "₱890.00",
    tone: "warn",
    hint: "Sample",
  },
  {
    id: "people",
    label: "People",
    sampleAmount: "24",
    tone: "neutral",
    hint: "Sample count",
  },
];

export const SAMPLE_ACTIVITY: ConceptActivity[] = [
  {
    id: "a1",
    title: "Payment recorded",
    detail: "Sample · Maya Rivera · Utang",
    when: "Today",
    kind: "payment",
  },
  {
    id: "a2",
    title: "New loan noted",
    detail: "Sample · Alex Cruz · ₱500.00",
    when: "Yesterday",
    kind: "loan",
  },
  {
    id: "a3",
    title: "To-do completed",
    detail: "Sample · Follow up on delivery",
    when: "Mon",
    kind: "todo",
  },
  {
    id: "a4",
    title: "Order update",
    detail: "Sample · Neighborhood sari-sari",
    when: "Sun",
    kind: "order",
  },
];

export const SAMPLE_TODOS: ConceptTodo[] = [
  {
    id: "t1",
    title: "Confirm payment with Maya",
    due: "Due today",
    urgent: true,
  },
  {
    id: "t2",
    title: "Add receipt photo for store credit",
    due: "Due tomorrow",
    urgent: false,
  },
  {
    id: "t3",
    title: "Review people without recent activity",
    due: "This week",
    urgent: false,
  },
];

export const SAMPLE_QUICK_ACTIONS: ConceptQuickAction[] = [
  { id: "qa1", label: "Add person", tone: "people" },
  { id: "qa2", label: "Record lent", tone: "lent" },
  { id: "qa3", label: "Record owe", tone: "owe" },
  { id: "qa4", label: "Stores", tone: "stores" },
];

export const SAMPLE_NAV = [
  { id: "home", label: "Home" },
  { id: "people", label: "People" },
  { id: "money", label: "Money" },
  { id: "more", label: "More" },
] as const;
