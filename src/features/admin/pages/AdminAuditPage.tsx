import { useState } from "react";
import { PageHeader } from "@/shared/components/layouts/PageHeader";
import { SearchInput } from "@/shared/components/ui/SearchInput";
import { Pager, usePaged } from "@/shared/components/ui/Pager";
import { useI18n } from "@/i18n";
import { useData } from "@/state/demo/hooks";
import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { useAdminNotificationsQuery } from "@/backend/query/use-api-queries";
import { ApiError } from "@/backend/errors/api-error";

export function AdminAuditPage() {
  const { t, L, dateTime, lang } = useI18n();
  const data = useData();
  const isApi = resolveDomainSource("admin") === "api";
  const notifQ = useAdminNotificationsQuery(isApi);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  if (isApi) {
    const errMsg = notifQ.error instanceof ApiError ? notifQ.error.toUserMessage(lang) : notifQ.isError ? t("Failed to load platform notifications.", "تعذر تحميل إشعارات المنصة.") : null;
    const items = notifQ.data?.items ?? [];
    return (
      <>
        <PageHeader title={t("Platform activity & notifications", "نشاط المنصة والإشعارات")} description={t("Live notification attempts from CafeHub backend.", "محاولات الإشعارات المباشرة من خادم CafeHub.")} />
        <ApiStatusBanner isLoading={notifQ.isLoading} errorMessage={errMsg} onRetry={() => void notifQ.refetch()} />
        <ol className="surface-card divide-y">
          {items.map((n) => (
            <li key={n.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 text-sm">
              <span className="font-semibold">{n.kind}</span>
              <span className="text-xs text-muted-foreground">{String(n.state)}</span>
            </li>
          ))}
        </ol>
      </>
    );
  }
  const list = data.audit.filter((a) => a.scope === "platform" && (!q || `${a.actor} ${a.action.en} ${a.action.ar} ${a.target}`.toLowerCase().includes(q.toLowerCase())));
  const { rows, pages, page: p } = usePaged(list, page, 15);
  return (
    <>
      <PageHeader title={t("Platform activity & audit", "نشاط المنصة والتدقيق")} description={t("Sensitive platform actions are recorded with actor and time.", "تُسجل الإجراءات الحساسة بالمنفذ والوقت.")} actions={<SearchInput value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder={t("Search activity…", "ابحث في النشاط…")} />} />
      <ol className="surface-card divide-y">
        {rows.map((a) => (
          <li key={a.id} className="row-in flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-4 text-sm">
            <span className="w-44 shrink-0 text-xs text-muted-foreground">{dateTime(a.at)}</span>
            <span className="font-semibold">{L(a.action)}</span>
            <span className="text-muted-foreground">{a.target}</span>
            <span className="ms-auto rounded-md bg-muted px-2 py-0.5 text-xs">{a.actor}</span>
          </li>
        ))}
        {rows.length === 0 && <li className="p-8 text-center text-sm text-muted-foreground">{t("No activity matches.", "لا يوجد نشاط مطابق.")}</li>}
      </ol>
      <Pager page={p} pages={pages} total={list.length} onPage={setPage} />
    </>
  );
}
