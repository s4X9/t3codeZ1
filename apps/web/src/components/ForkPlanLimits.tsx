import { useAtomValue } from "@effect/atom-react";
import {
  collectLimitAccounts,
  collectLimitPools,
  displayLimitWindows,
} from "@t3tools/shared/usageLimits";
import { formatDuration } from "@t3tools/shared/usageLimitsCopy";
import { useMessages } from "gt-react";

import { environmentPresentations } from "../state/presentation";
import { providerClients } from "./settings/providerDriverMeta";

function barTone(usedPercent: number) {
  if (usedPercent >= 90) return "bg-destructive";
  if (usedPercent >= 70) return "bg-warning";
  return "bg-fork-accent";
}

/** Flat one-line-per-window view of the live plan limits the /usage page shows. */
export function ForkPlanLimits({ now }: { now: number }) {
  const m = useMessages();
  const presentations = useAtomValue(environmentPresentations.presentationsWithProvidersAtom);
  const pools = collectLimitPools(collectLimitAccounts(presentations), now);

  if (pools.length === 0) return <div className="opacity-60">--</div>;

  return (
    <div className="flex flex-col gap-2">
      {pools.map((pool) => (
        <div key={pool.driver} className="flex flex-col gap-1.5">
          <div className="text-foreground">
            {providerClients.get(pool.driver)?.label ?? String(pool.driver)}
          </div>
          {displayLimitWindows(pool).map((window) => {
            const nextReset = window.resets.reduce<number | null>(
              (soonest, reset) => (soonest === null || reset.at < soonest ? reset.at : soonest),
              null,
            );
            const used = Math.round(window.usedPercent);
            return (
              <div key={window.id}>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="truncate">{window.label}</span>
                  <span className="shrink-0 text-foreground tabular-nums">{used}%</span>
                </div>
                <div className="mt-1 h-1 rounded-full bg-muted">
                  <div
                    className={`h-full rounded-full ${barTone(used)}`}
                    style={{ width: `${Math.min(100, used)}%` }}
                  />
                </div>
                {nextReset === null ? null : (
                  <div className="opacity-60">{formatDuration(nextReset - now, m)}</div>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
