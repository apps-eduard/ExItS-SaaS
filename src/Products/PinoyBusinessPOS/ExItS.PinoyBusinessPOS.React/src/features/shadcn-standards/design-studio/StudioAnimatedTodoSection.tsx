import { useState, type ReactNode } from "react";
import { ArrowRight, Ellipsis, ListChecks, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/shadcn/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/shadcn/tabs";
import {
  ExitsAnimatedTaskCheckbox,
  ExitsAnimatedTaskTitle,
  ExitsAnimatedTodoList,
  ExitsHomeTodoEmpty,
  ExitsHomeTodoRow,
  useExitsTodoPresentation,
} from "@/components/exits/todo";
import {
  EXITS_TASK_COLOR_HEX,
  EXITS_TASK_COLOR_IDS,
  exitsTaskColorFromId,
} from "@/lib/design-system/exits-task-colors";
import { exitsTween } from "@/lib/motion/exits-motion-presets";
import { useOptionalDesignStudioControls } from "@/features/shadcn-standards/design-studio/studio-controls";

type FixtureTodo = {
  id: string;
  title: string;
  dueLabel: string;
  completed: boolean;
};

const FIXTURE_SEED: FixtureTodo[] = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    title: "Confirm repayment with Ana",
    dueLabel: "Today · 5:00 PM",
    completed: false,
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    title: "Review store credit statement",
    dueLabel: "Today · 7:00 PM",
    completed: false,
  },
  {
    id: "11111111-1111-4111-8111-111111111103",
    title: "Call Ben about balance",
    dueLabel: "Today · Evening",
    completed: false,
  },
  {
    id: "11111111-1111-4111-8111-111111111104",
    title: "Prepare weekend grocery list",
    dueLabel: "Today",
    completed: false,
  },
  {
    id: "11111111-1111-4111-8111-111111111105",
    title: "Send invitation reminder",
    dueLabel: "Today",
    completed: false,
  },
  {
    id: "11111111-1111-4111-8111-111111111106",
    title: "Sixth task (revealed after complete)",
    dueLabel: "Today",
    completed: false,
  },
];

function StudioCard({
  title,
  description,
  children,
  wide,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <section className={`studio-card${wide ? " md:col-span-2 xl:col-span-3" : ""}`}>
      <h2>{title}</h2>
      {description ? <p className="studio-card__desc">{description}</p> : null}
      {children}
    </section>
  );
}

/**
 * Design Studio — Animated To-do List & Task Checkbox (production primitives).
 * Fixtures only — never written to user accounts.
 */
