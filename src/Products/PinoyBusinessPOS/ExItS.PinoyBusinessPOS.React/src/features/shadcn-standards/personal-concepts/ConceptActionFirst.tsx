import { CheckSquare, HandCoins, History, Store, Wallet } from "lucide-react";
import {
  SAMPLE_ACTIVITY,
  SAMPLE_KPIS,
  SAMPLE_NAV,
  SAMPLE_QUICK_ACTIONS,
  SAMPLE_TODOS,
} from "@/features/shadcn-standards/personal-concepts/sample-content";
import { EXITS_LUCIDE_CLASS } from "@/lib/icons/exits-lucide";
import { Checkbox } from "@/components/shadcn/checkbox";

/** C — Action-First Personal: to-do + QA prominence, compact money, mobile dock. */
export function ConceptActionFirst() {
  const money = SAMPLE_KPIS.filter((k) => k.id !== "people").slice(0, 3);

  return (
    <div className="concept-action" data-concept="action-first">
      <div className="concept-action__body">
        <section className="concept-action__money" aria-label="Sample compact money summary">
          {money.map((kpi) => (
            <div key={kpi.id} className="concept-action__money-chip">
              <strong>{kpi.sampleAmount}</strong>
              <span>
                {kpi.label} · sample
              </span>
            </div>
          ))}
        </section>

        <section aria-label="Sample quick actions">
          <h3 className="concept-list-title">Quick actions</h3>
          <div className="concept-action__qa">
            {SAMPLE_QUICK_ACTIONS.map((qa) => (
              <button key={qa.id} type="button" className="concept-action__qa-btn" data-tone={qa.tone}>
                {qa.label}
              </button>
            ))}
          </div>
        </section>

        <section className="concept-action__todo" aria-label="Sample to-do">
          <h3 className="concept-list-title">To-do · needs attention</h3>
          {SAMPLE_TODOS.map((todo) => (
            <label key={todo.id} className="concept-action__todo-item" data-urgent={todo.urgent}>
              <Checkbox defaultChecked={false} aria-label={todo.title} />
              <span>
                <strong className="block text-sm">{todo.title}</strong>
                <small className="text-muted-foreground">{todo.due}</small>
              </span>
            </label>
          ))}
        </section>

        <section className="rounded-[var(--radius)] border border-border bg-card p-3 md:hidden">
          <h3 className="concept-list-title">Recent activity</h3>
          {SAMPLE_ACTIVITY.slice(0, 3).map((item) => (
            <div key={item.id} className="concept-activity-row">
              <History className={EXITS_LUCIDE_CLASS.sm} aria-hidden />
              <div>
                <strong>{item.title}</strong>
                <div>
                  <small>{item.detail}</small>
                </div>
              </div>
              <small>{item.when}</small>
            </div>
          ))}
        </section>
      </div>

      <aside className="concept-action__rail" aria-label="Sample desktop activity rail">
        <h3 className="concept-list-title">Recent activity</h3>
        {SAMPLE_ACTIVITY.map((item) => (
          <div key={item.id} className="concept-activity-row">
            {item.kind === "order" ? (
              <Store className={EXITS_LUCIDE_CLASS.sm} aria-hidden />
            ) : item.kind === "payment" ? (
              <Wallet className={EXITS_LUCIDE_CLASS.sm} aria-hidden />
            ) : item.kind === "todo" ? (
              <CheckSquare className={EXITS_LUCIDE_CLASS.sm} aria-hidden />
            ) : (
              <HandCoins className={EXITS_LUCIDE_CLASS.sm} aria-hidden />
            )}
            <div>
              <strong>{item.title}</strong>
              <div>
                <small>{item.detail}</small>
              </div>
            </div>
            <small>{item.when}</small>
          </div>
        ))}
      </aside>

      <nav className="concept-action__dock" aria-label="Sample mobile bottom navigation">
        {SAMPLE_NAV.map((item, index) => (
          <span key={item.id} data-active={index === 0}>
            {item.label}
          </span>
        ))}
      </nav>
    </div>
  );
}
