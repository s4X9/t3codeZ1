import { PanelRightCloseIcon, PanelRightOpenIcon } from "lucide-react";
import * as Schema from "effect/Schema";
import { useGT } from "gt-react";
import { useState, type ReactNode } from "react";

import { useLocalStorage } from "../hooks/useLocalStorage";
import { cn } from "../lib/utils";
import { ForkPlanLimits } from "./ForkPlanLimits";
import { ForkSpend } from "./ForkSpend";

const TABS = ["info", "git", "github", "ports", "usage"] as const;
type ForkSidebarTab = (typeof TABS)[number];

type Row = { label: string; value: string; percent?: number; note?: string };
type Section = { title: string; rows: Row[]; livePlans?: boolean; liveSpend?: boolean };

// Placeholder values; each tab gets wired to live data one at a time.
const PLACEHOLDER_SECTIONS: Record<ForkSidebarTab, Section[]> = {
  info: [{ title: "SESSION", rows: [] }],
  git: [{ title: "CHANGES", rows: [] }],
  github: [{ title: "PRS", rows: [] }],
  ports: [{ title: "PORTS", rows: [] }],
  usage: [
    {
      title: "SPEND",
      liveSpend: true,
      rows: [],
    },
    {
      title: "PLANS",
      livePlans: true,
      rows: [
        { label: "week", value: "0%", percent: 0, note: "--" },
        { label: "weekly", value: "0%", percent: 0, note: "--" },
      ],
    },
    {
      title: "PROJECT",
      rows: [
        { label: "session", value: "$0.00", note: "tokens" },
        { label: "total", value: "$0.00", note: "turns" },
      ],
    },
  ],
};

/**
 * Visual-only flat dashboard sidebar. Independent of T3's own right panel so
 * it needs no store or surface changes while the layout is reviewed.
 */
export function ForkRightSidebar(props: { gitContent?: ReactNode }) {
  const [collapsed, setCollapsed] = useLocalStorage(
    "fork-right-sidebar-collapsed",
    false,
    Schema.Boolean,
  );
  const [tab, setTab] = useState<ForkSidebarTab>("usage");
  const gt = useGT();
  const [limitsNow] = useState(() => Date.now());

  if (collapsed) {
    return (
      <div className="mt-(--fork-topbar-height) shrink-0 border-l border-foreground/15 bg-card p-1">
        <button
          type="button"
          className="rounded-sm p-1 text-muted-foreground hover:text-foreground"
          onClick={() => setCollapsed(false)}
        >
          <PanelRightOpenIcon className="size-3.5" aria-hidden />
        </button>
      </div>
    );
  }

  return (
    <aside
      className="mt-(--fork-topbar-height) flex w-(--fork-sidebar-width) shrink-0 flex-col overflow-x-hidden overflow-y-auto border-l border-foreground/15 bg-card font-mono text-xs text-muted-foreground"
      data-fork-right-sidebar
    >
      <div className="flex h-7 shrink-0 items-center gap-3 border-b border-foreground/15 px-3">
        {TABS.map((id) => (
          <button
            key={id}
            type="button"
            className={cn(
              "border-b border-transparent py-1 hover:text-foreground",
              id === tab && "border-fork-accent text-foreground",
            )}
            onClick={() => setTab(id)}
          >
            {id}
          </button>
        ))}
        <button
          type="button"
          className="ml-auto rounded-sm p-0.5 hover:text-foreground"
          onClick={() => setCollapsed(true)}
        >
          <PanelRightCloseIcon className="size-3.5" aria-hidden />
        </button>
      </div>

      {tab === "git" && props.gitContent ? (
        <section className="border-b border-foreground/10 px-3 py-2">{props.gitContent}</section>
      ) : null}
      {(tab === "git" && props.gitContent ? [] : PLACEHOLDER_SECTIONS[tab]).map((section) => (
        <section key={section.title} className="border-b border-foreground/10 px-3 py-2">
          <h3 className="mb-1.5 flex items-center gap-1.5 font-semibold tracking-wider text-foreground/70">
            <span className="h-3 w-0.5 bg-fork-accent" aria-hidden />
            {section.title}
          </h3>
          {section.liveSpend ? <ForkSpend /> : null}
          {section.livePlans ? <ForkPlanLimits now={limitsNow} /> : null}
          <div className="flex flex-col gap-1.5">
            {(section.livePlans || section.liveSpend ? [] : section.rows).map((row) => (
              <div key={row.label}>
                <div className="flex items-baseline justify-between gap-2">
                  <span>{row.label}</span>
                  <span className="text-foreground">{row.value}</span>
                </div>
                {row.percent === undefined ? null : (
                  <div className="mt-1 h-1 rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${row.percent}%` }}
                    />
                  </div>
                )}
                {row.note ? <div className="opacity-60">{row.note}</div> : null}
              </div>
            ))}
          </div>
        </section>
      ))}
      <div className="mt-auto border-t border-foreground/10 px-3 py-1.5 opacity-60">
        {gt("updated {time}", {
          time: new Date(limitsNow).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        })}
      </div>
    </aside>
  );
}
