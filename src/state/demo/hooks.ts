import { useMemo } from "react";
import { useDemo } from "./store";

export const useData = () => useDemo((s) => s.data);
export const useSession = () => useDemo((s) => s.session);

export function useCurrentCafe() {
  const data = useData();
  const session = useSession();
  return useMemo(() => {
    const cafe = data.cafes.find((c) => c.id === session.cafeId) ?? data.cafes[0];
    const tenant = data.tenants.find((t) => t.cafeId === cafe.id);
    const branches = data.branches.filter((b) => b.cafeId === cafe.id);
    return { cafe, tenant, branches };
  }, [data.cafes, data.tenants, data.branches, session.cafeId]);
}

export function useCurrentStaff() {
  const data = useData();
  const session = useSession();
  return data.staff.find((s) => s.id === session.staffId) ?? null;
}
