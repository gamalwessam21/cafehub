import { useEffect } from "react";
import { Outlet } from "@tanstack/react-router";
import { QrCode, Store } from "lucide-react";
import { GuestFrame, GuestMessage } from "@/features/guest/components/GuestFrame";
import { useI18n } from "@/i18n";
import { useData } from "@/state/demo/hooks";
import { resolveDomainSource } from "@/backend/config/data-source.config";

export function GuestLayout({ tableId, qrToken }: { tableId: string; qrToken?: string }) {
  const { t, lang, setLang } = useI18n();
  const isApi = resolveDomainSource("guest") === "api";
  const data = useData();
  if (isApi) {
    return <Outlet />;
  }
  const table = data.tables.find((x) => x.id === tableId);
  const branch = table && data.branches.find((b) => b.id === table.branchId);
  const cafe = branch && data.cafes.find((c) => c.id === branch.cafeId);
  const tenant = cafe && data.tenants.find((x) => x.cafeId === cafe.id);
  const cafeLang = cafe?.settings?.guestMenuLanguage;
  // A guest who never picked a language sees the café's default guest-menu language.
  useEffect(() => {
    if (cafeLang && cafeLang !== lang && !document.cookie.split("; ").some((c) => c.startsWith("cafehub_lang="))) setLang(cafeLang);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cafeLang]);

  if (!table || !branch || !cafe) {
    return (
      <div className="min-h-screen bg-cream-gradient">
        <GuestMessage
          icon={<QrCode className="size-7" />}
          title={t("We couldn't find this table", "تعذر العثور على هذه الطاولة")}
          body={t("This QR code isn't linked to an active table. Please ask a staff member for help.", "كود QR هذا غير مرتبط بطاولة نشطة. من فضلك اطلب مساعدة أحد الموظفين.")}
        />
      </div>
    );
  }
  if (qrToken && qrToken !== table.qrToken) {
    return (
      <GuestFrame cafe={cafe}>
        <GuestMessage
          icon={<QrCode className="size-7" />}
          title={t("This QR code has been replaced", "تم استبدال كود QR هذا")}
          body={t("The café issued a new code for this table. Please scan the QR currently on your table or ask a staff member.", "أصدر المقهى كودًا جديدًا لهذه الطاولة. امسح الكود الموجود حاليًا على الطاولة أو اطلب أحد الموظفين.")}
        />
      </GuestFrame>
    );
  }
  if (!table.active || branch.status !== "active" || tenant?.status === "suspended") {
    return (
      <GuestFrame cafe={cafe} table={table}>
        <GuestMessage
          icon={<Store className="size-7" />}
          title={t("Ordering is closed at this table", "الطلب مغلق على هذه الطاولة")}
          body={t("This table isn't taking QR orders right now. A staff member will be happy to help you.", "هذه الطاولة لا تستقبل طلبات QR الآن. سيسعد أحد الموظفين بمساعدتك.")}
        />
      </GuestFrame>
    );
  }
  return <Outlet />;
}
