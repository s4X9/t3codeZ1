import { Columns2Icon, GitBranchIcon, LayoutGridIcon, Rows2Icon } from "lucide-react";
import type { ReactNode, Ref } from "react";

import { cn } from "../lib/utils";

const PLACEHOLDER_PROJECT = { name: "Project", path: "~\\Desktop\\Project" };

/**
 * Visual-only project row for the forked shell. Name, path, and layout
 * toggles are placeholders until they are wired to live project data.
 */
const DOWN_PHASES = new Set(["offline", "error"]);

export function connectionDot(phase: string | undefined) {
  if (phase === undefined) return "bg-muted-foreground";
  if (phase === "connected") return "bg-success";
  return DOWN_PHASES.has(phase) ? "bg-destructive" : "bg-warning";
}

function shortenPath(path: string): string {
  const segments = path.split(/[\\/]+/).filter(Boolean);
  return segments.length > 3 ? `…\\${segments.slice(-3).join("\\")}` : path;
}

export function ForkProjectRow({
  ref,
  name: nameProp,
  path: pathProp,
  branch,
  actions,
  connectionPhase,
}: {
  name?: string | undefined;
  path?: string | null | undefined;
  branch?: string | null | undefined;
  actions?: ReactNode;
  connectionPhase?: string | undefined;
  ref?: Ref<HTMLDivElement>;
}) {
  const name = nameProp ?? PLACEHOLDER_PROJECT.name;
  const path = shortenPath(pathProp ?? PLACEHOLDER_PROJECT.path);
  return (
    <div
      ref={ref}
      className="mt-(--fork-topbar-height) flex h-(--fork-projectrow-height) shrink-0 items-center gap-2 border-b border-foreground/15 bg-background px-3 font-mono text-2xs text-muted-foreground"
      data-fork-project-row
    >
      <span
        className={cn("size-1.5 shrink-0 rounded-full", connectionDot(connectionPhase))}
        aria-hidden
      />
      <span className="truncate font-semibold text-foreground">{name}</span>
      <span className="truncate opacity-60">{path}</span>
      {branch ? (
        <span className="flex shrink-0 items-center gap-1">
          <GitBranchIcon className="size-3" aria-hidden />
          <span className="text-fork-accent">{branch}</span>
        </span>
      ) : null}

      <div className="ml-auto flex items-center gap-1">{actions}</div>
      <div className="flex items-center gap-0.5">
        <span className="rounded-sm bg-muted/60 p-1 text-foreground">
          <LayoutGridIcon className="size-3.5" aria-hidden />
        </span>
        <span className="rounded-sm p-1">
          <Columns2Icon className="size-3.5" aria-hidden />
        </span>
        <span className="rounded-sm p-1">
          <Rows2Icon className="size-3.5" aria-hidden />
        </span>
      </div>
    </div>
  );
}
