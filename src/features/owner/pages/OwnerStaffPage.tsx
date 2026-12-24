import { useMemo, useState } from "react";
import { Pencil, Plus, QrCode as QrIcon, UserRound, Users } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, Section } from "@/shared/components/layouts/PageHeader";
import { Field } from "@/shared/components/ui/Field";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { SearchInput } from "@/shared/components/ui/SearchInput";
import { QrCode } from "@/shared/components/ui/QrCard";
import { useOwnerScope } from "../hooks/scope";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Input } from "@/shared/components/ui/input";
import { Switch } from "@/shared/components/ui/switch";
import { Checkbox } from "@/shared/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/shared/components/ui/sheet";
import { useI18n } from "@/i18n";
import { demo } from "@/state/demo/store";
import { DEMO } from "@/state/demo/config";
import { attendanceToken } from "@/state/demo/selectors";
import type { StaffMember, StaffRole } from "@/state/demo/types";
import { DAY, iso, uid, ymd } from "@/state/demo/util";
import { cn } from "@/shared/utils/cn";
import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { getActiveTenantSlug } from "@/backend/tenant/tenant-context";
import { hasTenantPermission } from "@/backend/tenant/branch-context";
import { useTenantBranchesQuery, useTenantMeQuery, useTenantStaffQuery } from "@/backend/query/use-api-queries";
import { useCreateStaffMutation, useDeactivateStaffMutation, useReactivateStaffMutation } from "@/backend/query/use-api-mutations";
import { ApiError } from "@/backend/errors/api-error";

