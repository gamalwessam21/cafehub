import { Store } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { useI18n } from "@/i18n";
import { demo } from "@/state/demo/store";
import { useSession } from "@/state/demo/hooks";
import { useOwnerScope } from "../hooks/scope";

export function BranchFilter({ className }: { className?: string }) {
  const { t, L } = useI18n();
  const session = useSession();
  const { branches } = useOwnerScope();
  return (
    <Select value={session.ownerBranchFilter} onValueChange={(v) => demo.patchSession({ ownerBranchFilter: v })}>
      <SelectTrigger className={className ?? "h-10 w-auto min-w-36 gap-2 sm:min-w-44"} aria-label={t("Branch filter", "تصفية الفرع")}>
        <Store className="size-4 text-secondary" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">{t("All branches", "كل الفروع")}</SelectItem>
        {branches.map((b) => <SelectItem key={b.id} value={b.id}>{L(b.name)}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}
