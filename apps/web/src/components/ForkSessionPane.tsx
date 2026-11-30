import { ChevronDownIcon } from "lucide-react";

import { cn } from "../lib/utils";

const PLACEHOLDER_SESSION = {
  name: "Session",
  account: "Account",
  tasks: "0 tasks",
};

const PLACEHOLDER_CONTROLS = [
  { key: "model", label: "MODEL", value: "model" },
  { key: "effort", label: "EFFORT", value: "medium" },
  { key: "mode", label: "MODE", value: "default" },
];

/**
 * Visual-only session header and control strip. Values are placeholders until
 * the dropdowns are wired to the composer's real model, effort and mode state.
 */
const STATUS = {
  idle: { label: "idle", dot: "bg-success" },
  working: { label: "working", dot: "bg-fork-accent" },
  starting: { label: "starting", dot: "bg-warning" },
  error: { label: "error", dot: "bg-destructive" },
  offline: { label: "offline", dot: "bg-muted-foreground" },
};

export function ForkSessionPane(props: {
  title?: string | undefined;
  status?: keyof typeof STATUS | undefined;
}) {
  const status = STATUS[props.status ?? "idle"];
  return (
    <div className="shrink-0 border-b border-foreground/15 bg-card font-mono text-2xs text-muted-foreground">
      <div className="flex h-7 items-center gap-2 px-3" data-fork-session-header>
        <span className={cn("size-1.5 shrink-0 rounded-full", status.dot)} aria-hidden />
        <span className="truncate font-semibold text-foreground">
          {props.title ?? PLACEHOLDER_SESSION.name}
        </span>
        <span className="rounded-sm border border-foreground/20 bg-muted/45 px-1.5 py-px">
          {PLACEHOLDER_SESSION.account}
        </span>
        <span>{status.label}</span>
        <span className="ml-auto shrink-0">{PLACEHOLDER_SESSION.tasks}</span>
      </div>
      <div
        className="flex h-6 items-center gap-4 border-t border-foreground/10 bg-background px-3"
        data-fork-control-strip
      >
        {PLACEHOLDER_CONTROLS.map((control) => (
          <span key={control.key} className="flex items-center gap-1.5">
            <span className="opacity-60">{control.label}</span>
            <span className="flex items-center gap-0.5 text-fork-accent-2">
              {control.value}
              <ChevronDownIcon className="size-3 opacity-60" aria-hidden />
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
