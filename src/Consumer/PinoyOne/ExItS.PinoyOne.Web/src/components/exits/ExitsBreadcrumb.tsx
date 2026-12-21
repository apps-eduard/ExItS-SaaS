import { Fragment, useMemo } from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/shadcn/breadcrumb";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/shadcn/dropdown-menu";
import { cn } from "@/lib/utils";

export type ExitsBreadcrumbCrumb = {
  id: string;
  label: string;
  /** React Router path — omit for current page */
  to?: string;
};

type Props = {
  items: ReadonlyArray<ExitsBreadcrumbCrumb>;
  /** Collapse middle crumbs when longer than this (default 4). */
  maxItems?: number;
  className?: string;
  testId?: string;
};

export function ExitsBreadcrumb({
  items,
  maxItems = 4,
  className,
  testId = "exits-breadcrumb",
}: Props) {
  const crumbs = useMemo(() => {
    if (items.length <= maxItems || maxItems < 3) {
      return { head: items.slice(0, -1), overflow: [] as ExitsBreadcrumbCrumb[], current: items.at(-1) };
    }
    const current = items.at(-1);
    const head = items.slice(0, 1);
    const overflow = items.slice(1, -1);
    return { head, overflow, current };
  }, [items, maxItems]);

  if (!crumbs.current) return null;

  return (
    <Breadcrumb className={cn("exits-breadcrumb", className)} data-testid={testId}>
      <BreadcrumbList>
        {crumbs.head.map((item, index) => (
          <Fragment key={item.id}>
            {index > 0 ? (
              <BreadcrumbSeparator>
                <ChevronRight className="size-3.5" aria-hidden />
              </BreadcrumbSeparator>
            ) : null}
            <BreadcrumbItem>
              {item.to ? (
                <BreadcrumbLink asChild>
                  <Link to={item.to}>{item.label}</Link>
                </BreadcrumbLink>
              ) : (
                <BreadcrumbPage>{item.label}</BreadcrumbPage>
              )}
            </BreadcrumbItem>
          </Fragment>
        ))}

        {crumbs.overflow.length > 0 ? (
          <>
            <BreadcrumbSeparator>
              <ChevronRight className="size-3.5" aria-hidden />
            </BreadcrumbSeparator>
            <BreadcrumbItem>
              <DropdownMenu>
                <DropdownMenuTrigger
                  className="exits-breadcrumb__overflow"
                  aria-label="Show more path segments"
                  data-testid={`${testId}-overflow`}
                >
                  <BreadcrumbEllipsis />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  {crumbs.overflow.map((item) => (
                    <DropdownMenuItem key={item.id} asChild={Boolean(item.to)}>
                      {item.to ? (
                        <Link to={item.to}>{item.label}</Link>
                      ) : (
                        <span>{item.label}</span>
                      )}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </BreadcrumbItem>
          </>
        ) : null}

        <BreadcrumbSeparator>
          <ChevronRight className="size-3.5" aria-hidden />
        </BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbPage>{crumbs.current.label}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
