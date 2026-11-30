import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { useExitsToast } from "@/components/exits/ToastProvider";
import { Button } from "@/components/shadcn/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/shadcn/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/shadcn/dialog";
import { Input } from "@/components/shadcn/input";
import { Label } from "@/components/shadcn/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/shadcn/sheet";
import { Skeleton } from "@/components/shadcn/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/shadcn/tabs";
import {
  EXITS_MOTION_MS,
  exitsFadeUp,
  exitsPress,
  exitsSpring,
  exitsTween,
} from "@/lib/motion/exits-motion-presets";

/** Premium motion / Animate UI pilots for the DEV playground only. */
export function ShadcnMotionShowcase() {
  const reduceMotion = useReducedMotion();
  const exitsToast = useExitsToast();
  const [pulse, setPulse] = useState(0);

  return (
    <>
      <Card className="md:col-span-2 xl:col-span-3">
        <CardHeader>
          <CardTitle>Motion · Animate UI pilots</CardTitle>
          <CardDescription>
            Dialog + Tabs use Animate UI Radix primitives. Buttons/cards use motion/react presets (
            {EXITS_MOTION_MS.fast}/{EXITS_MOTION_MS.normal}/{EXITS_MOTION_MS.expressive}ms). Reduced
            motion: {reduceMotion ? "ON" : "OFF"}.
          </CardDescription>
        </CardHeader>
        <CardContent className="exits-shadcn-standards__stack">
          <div className="exits-shadcn-standards__row">
            <motion.div {...(reduceMotion ? {} : exitsPress)}>
              <Button
                type="button"
                onClick={() => {
                  setPulse((n) => n + 1);
                  exitsToast.info(
                    "Press feedback",
                    "Subtle scale via motion/react whileTap.",
                  );
                }}
              >
                Animated press
              </Button>
            </motion.div>

            <Dialog>
              <DialogTrigger asChild>
                <Button type="button" variant="outline">
                  Animated dialog
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Animate UI Dialog</DialogTitle>
                  <DialogDescription>
                    Radix dialog with Motion enter/exit. Focus returns to the trigger on close.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                  <Button type="button">Continue</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Sheet>
              <SheetTrigger asChild>
                <Button type="button" variant="secondary">
                  Mobile bottom sheet
                </Button>
              </SheetTrigger>
              <SheetContent side="bottom" className="rounded-t-xl">
                <SheetHeader>
                  <SheetTitle>Action sheet</SheetTitle>
                  <SheetDescription>
                    Prefer bottom sheets on narrow viewports. Dismiss with Escape or backdrop.
                  </SheetDescription>
                </SheetHeader>
              </SheetContent>
            </Sheet>

            <Button type="button" variant="ghost" asChild>
              <Link to="/ui-standards/personal-concepts">Personal concepts</Link>
            </Button>
          </div>

          <Tabs defaultValue="enter">
            <TabsList>
              <TabsTrigger value="enter">Enter</TabsTrigger>
              <TabsTrigger value="spring">Spring</TabsTrigger>
              <TabsTrigger value="exit">Exit</TabsTrigger>
            </TabsList>
            <TabsContent value="enter" className="pt-3 text-sm text-muted-foreground">
              Fast / Normal / Expressive tweens prefer opacity + transform.
            </TabsContent>
            <TabsContent value="spring" className="pt-3 text-sm text-muted-foreground">
              Soft spring stiffness {exitsSpring.soft.stiffness}, damping {exitsSpring.soft.damping}.
            </TabsContent>
            <TabsContent value="exit" className="pt-3 text-sm text-muted-foreground">
              Exits use a quicker {exitsTween.exit.duration * 1000}ms push — not a bounce.
            </TabsContent>
          </Tabs>

          <div className="exits-shadcn-standards__row items-stretch">
            <motion.div
              key={pulse}
              className="min-w-[12rem] rounded-[var(--radius)] border border-border bg-card p-4 shadow-[var(--exits-shadcn-elev-1)]"
              initial={reduceMotion ? false : exitsFadeUp.initial}
              animate={exitsFadeUp.animate}
              transition={exitsTween.expressive}
            >
              <p className="m-0 text-sm font-medium">Interactive card</p>
              <p className="m-0 mt-1 text-xs text-muted-foreground">Re-enter on press count: {pulse}</p>
            </motion.div>

            <div className="min-w-[12rem] space-y-2 rounded-[var(--radius)] border border-border p-4">
              <p className="m-0 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Skeleton / loading
              </p>
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-4/5" />
            </div>

            <div className="min-w-[14rem] space-y-2">
              <Label htmlFor="motion-focus-input">Input focus</Label>
              <Input id="motion-focus-input" placeholder="Focus for ring transition" />
              <p className="m-0 text-xs text-muted-foreground">
                Border/ring uses --exits-motion-normal ({EXITS_MOTION_MS.normal}ms).
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
