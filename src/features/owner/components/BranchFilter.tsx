import { Store } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { useI18n } from "@/i18n";
import { demo } from "@/state/demo/store";
import { useSession } from "@/state/demo/hooks";
import { useOwnerScope } from "../hooks/scope";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { getActiveTenantSlug } from "@/backend/tenant/tenant-context";
import { useTenantBranchesQuery, useTenantMeQuery } from "@/backend/query/use-api-queries";
import { hasTenantPermission, useSelectedBranchFilter } from "@/backend/tenant/branch-context";

export function BranchFilter({ className }: { className?: string }) {
  const { t, L } = useI18n();
  const isApi = resolveDomainSource("owner") === "api";
  const slug = getActiveTenantSlug();
  const session = useSession();
  const { branches } = useOwnerScope();
  const meQ = useTenantMeQuery(slug, isApi);
  const canReadBranches = hasTenantPermission(meQ.data, "branches.read");
  const apiBranchesQ = useTenantBranchesQuery(slug, isApi && canReadBranches);
  const [apiBranchFilter, setApiBranchFilter] = useSelectedBranchFilter(slug);

  if (isApi && meQ.data && !canReadBranches) {
    return null;
  }

  const apiBranches = apiBranchesQ.data?.items ?? [];
  const value = isApi ? apiBranchFilter : session.ownerBranchFilter;
  const onValueChange = (v: string) => {
    if (isApi) {
      setApiBranchFilter(v);
    } else {
      demo.patchSession({ ownerBranchFilter: v });
    }
  };

  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger className={className ?? "h-10 w-auto min-w-36 gap-2 sm:min-w-44"} aria-label={t("Branch filter", "تصفية الفرع")}>
        <Store className="size-4 text-secondary" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">{t("All branches", "كل الفروع")}</SelectItem>
        {isApi
          ? apiBranches.map((b) => (
              <SelectItem key={b.id} value={b.id}>
                {b.name}
              </SelectItem>
            ))
          : branches.map((b) => (
              <SelectItem key={b.id} value={b.id}>
                {L(b.name)}
              </SelectItem>
            ))}
      </SelectContent>
    </Select>
  );
}
