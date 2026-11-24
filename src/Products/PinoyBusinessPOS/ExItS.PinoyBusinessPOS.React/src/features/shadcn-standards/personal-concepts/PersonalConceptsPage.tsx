import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/shadcn/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/shadcn/tabs";
import { ConceptActionFirst } from "@/features/shadcn-standards/personal-concepts/ConceptActionFirst";
import { ConceptEditorial } from "@/features/shadcn-standards/personal-concepts/ConceptEditorial";
import { ConceptFintech } from "@/features/shadcn-standards/personal-concepts/ConceptFintech";
import { CONCEPT_SAMPLE_BANNER } from "@/features/shadcn-standards/personal-concepts/sample-content";
import { UiStandardsAppearanceHost } from "@/features/shadcn-standards/ui-standards-appearance/UiStandardsAppearanceHost";
import { exitsFade, exitsTween } from "@/lib/motion/exits-motion-presets";
import "@/features/shadcn-standards/personal-concepts/personal-concepts.css";

type ConceptId = "editorial" | "fintech" | "action";

function setDocumentTheme(theme: "light" | "dark" | "system") {
  const root = document.documentElement;
  if (theme === "system") {
    const dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    root.setAttribute("data-theme", dark ? "dark" : "light");
    return;
  }
  root.setAttribute("data-theme", theme);
}

function ConceptStage({ id }: { id: ConceptId }) {
  if (id === "fintech") {
    return <ConceptFintech />;
  }
  if (id === "action") {
    return <ConceptActionFirst />;
  }
  return <ConceptEditorial />;
}

/**
 * DEV-only Personal Home design concepts.
 * Does not replace functional Personal Home. Sample content only.
 */
export function PersonalConceptsPage() {
  return (
    <UiStandardsAppearanceHost provideControls syncDesignSystem floatingTrigger>
      <PersonalConceptsPageInner />
    </UiStandardsAppearanceHost>
  );
}

function PersonalConceptsPageInner() {
  const [concept, setConcept] = useState<ConceptId>("editorial");
  const reduceMotion = useReducedMotion();

  return (
    <div className="exits-personal-concepts exits-shadcn-scope">
      <p className="exits-personal-concepts__banner" role="note">
        {CONCEPT_SAMPLE_BANNER}
      </p>

      <header className="exits-personal-concepts__header">
        <div>
          <h1 className="exits-personal-concepts__title">Personal Home concepts</h1>
          <p className="exits-personal-concepts__subtitle">
            Three distinct directions for review. Functional Home stays on the live product route.
          </p>
        </div>
        <div className="exits-personal-concepts__toolbar">
          <Button type="button" size="sm" variant="outline" onClick={() => setDocumentTheme("light")}>
            Light
          </Button>
          <Button type="button" size="sm" variant="outline" onClick={() => setDocumentTheme("dark")}>
            Dark
          </Button>
          <Button type="button" size="sm" variant="secondary" onClick={() => setDocumentTheme("system")}>
            System
          </Button>
          <Button type="button" size="sm" variant="ghost" asChild>
            <Link to="/ui-standards/shadcn">shadcn playground</Link>
          </Button>
          <Button type="button" size="sm" variant="ghost" asChild>
            <Link to="/personal/home-v2">Personal Home V2 preview</Link>
          </Button>
        </div>
      </header>

      <Tabs value={concept} onValueChange={(value) => setConcept(value as ConceptId)} className="gap-3">
        <TabsList aria-label="Concept variants">
          <TabsTrigger value="editorial">A · Editorial</TabsTrigger>
          <TabsTrigger value="fintech">B · Fintech</TabsTrigger>
          <TabsTrigger value="action">C · Action-first</TabsTrigger>
        </TabsList>

        <div className="exits-personal-concepts__stage">
          <AnimatePresence mode="wait">
            <motion.div
              key={concept}
              className="exits-personal-concepts__stage-inner"
              initial={reduceMotion ? false : exitsFade.initial}
              animate={exitsFade.animate}
              exit={reduceMotion ? undefined : exitsFade.exit}
              transition={exitsTween.normal}
            >
              <ConceptStage id={concept} />
            </motion.div>
          </AnimatePresence>
        </div>
      </Tabs>
    </div>
  );
}
