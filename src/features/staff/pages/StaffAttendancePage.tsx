import { useMemo, useState } from "react";
import { Camera, LogIn, LogOut, ScanLine } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, Section } from "@/shared/components/layouts/PageHeader";
import { Field } from "@/shared/components/ui/Field";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { useStaffScope } from "../hooks/scope";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { useI18n } from "@/i18n";
import { demo } from "@/state/demo/store";
import { DEMO } from "@/state/demo/config";
import { attendanceToken } from "@/state/demo/selectors";
import { ymd } from "@/state/demo/util";
import { cn } from "@/shared/utils/cn";
import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { getActiveTenantSlug } from "@/backend/tenant/tenant-context";
import { hasTenantPermission, resolveRequiredBranchId, useSelectedBranchFilter } from "@/backend/tenant/branch-context";
import { useTenantAttendanceQuery, useTenantBranchesQuery, useTenantMeQuery } from "@/backend/query/use-api-queries";
import { useAttendanceScanMutation } from "@/backend/query/use-api-mutations";
import { ApiError } from "@/backend/errors/api-error";

export function StaffAttendancePage({ b, t: token }: { b?: string; t?: string }) {
  const isApi = resolveDomainSource("staff") === "api";
  if (isApi) return <ApiStaffAttendance initialBranchId={b} initialToken={token} />;
  return <DemoStaffAttendance b={b} t={token} />;
}

function ApiStaffAttendance({ initialBranchId, initialToken }: { initialBranchId?: string; initialToken?: string }) {
  const { t, date, lang } = useI18n();
  const slug = getActiveTenantSlug();
  const [branchFilter] = useSelectedBranchFilter(slug);
  const meQ = useTenantMeQuery(slug, true);
  const meBranchId = meQ.data?.branchId ?? null;
  const canReadBranches = hasTenantPermission(meQ.data, "branches.read");
  const canViewAttendance = hasTenantPermission(meQ.data, "attendance.view");
  const branchesQ = useTenantBranchesQuery(slug, !initialBranchId && !meBranchId && canReadBranches);
  const branches = useMemo(() => branchesQ.data?.items ?? [], [branchesQ.data?.items]);
  const apiBranchId = useMemo(
    () => initialBranchId || meBranchId || resolveRequiredBranchId(branchFilter, branches),
    [initialBranchId, meBranchId, branchFilter, branches],
  );
  const attQ = useTenantAttendanceQuery(slug, apiBranchId, Boolean(apiBranchId) && canViewAttendance);
  const scanMut = useAttendanceScanMutation(slug ?? "");
  const [code, setCode] = useState(initialToken ?? "");

  if (meQ.data && !canViewAttendance) {
    return (
      <>
        <PageHeader title={t("Attendance", "الحضور")} description={t("Live attendance history from CafeHub backend.", "سجل الحضور المباشر من خادم CafeHub.")} />
        <div className="surface-card p-8 text-center text-sm text-muted-foreground">
          {t("Your role does not include permission to view attendance history.", "دورك الحالي لا يتضمن صلاحية عرض سجل الحضور.")}
        </div>
      </>
    );
  }

  const errMsg = !slug
    ? t("Active café slug is missing. Please sign in again.", "معرف المقهى غير متوفر. يرجى تسجيل الدخول مجددًا.")
    : branchesQ.error instanceof ApiError
      ? branchesQ.error.toUserMessage(lang)
      : attQ.error instanceof ApiError
        ? attQ.error.toUserMessage(lang)
        : attQ.isError
          ? t("Failed to load attendance.", "تعذر تحميل الحضور.")
          : null;
  const items = attQ.data?.items ?? [];
  return (
    <>
      <PageHeader title={t("Attendance", "الحضور")} description={t("Live attendance history from CafeHub backend.", "سجل الحضور المباشر من خادم CafeHub.")} />
      <ApiStatusBanner
        isLoading={(!initialBranchId && !meBranchId && branchesQ.isLoading) || (Boolean(apiBranchId) && attQ.isLoading)}
        errorMessage={errMsg}
        onRetry={() => void (apiBranchId ? attQ.refetch() : branchesQ.refetch())}
      />
      {slug && (
        <Section title={t("Scan / Check in", "مسح كود الحضور")}>
          <form
            className="flex flex-wrap gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!code.trim()) { toast.error(t("Enter attendance token.", "أدخل كود الحضور.")); return; }
              scanMut.mutate(
                { token: code.trim() },
                {
                  onSuccess: (res) => { toast.success(`${t("Recorded", "تم التسجيل")}: ${res.status}`); setCode(""); },
                  onError: (er) => toast.error(er instanceof ApiError ? er.toUserMessage(lang) : t("Scan failed.", "فشل مسح الكود.")),
                },
              );
            }}
          >
            <Input dir="ltr" value={code} onChange={(e) => setCode(e.target.value)} placeholder={t("Attendance QR token", "كود QR الحضور")} className="max-w-xs" />
            <Button type="submit" disabled={scanMut.isPending}><ScanLine className="size-4" />{scanMut.isPending ? t("Submitting…", "جارٍ الإرسال…") : t("Submit scan", "تسجيل الحضور")}</Button>
          </form>
        </Section>
      )}
      <div className="surface-card mt-4 divide-y">
        {items.map((a) => (
          <div key={a.id} className="flex items-center justify-between px-4 py-3 text-sm">
            <span className="font-semibold">{a.staffName}</span>
            <span className="text-xs text-muted-foreground">{a.branchName} · {date(a.checkInAt)}</span>
          </div>
        ))}
      </div>
    </>
  );
}

