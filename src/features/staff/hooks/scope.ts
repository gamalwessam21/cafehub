import { useCurrentStaff, useData, useSession } from "@/state/demo/hooks";

/** Staff workspace scope: signed-in demo staff member + selected branch. */
export function useStaffScope() {
  const data = useData();
  const session = useSession();
  const staff = useCurrentStaff();
  const branch = data.branches.find((b) => b.id === session.branchId) ?? data.branches.find((b) => staff?.branchIds.includes(b.id)) ?? data.branches[0];
  const cafe = data.cafes.find((c) => c.id === branch.cafeId)!;
  return { data, session, staff, branch, cafe };
}
