import { HandCoins, ListTodo, Wallet } from "lucide-react";
import {
  SAMPLE_ACTIVITY,
  SAMPLE_KPIS,
  SAMPLE_NAV,
  SAMPLE_TODOS,
} from "@/features/shadcn-standards/personal-concepts/sample-content";
import { EXITS_LUCIDE_CLASS } from "@/lib/icons/exits-lucide";

/** A — Editorial Finance: spacious type-led layout, minimal chrome. */
export function ConceptEditorial() {
  const primaryKpis = SAMPLE_KPIS.slice(0, 3);

  return (
    <div className="concept-editorial" data-concept="editorial">
      <p className="concept-editorial__eyebrow">Personal · Editorial</p>
      <h2 className="concept-editorial__hero">Money, written with room to breathe.</h2>

      <div className="concept-editorial__grid">
        <section aria-label="Sample balances">
          {primaryKpis.map((kpi) => (
            <div key={kpi.id} className="concept-editorial__kpi" data-tone={kpi.tone}>
              <div className="concept-editorial__kpi-label">
                {kpi.label} · {kpi.hint}
              </div>
              <div className="concept-editorial__kpi-value">{kpi.sampleAmount}</div>
            </div>
          ))}
        </section>

        <aside className="concept-editorial__aside">
          <div className="concept-editorial__panel">
            <h3 className="concept-list-title">Needs attention</h3>
            {SAMPLE_TODOS.filter((t) => t.urgent).map((todo) => (
              <div key={todo.id} className="concept-activity-row">
                <ListTodo className={EXITS_LUCIDE_CLASS.sm} aria-hidden />
                <div>
                  <strong>{todo.title}</strong>
                  <div>
                    <small>{todo.due}</small>
                  </div>
                </div>
                <small>Sample</small>
              </div>
            ))}
          </div>

          <div className="concept-editorial__panel">
            <h3 className="concept-list-title">Recent activity</h3>
            {SAMPLE_ACTIVITY.slice(0, 3).map((item) => (
              <div key={item.id} className="concept-activity-row">
                {item.kind === "payment" ? (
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
          </div>
        </aside>
      </div>

      <nav className="concept-editorial__nav" aria-label="Sample desktop navigation">
        {SAMPLE_NAV.map((item, index) => (
          <a key={item.id} href="#concept-editorial" data-active={index === 0}>
            {item.label}
          </a>
        ))}
      </nav>
    </div>
  );
}
