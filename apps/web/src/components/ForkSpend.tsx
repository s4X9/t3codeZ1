import { enumerateDays, formatUsd, makeWindow } from "@t3tools/shared/usageFormat";
import { useGT } from "gt-react";
import { useState } from "react";

import { useUsage } from "../state/usage";

/** Cost counts as an estimate unless every priced record came from the provider itself. */
function SpendRow({ label, usage }: { label: string; usage: ReturnType<typeof useUsage> }) {
  const { merged, isPending } = usage;
  const quality = merged.costQuality;
  const estimated = quality.modelPricedShare + quality.unpricedShare > 0.001;
  return (
    <div className="flex items-baseline justify-between gap-2">
      <span>{label}</span>
      <span className="text-foreground tabular-nums">
        {isPending ? "…" : `${estimated ? "~" : ""}${formatUsd(merged.costUsd)}`}
      </span>
    </div>
  );
}

/** Live spend from the same local-log scan the /usage page uses. */
export function ForkSpend() {
  const gt = useGT();
  const [windows] = useState(() => ({
    month: makeWindow(30),
    today: makeWindow(1, undefined, "hour"),
  }));
  const month = useUsage(windows.month);
  const today = useUsage(windows.today);
  const anyEstimated = [month, today].some(
    ({ merged }) => merged.costQuality.modelPricedShare + merged.costQuality.unpricedShare > 0.001,
  );
  const costByDay = new Map(month.merged.daily.map((day) => [day.day, day.costUsd]));
  const slots = enumerateDays(windows.month.sinceDay, windows.month.untilDay).map((day) => ({
    day,
    costUsd: costByDay.get(day) ?? 0,
  }));
  const peak = slots.reduce((max, slot) => Math.max(max, slot.costUsd), 0);
  return (
    <div className="flex flex-col gap-1.5">
      <SpendRow label={gt("Last 30 days")} usage={month} />
      <SpendRow label={gt("Today")} usage={today} />
      {peak > 0 ? (
        <div className="flex h-10 items-end gap-px pt-1" aria-hidden>
          {slots.map((slot) => (
            <div
              key={slot.day}
              className="min-h-px flex-1 rounded-t-xs bg-fork-accent"
              style={{ height: `${Math.max(2, (slot.costUsd / peak) * 100)}%` }}
            />
          ))}
        </div>
      ) : null}
      {anyEstimated ? (
        <div className="opacity-60">{gt("~ estimated from model pricing")}</div>
      ) : null}
    </div>
  );
}
