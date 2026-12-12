import { useMemo, useState } from "react";
import { usePersistentState } from "@/shared/hooks/use-persistent-state";

export { usePersistentState };
import { useData, useSession } from "@/state/demo/hooks";
import { rangeFor, type Range } from "@/state/demo/selectors";
import { startOfDay } from "@/state/demo/util";

export type RangeKey = "today" | "7d" | "30d" | "custom";
export interface CustomRange { from: number; to: number }

/** Owner portal scope: current café + branch filter from the header selector. */
export function useOwnerScope() {
  const data = useData();
  const session = useSession();
  const cafe = data.cafes.find((c) => c.id === session.cafeId) ?? data.cafes[0];
  const branches = data.branches.filter((b) => b.cafeId === cafe.id);
  const branchId = session.ownerBranchFilter !== "all" && branches.some((b) => b.id === session.ownerBranchFilter) ? session.ownerBranchFilter : undefined;
  return { data, cafe, branches, branchId, tenant: data.tenants.find((t) => t.cafeId === cafe.id) };
}

/** Date-range filter. Pass `persistKey` to remember the choice between visits. */
export function useRange(initial: RangeKey = "7d", persistKey?: string) {
  const [state, setState] = usePersistentState<{ key: RangeKey; custom?: CustomRange }>(persistKey, { key: initial });
  const [tick, setTick] = useState(0);
  const key = state.key === "custom" && !state.custom ? initial : state.key;
  const range: Range = useMemo(() => {
    if (key === "custom" && state.custom) {
      const to = Math.min(Date.now(), startOfDay(state.custom.to) + 86_400_000 - 1);
      return { from: startOfDay(state.custom.from), to };
    }
    return rangeFor(key === "custom" ? "7d" : key);
    // `tick` lets "Refresh" move the window end to now
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, state.custom, tick]);
  return {
    key,
    range,
    custom: state.custom,
    setKey: (k: RangeKey) => setState((s) => ({ ...s, key: k })),
    setCustom: (c: CustomRange) => setState({ key: "custom", custom: c }),
    refresh: () => setTick((x) => x + 1),
  };
}