export function StudioAnimatedTodoSection() {
  const controls = useOptionalDesignStudioControls();
  const reduceMotion = Boolean(controls?.reducedMotionPreview);
  const [rows, setRows] = useState(FIXTURE_SEED);
  const [tab, setTab] = useState<"today" | "upcoming" | "overdue">("today");
  const presentation = useExitsTodoPresentation({ reduceMotion });

  const openRows = rows.filter((row) => !row.completed);
  const serverVisible = openRows.slice(0, 5);
  const visible = presentation.mergeVisible(serverVisible, rows);

  function toggleFixture(todo: FixtureTodo, next: boolean) {
    if (next) {
      presentation.beginComplete(todo.id, { willLeaveList: true, snapshot: todo });
    } else {
      presentation.beginReopen(todo.id, { willLeaveList: false, snapshot: todo });
    }
    setRows((current) =>
      current.map((row) => (row.id === todo.id ? { ...row, completed: next } : row)),
    );
  }

  return (
    <div data-testid="studio-animated-todo">
      <header className="exits-design-studio__intro">
        <h1>Animated To-do List & Task Checkbox</h1>
        <p>
          Production <code>ExitsAnimatedTaskCheckbox</code>,{" "}
          <code>ExitsAnimatedTaskTitle</code>, and <code>ExitsAnimatedTodoList</code> — Motion
          fill, pathLength checkmark, colored strikethrough, optimistic presentation hold.
          Home max-five preview. Reduced-motion preview:{" "}
          {reduceMotion ? "on" : "off"}.
        </p>
      </header>

      <div className="exits-design-studio__grid exits-design-studio__grid--wide">
        <StudioCard title="Checkbox color family" description="All six decorative colors." wide>
          <div className="flex flex-wrap items-center gap-4" data-testid="studio-todo-colors">
            {EXITS_TASK_COLOR_IDS.map((id) => (
              <div key={id} className="flex flex-col items-center gap-2">
                <ExitsAnimatedTaskCheckbox
                  taskId={`color-${id}`}
                  color={id}
                  checked={false}
                  label={`${id} unchecked`}
                  forceReducedMotion={reduceMotion}
                  onCheckedChange={() => undefined}
                  testId={`studio-todo-check-${id}-off`}
                />
                <ExitsAnimatedTaskCheckbox
                  taskId={`color-${id}-on`}
                  color={id}
                  checked
                  label={`${id} checked`}
                  forceReducedMotion={reduceMotion}
                  onCheckedChange={() => undefined}
                  testId={`studio-todo-check-${id}-on`}
                />
                <span className="text-xs text-muted-foreground">
                  {id} · {EXITS_TASK_COLOR_HEX[id]}
                </span>
              </div>
            ))}
          </div>
        </StudioCard>

        <StudioCard
          title="Home widget preview (max 5)"
          description="Fixture tasks · complete to reveal next eligible · tabs unchanged."
          wide
        >
          <div
            className="mx-auto w-full max-w-[22.5rem] rounded-[1.1rem] border border-border bg-card p-4"
            data-testid="studio-todo-home-preview"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="m-0 inline-flex items-center gap-2 text-[0.95rem] font-semibold">
                <ListChecks className="size-5 text-muted-foreground" aria-hidden />
                To-do
              </h3>
              <div className="flex items-center gap-1.5">
                <span className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground">
                  <Plus className="size-4" aria-hidden />
                </span>
                <Button type="button" variant="ghost" size="sm" asChild>
                  <Link to="/personal/todo">
                    View all
                    <ArrowRight className="ms-1.5 size-4 opacity-70" aria-hidden />
                  </Link>
                </Button>
              </div>
            </div>

            <Tabs
              value={tab}
              onValueChange={(v) => setTab(v as typeof tab)}
              className="home-v3-todo-tabs"
            >
              <TabsList
                appearance="filled-pill"
                aria-label="To-do"
                data-testid="studio-todo-tabs"
                transition={reduceMotion ? { duration: 0 } : exitsTween.nav}
              >
                <TabsTrigger value="today">Today ({openRows.length})</TabsTrigger>
                <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
                <TabsTrigger value="overdue">Overdue</TabsTrigger>
              </TabsList>
              <TabsContent value="today" className="mt-2">
                {visible.length === 0 ? (
                  <ExitsHomeTodoEmpty
                    tab="today"
                    title="You're all caught up!"
                    detail="No tasks scheduled for today."
                    addLabel="Add to-do"
                    testId="studio-todo-empty-today"
                  />
                ) : (
                  <ExitsAnimatedTodoList
                    className="home-v3-list m-0 list-none p-0"
                    testId="studio-todo-list"
                  >
                    {visible.map((todo) => {
                      const completed = presentation.visualCompleted(todo.id, todo.completed);
                      return (
                        <ExitsHomeTodoRow
                          key={todo.id}
                          id={todo.id}
                          title={todo.title}
                          detail={
                            <>
                              {todo.dueLabel}
                              <span className="sr-only">
                                color {exitsTaskColorFromId(todo.id)}
                              </span>
                            </>
                          }
                          completed={completed}
                          completeLabel="Toggle fixture task"
                          reopenLabel="Toggle fixture task"
                          forceReducedMotion={reduceMotion}
                          testId={`studio-todo-row-${todo.id}`}
                          checkTestId={`studio-todo-row-check-${todo.id}`}
                          onExited={presentation.onExited}
                          onCheckedChange={(next) => toggleFixture(todo, next)}
                        />
                      );
                    })}
                  </ExitsAnimatedTodoList>
                )}
              </TabsContent>
              <TabsContent value="upcoming" className="mt-2">
                <ExitsHomeTodoEmpty
                  tab="upcoming"
                  title="Nothing coming up"
                  detail="Plan ahead by adding your next task."
                  addLabel="Add to-do"
                  testId="studio-todo-empty-upcoming"
                />
              </TabsContent>
              <TabsContent value="overdue" className="mt-2">
                <ExitsHomeTodoEmpty
                  tab="overdue"
                  title="No overdue tasks"
                  detail="You're right on track. Keep it up!"
                  testId="studio-todo-empty-overdue"
                />
              </TabsContent>
            </Tabs>
          </div>
        </StudioCard>

        <StudioCard
          title="Title-only row"
          description="Supporting information omitted — checkbox and menu stay vertically centered."
        >
          <ul className="home-v3-list m-0 list-none p-0" data-testid="studio-todo-title-only">
            <li>
              <div className="exits-home-todo-row">
                <ExitsAnimatedTaskCheckbox
                  taskId="22222222-2222-4222-8222-222222222201"
                  checked={false}
                  label="Title-only unchecked"
                  forceReducedMotion={reduceMotion}
                  onCheckedChange={() => undefined}
                  testId="studio-todo-title-only-check"
                />
                <div className="exits-home-todo-row__main">
                  <ExitsAnimatedTaskTitle
                    taskId="22222222-2222-4222-8222-222222222201"
                    completed={false}
                    forceReducedMotion={reduceMotion}
                  >
                    Wrap-friendly title without a due line that can span two lines when the
                    viewport is narrow
                  </ExitsAnimatedTaskTitle>
                </div>
                <span className="exits-home-todo-row__menu" aria-hidden>
                  <Ellipsis className="size-4" />
                </span>
              </div>
            </li>
          </ul>
        </StudioCard>

        <StudioCard title="Empty · Today">
          <ExitsHomeTodoEmpty
            tab="today"
            title="You're all caught up!"
            detail="No tasks scheduled for today."
            addLabel="Add to-do"
            testId="studio-todo-card-empty-today"
          />
        </StudioCard>
        <StudioCard title="Empty · Upcoming">
          <ExitsHomeTodoEmpty
            tab="upcoming"
            title="Nothing coming up"
            detail="Plan ahead by adding your next task."
            addLabel="Add to-do"
            testId="studio-todo-card-empty-upcoming"
          />
        </StudioCard>
        <StudioCard title="Empty · Overdue">
          <ExitsHomeTodoEmpty
            tab="overdue"
            title="No overdue tasks"
            detail="You're right on track. Keep it up!"
            testId="studio-todo-card-empty-overdue"
          />
        </StudioCard>

        <StudioCard title="Loading / error placeholders">
          <p className="m-0 text-sm text-muted-foreground" data-testid="studio-todo-loading">
            Loading to-dos…
          </p>
          <p className="mt-2 m-0 text-sm text-muted-foreground" data-testid="studio-todo-error">
            Could not load to-dos.
          </p>
        </StudioCard>
      </div>
    </div>
  );
}
