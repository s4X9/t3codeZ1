import { connectionStatusText } from "@t3tools/client-runtime/connection";
import { scopeProjectRef } from "@t3tools/client-runtime/environment";
import { useRouterState } from "@tanstack/react-router";
import { useMessages } from "gt-react";
import { ChevronRightIcon, CommandIcon } from "lucide-react";

import { cn } from "../lib/utils";
import { useEnvironments, usePrimaryEnvironmentId } from "../state/environments";
import { useProject, useThreadShell } from "../state/entities";
import { resolveThreadRouteRef } from "../threadRoutes";
import { connectionDot } from "./ForkProjectRow";
import wolfLogo from "./logos/wolf-logo.png";

/**
 * Visual-only chrome for the forked workspace shell. It deliberately owns no
 * session, provider, or connection state while the new layout is reviewed.
 */
const WORDMARK = ["S", "4", "X"] as const;

const ACCOUNT_FALLBACK = "s4X9";

const BREADCRUMB_FALLBACK = { project: "t3codeZ1", thread: "session" };

export function ForkTopBar() {
  const routeParams = useRouterState({ select: (state) => state.matches.at(-1)?.params });
  const threadShell = useThreadShell(resolveThreadRouteRef(routeParams ?? {}));
  const project = useProject(
    threadShell ? scopeProjectRef(threadShell.environmentId, threadShell.projectId) : null,
  );
  const m = useMessages();
  const { environments } = useEnvironments();
  const primaryEnvironmentId = usePrimaryEnvironmentId();
  const primaryEnvironment = environments.find(
    (environment) => environment.environmentId === primaryEnvironmentId,
  );
  const connection = primaryEnvironment?.connection;
  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-40 flex h-(--fork-topbar-height) items-center border-b border-foreground/15 bg-card px-3 font-mono text-2xs text-muted-foreground backdrop-blur"
      data-fork-topbar
    >
      <span
        className="absolute inset-x-0 bottom-0 h-0.5 bg-linear-to-r from-fork-accent via-fork-accent/40 to-transparent"
        aria-hidden
      />
      <div className="flex min-w-0 items-center gap-2 pl-8 sm:pl-10">
        <img
          src={wolfLogo}
          alt=""
          aria-hidden
          className="h-6 w-auto shrink-0 brightness-125 [image-rendering:pixelated]"
        />
        <span
          className="flex shrink-0 -skew-x-12 items-baseline text-xs font-black tracking-widest text-foreground"
          aria-hidden
        >
          {WORDMARK[0]}
          <span className="text-fork-accent">{WORDMARK[1]}</span>
          {WORDMARK[2]}
        </span>
        <ChevronRightIcon className="size-3 shrink-0 opacity-50" aria-hidden />
        <span className="truncate">{project?.title ?? BREADCRUMB_FALLBACK.project}</span>
        <ChevronRightIcon className="size-3 shrink-0 opacity-50" aria-hidden />
        <span className="truncate text-foreground">
          {threadShell?.title ?? BREADCRUMB_FALLBACK.thread}
        </span>
      </div>

      <div className="ml-6 hidden items-center gap-2 rounded-sm border border-border/70 bg-muted/35 px-2 py-1 text-2xs text-muted-foreground sm:flex">
        <CommandIcon className="size-3" aria-hidden />
        <span>commands</span>
        <kbd className="rounded border border-border bg-background px-1 py-px text-3xs text-foreground">
          Ctrl K
        </kbd>
      </div>

      <div className="ml-auto mr-28 flex items-center gap-2">
        <span className="flex items-center gap-1.5">
          <span
            className={cn("size-1.5 rounded-full", connectionDot(connection?.phase))}
            aria-hidden
          />
          <span className="hidden max-w-40 truncate lowercase sm:inline">
            {connection ? connectionStatusText(connection, m) : null}
          </span>
        </span>
        <span
          className={cn(
            "rounded-sm border border-foreground/20 bg-muted/45 px-1.5 py-0.5 text-3xs font-semibold text-foreground",
            "max-w-40 truncate",
            "sm:px-2 sm:text-2xs",
          )}
        >
          {primaryEnvironment?.label ?? ACCOUNT_FALLBACK}
        </span>
      </div>
    </div>
  );
}
