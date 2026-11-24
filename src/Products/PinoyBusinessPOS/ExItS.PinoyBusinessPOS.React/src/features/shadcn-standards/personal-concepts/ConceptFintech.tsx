import { Bell, HandCoins, ListTodo, Store, Wallet } from "lucide-react";
import {
  SAMPLE_ACTIVITY,
  SAMPLE_KPIS,
  SAMPLE_NAV,
  SAMPLE_QUICK_ACTIONS,
  SAMPLE_TODOS,
} from "@/features/shadcn-standards/personal-concepts/sample-content";
import { EXITS_LUCIDE_CLASS } from "@/lib/icons/exits-lucide";
import { Button } from "@/components/shadcn/button";

/** B — Modern Fintech: compact overview, semantic surfaces, strong hierarchy. */
export function ConceptFintech() {
  return (
    <div className="concept-fintech" data-concept="fintech">
      <aside className="concept-fintech__side" aria-label="Sample desktop sidebar">
        {SAMPLE_NAV.map((item, index) => (
          <a key={item.id} className="concept-fintech__side-link" href="#concept-fintech" data-active={index === 0}>
            {item.label}
          </a>
        ))}
      </aside>

      <div className="concept-fintech__main">
        <section className="concept-fintech__hero-card" aria-label="Sample net overview">
          <div className="concept-fintech__hero-label">Sample overview · not live</div>
          <div className="concept-fintech__hero-value">₱9,170.00</div>
          <p className="m-0 mt-2 text-sm opacity-90">Lent minus owe (illustrative only)</p>
        </section>

        <section className="concept-fintech__kpi-row" aria-label="Sample KPI strip">
          {SAMPLE_KPIS.map((kpi) => (
            <article key={kpi.id} className="concept-fintech__kpi" data-tone={kpi.tone}>
              <div className="concept-fintech__kpi-label">{kpi.label}</div>
              <div className="concept-fintech__kpi-value">{kpi.sampleAmount}</div>
            </article>
          ))}
        </section>

        <div className="flex flex-wrap gap-2">
          {SAMPLE_QUICK_ACTIONS.map((qa) => (
            <Button key={qa.id} type="button" size="sm" variant={qa.tone === "primary" ? "default" : "outline"}>
              {qa.label}
            </Button>
          ))}
        </div>

        <div className="concept-fintech__split">
          <section className="rounded-[var(--radius)] border border-border bg-card p-3">
            <h3 className="concept-list-title">Needs attention</h3>
            {SAMPLE_TODOS.map((todo) => (
              <div key={todo.id} className="concept-activity-row">
                <ListTodo className={EXITS_LUCIDE_CLASS.sm} aria-hidden />
                <div>
                  <strong>{todo.title}</strong>
                  <div>
                    <small>{todo.due}</small>
                  </div>
                </div>
                {todo.urgent ? <Bell className={EXITS_LUCIDE_CLASS.sm} aria-hidden /> : <span />}
              </div>
            ))}
          </section>

          <section className="rounded-[var(--radius)] border border-border bg-card p-3">
            <h3 className="concept-list-title">Recent activity</h3>
            {SAMPLE_ACTIVITY.map((item) => (
              <div key={item.id} className="concept-activity-row">
                {item.kind === "order" ? (
                  <Store className={EXITS_LUCIDE_CLASS.sm} aria-hidden />
                ) : item.kind === "payment" ? (
                  <Wallet className={EXITS_LUCIDE_CLASS.sm} aria-hidden />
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
          </section>
        </div>

        <nav className="concept-fintech__bottom-nav" aria-label="Sample mobile navigation">
          {SAMPLE_NAV.map((item, index) => (
            <span key={item.id} data-active={index === 0}>
              {item.label}
            </span>
          ))}
        </nav>
      </div>
    </div>
  );
}