function DemoStaffAttendance({ b, t: token }: { b?: string; t?: string }) {
  const { t, L, time, date } = useI18n();
  const search = { b, t: token };
  const { data, staff, branch } = useStaffScope();
  const [code, setCode] = useState(search.t ?? "");
  const [err, setErr] = useState("");
  const [scanning, setScanning] = useState(false);
  if (!staff) return <p className="text-sm text-muted-foreground">{t("Select a staff member in the demo switcher.", "اختر موظفًا من مبدل العرض.")}</p>;
  const today = ymd(Date.now());
  const open = data.attendance.find((a) => a.staffId === staff.id && a.date === today && !a.checkOut);
  const history = data.attendance.filter((a) => a.staffId === staff.id).sort((a, b) => b.checkIn.localeCompare(a.checkIn)).slice(0, 10);
  const targetBranch = search.b ?? branch.id;

  const act = (tok: string) => {
    const clean = tok.trim().toUpperCase();
    const r = open ? demo.checkOut(staff.id, clean, open.branchId) : demo.checkIn(staff.id, targetBranch, clean);
    if (!r.ok) { setErr(L(r.error)); toast.error(L(r.error)); return; }
    setErr(""); setCode("");
    toast.success(open ? t("Checked out — see you next shift", "تم تسجيل الانصراف") : t("Checked in — have a great shift!", "تم تسجيل الحضور — وردية موفقة!"));
  };
  const simulateScan = () => {
    setScanning(true);
    setTimeout(() => { setScanning(false); act(attendanceToken(open?.branchId ?? targetBranch)); }, 1400);
  };

  return (
    <>
      <PageHeader title={t("Attendance", "الحضور")} description={`${staff.name} · ${L(branch.name)}`} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Section>
          <div className="text-center">
            <StatusBadge status={open ? "checked_in" : "absent"} />
            <p className="mt-3 text-2xl font-bold">{open ? t(`On shift since ${time(open.checkIn)}`, `في الوردية منذ ${time(open.checkIn)}`) : t("You're not checked in", "لم تسجل حضورك بعد")}</p>
            <p className="mt-1 text-sm text-muted-foreground">{t("Scan the attendance QR at your branch entrance.", "امسح QR الحضور عند مدخل الفرع.")} {L(DEMO.attendanceQrValidity)}.</p>
            <div className={cn("relative mx-auto mt-6 grid aspect-square w-56 place-items-center overflow-hidden rounded-3xl border-2 border-dashed", scanning ? "border-secondary bg-espresso-gradient" : "bg-tint")}>
              {scanning ? <><Camera className="size-10 text-on-dark/70" /><span className="float-slow absolute inset-x-6 top-1/2 h-0.5 bg-sand shadow-glow" /></> : <ScanLine className="size-14 text-secondary" />}
            </div>
            <Button size="lg" className="mt-6 w-full sm:w-auto" disabled={scanning} onClick={simulateScan}>{open ? <LogOut /> : <LogIn />}{scanning ? t("Scanning…", "جارٍ المسح…") : open ? t("Scan to check out", "امسح للانصراف") : t("Scan to check in", "امسح للحضور")}</Button>
            <p className="mt-2 text-[11px] text-muted-foreground">{t("Camera scan is simulated in this demo.", "المسح بالكاميرا تجريبي في هذا العرض.")}</p>
          </div>
          <div className="mt-6 border-t pt-5">
            <Field label={t("Or enter the code shown under the QR", "أو أدخل الكود الظاهر تحت QR")} error={err}>
              <div className="flex gap-2"><Input dir="ltr" className="font-mono uppercase" value={code} onChange={(e) => { setCode(e.target.value); setErr(""); }} placeholder="ATT-XXXXXX" /><Button variant="outline" disabled={!code.trim()} onClick={() => act(code)}>{open ? t("Check out", "انصراف") : t("Check in", "حضور")}</Button></div>
            </Field>
          </div>
        </Section>
        <Section title={t("My recent shifts", "آخر وردياتي")}>
          <ul className="divide-y text-sm">
            {history.map((a) => <li key={a.id} className="flex items-center gap-3 py-2.5"><span className="flex-1">{date(a.checkIn)}</span><span className="num">{time(a.checkIn)} → {a.checkOut ? time(a.checkOut) : "…"}</span>{!a.checkOut && <StatusBadge status="checked_in" />}</li>)}
            {!history.length && <p className="text-muted-foreground">{t("No shifts yet.", "لا توجد ورديات بعد.")}</p>}
          </ul>
        </Section>
      </div>
    </>
  );
}