export function OwnerStaffPage() {
  const { t, L, lang } = useI18n();
  const { data, cafe, branches, branchId } = useOwnerScope();
  const isApi = resolveDomainSource("owner") === "api";
  const slug = getActiveTenantSlug();
  const staffQuery = useTenantStaffQuery(slug, isApi);
  const meQ = useTenantMeQuery(slug, isApi);
  const canReadBranches = hasTenantPermission(meQ.data, "branches.read");
  const branchesQuery = useTenantBranchesQuery(slug, isApi && !meQ.data?.branchId && canReadBranches);
  const createStaffMut = useCreateStaffMutation(slug ?? "");
  const deactivateMut = useDeactivateStaffMutation(slug ?? "");
  const reactivateMut = useReactivateStaffMutation(slug ?? "");
  const [q, setQ] = useState("");
  const [apiNewOpen, setApiNewOpen] = useState(false);
  const [apiForm, setApiForm] = useState({ fullName: "", email: "", phoneNumber: "", branchId: "", password: "" });

  if (isApi) {
    const errMsg = !slug
      ? t("Active café slug is missing. Please sign in again.", "معرف المقهى غير متوفر. يرجى تسجيل الدخول مجددًا.")
      : staffQuery.error instanceof ApiError
        ? staffQuery.error.toUserMessage(lang)
        : staffQuery.isError
          ? t("Failed to load staff.", "تعذر تحميل الموظفين.")
          : null;
    const apiStaff = staffQuery.data?.items ?? [];
    const apiBranches = branchesQuery.data?.items ?? [];
    return (
      <>
        <PageHeader
          title={t("Staff", "الموظفون")}
          description={t("Live staff directory from CafeHub backend.", "دليل الموظفين المباشر من خادم CafeHub.")}
          actions={
            slug ? (
              <Button onClick={() => { setApiForm({ fullName: "", email: "", phoneNumber: "", branchId: apiBranches[0]?.id ?? "", password: "" }); setApiNewOpen(true); }}>
                <Plus />{t("Add staff", "إضافة موظف")}
              </Button>
            ) : undefined
          }
        />
        <ApiStatusBanner isLoading={staffQuery.isLoading} errorMessage={errMsg} onRetry={() => void staffQuery.refetch()} />
        {!staffQuery.isLoading && !staffQuery.isError && apiStaff.length === 0 ? (
          <EmptyState icon={Users} title={t("No staff members found", "لا يوجد موظفون")} />
        ) : (
          <div className="surface-card divide-y">
            {apiStaff.map((s) => (
              <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
                <div>
                  <p className="font-semibold">{s.fullName}</p>
                  <p className="text-xs text-muted-foreground" dir="ltr">{s.email} · {s.branchName}</p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={s.isActive ? "active" : "inactive"} />
                  {slug && (
                    <Switch
                      checked={s.isActive}
                      disabled={deactivateMut.isPending || reactivateMut.isPending}
                      onCheckedChange={(checked) => {
                        const mut = checked ? reactivateMut : deactivateMut;
                        mut.mutate(s.id, {
                          onSuccess: () => toast.success(checked ? t("Staff activated", "تم تفعيل الموظف") : t("Staff deactivated", "تم إيقاف الموظف")),
                          onError: (err) => toast.error(err instanceof ApiError ? err.toUserMessage(lang) : t("Update failed", "فشل التحديث")),
                        });
                      }}
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
        <Sheet open={apiNewOpen} onOpenChange={setApiNewOpen}>
          <SheetContent className="overflow-y-auto">
            <SheetHeader><SheetTitle>{t("Add staff member", "إضافة موظف")}</SheetTitle></SheetHeader>
            <form
              className="mt-5 space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                const targetBranch = apiForm.branchId || apiBranches[0]?.id || "";
                if (!apiForm.fullName.trim() || !/^\S+@\S+\.\S+$/.test(apiForm.email) || apiForm.password.length < 6 || !targetBranch) {
                  toast.error(t("Enter name, valid email, branch, and password (6+ chars).", "أدخل الاسم وبريدًا صحيحًا والفرع وكلمة مرور (6+ أحرف)."));
                  return;
                }
                createStaffMut.mutate(
                  {
                    fullName: apiForm.fullName.trim(),
                    email: apiForm.email.trim(),
                    phoneNumber: apiForm.phoneNumber.trim() || null,
                    branchId: targetBranch,
                    password: apiForm.password,
                  },
                  {
                    onSuccess: () => { toast.success(t("Staff member created", "تم إنشاء حساب الموظف")); setApiNewOpen(false); },
                    onError: (err) => toast.error(err instanceof ApiError ? err.toUserMessage(lang) : t("Failed to create staff.", "تعذر إنشاء الموظف.")),
                  },
                );
              }}
            >
              <Field label={t("Full name", "الاسم الكامل")} required><Input value={apiForm.fullName} onChange={(e) => setApiForm((x) => ({ ...x, fullName: e.target.value }))} /></Field>
              <Field label={t("Email", "البريد الإلكتروني")} required><Input type="email" dir="ltr" value={apiForm.email} onChange={(e) => setApiForm((x) => ({ ...x, email: e.target.value }))} /></Field>
              <Field label={t("Phone", "الهاتف")}><Input dir="ltr" value={apiForm.phoneNumber} onChange={(e) => setApiForm((x) => ({ ...x, phoneNumber: e.target.value }))} /></Field>
              <Field label={t("Branch", "الفرع")} required>
                <Select value={apiForm.branchId || apiBranches[0]?.id || ""} onValueChange={(v) => setApiForm((x) => ({ ...x, branchId: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{apiBranches.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label={t("Initial password", "كلمة المرور")} required><Input type="password" value={apiForm.password} onChange={(e) => setApiForm((x) => ({ ...x, password: e.target.value }))} /></Field>
              <Button type="submit" className="w-full" disabled={createStaffMut.isPending}>{createStaffMut.isPending ? t("Creating…", "جارٍ الإنشاء…") : t("Create staff account", "إنشاء حساب الموظف")}</Button>
            </form>
          </SheetContent>
        </Sheet>
      </>
    );
  }
  const [edit, setEdit] = useState<{ s: StaffMember; isNew: boolean } | null>(null);
  const staff = data.staff.filter((s) => s.cafeId === cafe.id && (!branchId || s.branchIds.includes(branchId)) && (!q || `${s.name} ${s.email}`.toLowerCase().includes(q.toLowerCase())));
  const today = ymd(Date.now());
  const onShift = (id: string) => data.attendance.some((a) => a.staffId === id && a.date === today && !a.checkOut);
  return (
    <>
      <PageHeader title={t("Staff & attendance", "الفريق والحضور")} description={t("Roles control what each person sees in the staff workspace.", "الأدوار تحدد ما يراه كل موظف في مساحة العمل.")}
        actions={<Button onClick={() => setEdit({ s: { id: uid("stf"), cafeId: cafe.id, name: "", phone: "", email: "", role: "captain", branchIds: [branchId ?? branches[0]?.id].filter(Boolean) as string[], station: null, active: true, permissions: [...DEMO.permissionPresets.captain], joinedAt: iso(Date.now()) }, isNew: true })}><Plus />{t("Add staff", "إضافة موظف")}</Button>} />
      <Tabs defaultValue="team">
        <TabsList className="mb-4"><TabsTrigger value="team"><Users className="size-4" />{t("Team", "الفريق")}</TabsTrigger><TabsTrigger value="attendance"><QrIcon className="size-4" />{t("Attendance", "الحضور")}</TabsTrigger></TabsList>
        <TabsContent value="team">
          <SearchInput value={q} onChange={setQ} placeholder={t("Search staff…", "ابحث عن موظف…")} className="mb-4 sm:max-w-xs" />
          {staff.length === 0 ? <EmptyState icon={Users} title={t("No staff found", "لا يوجد موظفون")} /> : (
            <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 2xl:grid-cols-3">
              {staff.map((s, i) => (
                <li key={s.id} className={cn("row-in surface-card flex items-start gap-3 p-4", !s.active && "opacity-70")} style={{ animationDelay: `${i * 30}ms` }}>
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-chip font-bold text-primary">{s.name.split(" ").map((x) => x[0]).slice(0, 2).join("")}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2"><p className="truncate font-bold">{s.name}</p>{onShift(s.id) && <StatusBadge status="checked_in" />}</div>
                    <p className="truncate text-xs text-muted-foreground" dir="ltr">{s.email}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <Badge variant="coffee">{L(DEMO.staffRoles.find((r) => r.id === s.role)?.label)}</Badge>
                      {s.station && <Badge variant="muted">{s.station === "bar" ? t("Bar", "البار") : t("Kitchen", "المطبخ")}</Badge>}
                      {s.branchIds.map((b) => <Badge key={b} variant="outline">{L(branches.find((x) => x.id === b)?.name)}</Badge>)}
                      {!s.active && <StatusBadge status="inactive" />}
                    </div>
                  </div>
                  <Button size="icon-sm" variant="ghost" onClick={() => setEdit({ s, isNew: false })} aria-label={t("Edit", "تعديل")}><Pencil /></Button>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>
        <TabsContent value="attendance"><Attendance /></TabsContent>
      </Tabs>
      <StaffSheet edit={edit} onClose={() => setEdit(null)} />
    </>
  );
}

function Attendance() {
  const { t, L, time, date } = useI18n();
  const { data, cafe, branches, branchId } = useOwnerScope();
  const [br, setBr] = useState(branchId ?? branches[0]?.id ?? "");
  const [who, setWho] = useState("all");
  const b = branchId ?? br;
  const token = attendanceToken(b);
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const rows = useMemo(() => data.attendance.filter((a) => a.branchId === b && (who === "all" || a.staffId === who) && new Date(a.checkIn).getTime() > Date.now() - 14 * DAY).sort((x, y) => y.checkIn.localeCompare(x.checkIn)), [data.attendance, b, who]);
  const staff = data.staff.filter((s) => s.cafeId === cafe.id && s.branchIds.includes(b));
  const hours = (a: { checkIn: string; checkOut?: string }) => a.checkOut ? ((new Date(a.checkOut).getTime() - new Date(a.checkIn).getTime()) / 3600000).toFixed(1) : null;
  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">
      <Section title={t("Branch attendance QR", "QR حضور الفرع")} description={L(DEMO.attendanceQrValidity)}>
        {!branchId && <Select value={br} onValueChange={setBr}><SelectTrigger className="mb-4"><SelectValue /></SelectTrigger><SelectContent>{branches.map((x) => <SelectItem key={x.id} value={x.id}>{L(x.name)}</SelectItem>)}</SelectContent></Select>}
        <div className="flex flex-col items-center gap-3 rounded-2xl bg-cream-gradient p-5">
          <QrCode value={`${origin}/staff/attendance?b=${b}&t=${token}`} size={170} />
          <code className="font-mono text-sm font-bold tracking-widest" dir="ltr">{token}</code>
          <p className="text-center text-xs text-muted-foreground">{t("Display at the staff entrance. Staff scan it from their workspace to check in or out.", "اعرضه عند مدخل الموظفين. يمسحه الموظف من مساحة عمله لتسجيل الحضور أو الانصراف.")}</p>
        </div>
      </Section>
      <Section title={t("Attendance history", "سجل الحضور")} description={t("Last 14 days", "آخر 14 يومًا")} actions={<Select value={who} onValueChange={setWho}><SelectTrigger className="w-44"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">{t("All staff", "كل الموظفين")}</SelectItem>{staff.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent></Select>}>
        {rows.length === 0 ? <EmptyState icon={UserRound} title={t("No attendance records", "لا توجد سجلات حضور")} /> : (
          <div className="max-h-[480px] overflow-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-card text-xs text-muted-foreground"><tr><th className="p-2 text-start">{t("Staff", "الموظف")}</th><th className="p-2 text-start">{t("Date", "التاريخ")}</th><th className="p-2 text-start">{t("In", "حضور")}</th><th className="p-2 text-start">{t("Out", "انصراف")}</th><th className="p-2 text-start">{t("Hours", "ساعات")}</th></tr></thead>
              <tbody>
                {rows.map((a) => (
                  <tr key={a.id} className="border-t">
                    <td className="p-2 font-medium">{data.staff.find((s) => s.id === a.staffId)?.name}</td>
                    <td className="p-2 text-muted-foreground">{date(a.checkIn)}</td>
                    <td className="num p-2">{time(a.checkIn)}</td>
                    <td className="num p-2">{a.checkOut ? time(a.checkOut) : <StatusBadge status="checked_in" />}</td>
                    <td className="num p-2">{hours(a) ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>
    </div>
  );
}

function StaffSheet({ edit, onClose }: { edit: { s: StaffMember; isNew: boolean } | null; onClose: () => void }) {
  const { t, L, dir } = useI18n();
  const { data, branches } = useOwnerScope();
  const [s, setS] = useState<StaffMember | null>(null);
  const [err, setErr] = useState<Record<string, string>>({});
  if (edit && s?.id !== edit.s.id) { setS(edit.s); setErr({}); }
  const save = () => {
    if (!s) return;
    const e: Record<string, string> = {};
    if (s.name.trim().length < 2) e.name = t("Enter the staff member's name.", "أدخل اسم الموظف.");
    if (!/^\S+@\S+\.\S+$/.test(s.email)) e.email = t("Enter a valid email.", "أدخل بريدًا صحيحًا.");
    else if (data.staff.some((x) => x.id !== s.id && x.email.toLowerCase() === s.email.toLowerCase())) e.email = t("This email is already used by another staff member.", "هذا البريد مستخدم لموظف آخر.");
    if (!s.branchIds.length) e.branches = t("Assign at least one branch.", "عيّن فرعًا واحدًا على الأقل.");
    if ((s.role === "barista" || s.role === "kitchen") && !s.station) e.station = t("Choose a preparation station.", "اختر محطة التحضير.");
    setErr(e);
    if (Object.keys(e).length) return;
    demo.upsert("staff", s, edit?.isNew ? { en: "Added staff member", ar: "إضافة موظف" } : { en: "Updated staff member", ar: "تعديل موظف" });
    toast.success(edit?.isNew ? t("Staff added — they can sign in with their email (demo)", "تمت الإضافة — يمكنه الدخول ببريده (تجريبي)") : t("Staff saved", "تم الحفظ"));
    onClose(); setS(null);
  };
  return (
    <Sheet open={!!edit} onOpenChange={(o) => { if (!o) { onClose(); setS(null); } }}>
      <SheetContent side={dir === "rtl" ? "left" : "right"} className="flex w-full flex-col gap-0 p-0 sm:max-w-lg">
        <SheetHeader className="border-b px-6 py-4 text-start"><SheetTitle>{edit?.isNew ? t("Add staff member", "إضافة موظف") : t("Edit staff member", "تعديل موظف")}</SheetTitle></SheetHeader>
        {s && (
          <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
            <Field label={t("Full name", "الاسم الكامل")} required error={err.name}><Input value={s.name} onChange={(e) => setS({ ...s, name: e.target.value })} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t("Email (sign-in)", "البريد (للدخول)")} required error={err.email}><Input dir="ltr" type="email" value={s.email} onChange={(e) => setS({ ...s, email: e.target.value })} /></Field>
              <Field label={t("Phone", "الهاتف")}><Input dir="ltr" value={s.phone} onChange={(e) => setS({ ...s, phone: e.target.value })} /></Field>
            </div>
            <Field label={t("Role", "الدور")}>
              <Select value={s.role} onValueChange={(v) => { const role = v as StaffRole; setS({ ...s, role, permissions: [...DEMO.permissionPresets[role]], station: role === "barista" ? "bar" : role === "kitchen" ? "kitchen" : null }); }}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{DEMO.staffRoles.map((r) => <SelectItem key={r.id} value={r.id}>{L(r.label)}</SelectItem>)}</SelectContent></Select>
            </Field>
            {(s.role === "barista" || s.role === "kitchen") && (
              <Field label={t("Station", "المحطة")} error={err.station}><Select value={s.station ?? ""} onValueChange={(v) => setS({ ...s, station: v as "bar" | "kitchen" })}><SelectTrigger><SelectValue placeholder={t("Choose…", "اختر…")} /></SelectTrigger><SelectContent><SelectItem value="bar">{t("Bar", "البار")}</SelectItem><SelectItem value="kitchen">{t("Kitchen", "المطبخ")}</SelectItem></SelectContent></Select></Field>
            )}
            <Field label={t("Branches", "الفروع")} error={err.branches}>
              <div className="grid gap-2 sm:grid-cols-2">{branches.map((b) => (
                <label key={b.id} className="flex items-center gap-2 rounded-xl border p-2.5 text-sm"><Checkbox checked={s.branchIds.includes(b.id)} onCheckedChange={(v) => setS({ ...s, branchIds: v ? [...s.branchIds, b.id] : s.branchIds.filter((x) => x !== b.id) })} />{L(b.name)}</label>
              ))}</div>
            </Field>
            <div>
              <p className="mb-2 text-sm font-semibold">{t("Permissions", "الصلاحيات")}</p>
              <div className="grid gap-1.5">{Object.entries(DEMO.permissionLabels).map(([k, lab]) => (
                <label key={k} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-muted"><Checkbox checked={s.permissions.includes(k)} onCheckedChange={(v) => setS({ ...s, permissions: v ? [...s.permissions, k] : s.permissions.filter((x) => x !== k) })} />{L(lab)}</label>
              ))}</div>
            </div>
            <label className="flex items-center justify-between rounded-xl border p-3"><span className="text-sm">{t("Active — can sign in", "نشط — يمكنه الدخول")}</span><Switch checked={s.active} onCheckedChange={(v) => setS({ ...s, active: v })} /></label>
          </div>
        )}
        <div className="flex justify-end gap-2 border-t px-6 py-4"><Button variant="outline" onClick={onClose}>{t("Cancel", "إلغاء")}</Button><Button onClick={save}>{t("Save", "حفظ")}</Button></div>
      </SheetContent>
    </Sheet>
  );
}
