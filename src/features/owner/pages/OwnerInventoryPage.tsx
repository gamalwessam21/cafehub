import { useMemo, useState } from "react";
import { AlertTriangle, ArrowDownToLine, Boxes, ClipboardMinus, History, Package, Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, Section } from "@/shared/components/layouts/PageHeader";
import { Field } from "@/shared/components/ui/Field";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { SearchInput } from "@/shared/components/ui/SearchInput";
import { Pager, usePaged } from "@/shared/components/ui/Pager";
import { useOwnerScope } from "../hooks/scope";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Switch } from "@/shared/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/shared/components/ui/sheet";
import { useI18n } from "@/i18n";
import { demo } from "@/state/demo/store";
import { batchRemaining, inventoryAlerts, stockLevel } from "@/state/demo/selectors";
import type { InventoryItem } from "@/state/demo/types";
import { DAY, uid, ymd } from "@/state/demo/util";
import { cn } from "@/shared/utils/cn";
import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { BranchFilter } from "../components/BranchFilter";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { getActiveTenantSlug } from "@/backend/tenant/tenant-context";
import {
  formatApiDate,
  hasTenantPermission,
  resolveOptionalBranchId,
  useSelectedBranchFilter,
} from "@/backend/tenant/branch-context";
import {
  useTenantBranchesQuery,
  useTenantInventoryAlertsQuery,
  useTenantInventoryMovementsQuery,
  useTenantInventoryQuery,
  useTenantInventoryStockQuery,
  useTenantMeQuery,
} from "@/backend/query/use-api-queries";
import {
  useCreateInventoryItemMutation,
  useReceiveInventoryBatchMutation,
  useRecordStockMovementMutation,
  useUpdateInventoryItemMutation,
} from "@/backend/query/use-api-mutations";
import { ApiError, firstFieldError } from "@/backend/errors/api-error";
import type { InventoryItemResponse } from "@/backend/contracts/swagger.types";

/** Exact case-sensitive unit enum accepted by the live CafeHub backend. */
export const INVENTORY_UNITS = ["Kg", "G", "L", "Ml", "Piece", "Pack"] as const;
type InventoryUnit = (typeof INVENTORY_UNITS)[number];

/** Exact movement types accepted by `RecordStockMovementRequest`. */
export const STOCK_MOVEMENT_TYPES = ["Receive", "Consume", "Waste", "Adjust"] as const;
type StockMovementType = (typeof STOCK_MOVEMENT_TYPES)[number];

type Action = { kind: "receive" | "consume" | "waste" | "adjust"; item: InventoryItem } | null;

export function OwnerInventoryPage() {
  const isApi = resolveDomainSource("owner") === "api";
  if (isApi) return <ApiOwnerInventory />;
  return <DemoOwnerInventory />;
}

function ApiOwnerInventory() {
  const { t, lang, num, dateTime } = useI18n();
  const slug = getActiveTenantSlug();
  const [branchFilter] = useSelectedBranchFilter(slug);
  const meQ = useTenantMeQuery(slug, true);
  const canReadBranches = hasTenantPermission(meQ.data, "branches.read");
  const branchesQ = useTenantBranchesQuery(slug, !meQ.data?.branchId && canReadBranches);
  const branches = useMemo(() => branchesQ.data?.items ?? [], [branchesQ.data?.items]);
  const apiBranchId = useMemo(
    () => meQ.data?.branchId ?? resolveOptionalBranchId(branchFilter, branches),
    [meQ.data?.branchId, branchFilter, branches],
  );
  const actionBranchId = apiBranchId ?? (branches.length === 1 ? branches[0].id : undefined);

  const invQ = useTenantInventoryQuery(slug, true);
  const stockQ = useTenantInventoryStockQuery(slug, apiBranchId ?? null, true);
  const alertsQ = useTenantInventoryAlertsQuery(slug, apiBranchId ?? null, true);
  const movesQ = useTenantInventoryMovementsQuery(slug, apiBranchId ?? null, true);

  const createMut = useCreateInventoryItemMutation(slug ?? "");
  const updateMut = useUpdateInventoryItemMutation(slug ?? "");
  const receiveMut = useReceiveInventoryBatchMutation(slug ?? "");
  const moveMut = useRecordStockMovementMutation(slug ?? "");

  const [itemModal, setItemModal] = useState<{ mode: "create" | "edit"; item?: InventoryItemResponse } | null>(null);
  const [form, setForm] = useState<{
    name: string;
    unit: InventoryUnit;
    lowStockThreshold: string;
    tracksExpiry: boolean;
    nearExpiryDays: string;
  }>({ name: "", unit: "Kg", lowStockThreshold: "5", tracksExpiry: false, nearExpiryDays: "3" });
  const [formError, setFormError] = useState<string | null>(null);

  const [receiveItem, setReceiveItem] = useState<InventoryItemResponse | null>(null);
  const [receiveBranchId, setReceiveBranchId] = useState("");
  const [receiveQty, setReceiveQty] = useState("");
  const [receiveDate, setReceiveDate] = useState(() => formatApiDate(new Date()));
  const [receiveExpiry, setReceiveExpiry] = useState("");
  const [receiveErr, setReceiveErr] = useState<string | null>(null);

  const [moveItem, setMoveItem] = useState<InventoryItemResponse | null>(null);
  const [moveBranchId, setMoveBranchId] = useState("");
  const [moveType, setMoveType] = useState<StockMovementType>("Waste");
  const [moveQty, setMoveQty] = useState("");
  const [moveReason, setMoveReason] = useState("");
  const [moveErr, setMoveErr] = useState<string | null>(null);

  const items = useMemo(() => invQ.data?.items ?? [], [invQ.data?.items]);
  const itemById = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const branchName = (id: string) => branches.find((b) => b.id === id)?.name ?? id;
  const stockRows = stockQ.data?.items ?? [];
  const alertRows = alertsQ.data?.items ?? [];
  const moveRows = movesQ.data?.items ?? [];

  const errMsg = !slug
    ? t("Active café slug is missing. Please sign in again.", "معرف المقهى غير متوفر. يرجى تسجيل الدخول مجددًا.")
    : invQ.error instanceof ApiError
      ? invQ.error.toUserMessage(lang)
      : invQ.isError
        ? t("Failed to load inventory.", "تعذر تحميل المخزون.")
        : null;

  const openCreate = () => {
    setForm({ name: "", unit: "Kg", lowStockThreshold: "5", tracksExpiry: false, nearExpiryDays: "3" });
    setFormError(null);
    setItemModal({ mode: "create" });
  };

  const openEdit = (item: InventoryItemResponse) => {
    const matchedUnit = INVENTORY_UNITS.find((u) => u.toLowerCase() === item.unit.toLowerCase()) ?? "Kg";
    setForm({
      name: item.name,
      unit: matchedUnit,
      lowStockThreshold: String(item.lowStockThreshold),
      tracksExpiry: item.tracksExpiry,
      nearExpiryDays: String(item.nearExpiryDays ?? 3),
    });
    setFormError(null);
    setItemModal({ mode: "edit", item });
  };

  const openReceive = (item: InventoryItemResponse) => {
    setReceiveItem(item);
    setReceiveBranchId(actionBranchId ?? branches[0]?.id ?? "");
    setReceiveQty("");
    setReceiveDate(formatApiDate(new Date()));
    setReceiveExpiry("");
    setReceiveErr(null);
  };

  const openMove = (item: InventoryItemResponse) => {
    setMoveItem(item);
    setMoveBranchId(actionBranchId ?? branches[0]?.id ?? "");
    setMoveType("Waste");
    setMoveQty("");
    setMoveReason("");
    setMoveErr(null);
  };

  const unitLabel = (u: string) => {
    switch (u) {
      case "Kg":
        return t("Kilogram (Kg)", "كيلوجرام (Kg)");
      case "G":
        return t("Gram (G)", "جرام (G)");
      case "L":
        return t("Liter (L)", "لتر (L)");
      case "Ml":
        return t("Milliliter (Ml)", "ملليلتر (Ml)");
      case "Piece":
        return t("Piece", "قطعة (Piece)");
      case "Pack":
        return t("Pack", "عبوة (Pack)");
      default:
        return u;
    }
  };

  return (
    <>
      <PageHeader
        title={t("Inventory", "المخزون")}
        description={t("Live inventory items, branch stock levels, alerts, and movements.", "أصناف المخزون وأرصدة الفروع والتنبيهات والحركات المباشرة.")}
        actions={
          <>
            {!meQ.data?.branchId && canReadBranches && <BranchFilter className="h-10 w-auto min-w-44 gap-2 rounded-xl" />}
            {slug && (
              <Button onClick={openCreate}>
                <Plus />
                {t("Add item", "إضافة صنف")}
              </Button>
            )}
          </>
        }
      />

      <ApiStatusBanner isLoading={invQ.isLoading} errorMessage={errMsg} onRetry={() => void invQ.refetch()} />

      {alertRows.length > 0 && (
        <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {alertRows.slice(0, 6).map((a) => (
            <div
              key={a.id}
              className={cn(
                "flex items-center gap-3 rounded-2xl border p-3",
                /expir/i.test(a.kind) ? "border-destructive/40 bg-danger-soft" : "border-warning/40 bg-warning-soft",
              )}
            >
              <AlertTriangle className={cn("size-5 shrink-0", /expir/i.test(a.kind) ? "text-destructive" : "text-warning")} />
              <div className="min-w-0 flex-1 text-sm">
                <p className="truncate font-semibold">{a.itemName}</p>
                <p className="num text-xs text-muted-foreground">
                  {branchName(a.branchId)}
                  {a.quantity != null ? ` · ${num(Number(a.quantity))}` : ""}
                  {a.expiryDate ? ` · ${a.expiryDate}` : ""}
                </p>
              </div>
              <StatusBadge status={String(a.kind).toLowerCase()} label={a.kind} />
            </div>
          ))}
        </div>
      )}

      <Tabs defaultValue="items">
        <TabsList className="mb-4">
          <TabsTrigger value="items"><Package className="size-4" />{t("Items", "الأصناف")}</TabsTrigger>
          <TabsTrigger value="stock"><Boxes className="size-4" />{t("Stock levels", "الأرصدة")}</TabsTrigger>
          <TabsTrigger value="alerts"><AlertTriangle className="size-4" />{t("Alerts", "التنبيهات")}{alertRows.length > 0 ? ` (${alertRows.length})` : ""}</TabsTrigger>
          <TabsTrigger value="movements"><History className="size-4" />{t("Movements", "الحركات")}</TabsTrigger>
        </TabsList>

        <TabsContent value="items">
          {!invQ.isLoading && !invQ.isError && items.length === 0 ? (
            <EmptyState icon={Boxes} title={t("No inventory items", "لا توجد أصناف مخزون")} />
          ) : (
            <div className="surface-card overflow-x-auto">
              <table className="w-full min-w-[680px] text-sm">
                <thead className="bg-tint text-xs text-muted-foreground">
                  <tr>
                    <th className="p-3 text-start">{t("Item", "الصنف")}</th>
                    <th className="p-3 text-start">{t("Unit", "الوحدة")}</th>
                    <th className="p-3 text-start">{t("Low-stock threshold", "حد التنبيه")}</th>
                    <th className="p-3 text-start">{t("Expiry tracking", "تتبع الصلاحية")}</th>
                    <th className="p-3 text-start">{t("Status", "الحالة")}</th>
                    <th className="p-3 text-end">{t("Actions", "إجراءات")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {items.map((item) => (
                    <tr key={item.id} className="hover:bg-muted/40">
                      <td className="p-3 font-semibold">{item.name}</td>
                      <td className="p-3 text-muted-foreground">{item.unit}</td>
                      <td className="num p-3">{num(Number(item.lowStockThreshold))}</td>
                      <td className="p-3 text-xs text-muted-foreground">
                        {item.tracksExpiry
                          ? t(`${item.nearExpiryDays} days before`, `قبل ${item.nearExpiryDays} يوم`)
                          : t("Off", "غير مفعل")}
                      </td>
                      <td className="p-3"><StatusBadge status={String(item.status).toLowerCase()} label={item.status} /></td>
                      <td className="p-3">
                        <div className="flex justify-end gap-1">
                          <Button size="sm" variant="outline" onClick={() => openReceive(item)} disabled={!actionBranchId && branches.length === 0}>
                            <ArrowDownToLine />
                            {t("Receive", "استلام")}
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => openMove(item)} disabled={!actionBranchId && branches.length === 0}>
                            <ClipboardMinus />
                            {t("Movement", "حركة")}
                          </Button>
                          <Button size="icon-sm" variant="ghost" onClick={() => openEdit(item)} aria-label={t("Edit", "تعديل")}>
                            <Pencil />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>

        <TabsContent value="stock">
          <ApiStatusBanner
            isLoading={stockQ.isLoading}
            errorMessage={stockQ.error instanceof ApiError ? stockQ.error.toUserMessage(lang) : null}
            onRetry={() => void stockQ.refetch()}
          />
          {!stockQ.isLoading && !stockQ.isError && stockRows.length === 0 ? (
            <EmptyState icon={Boxes} title={t("No stock levels yet", "لا توجد أرصدة بعد")} />
          ) : (
            <div className="surface-card overflow-x-auto">
              <table className="w-full min-w-[560px] text-sm">
                <thead className="bg-tint text-xs text-muted-foreground">
                  <tr>
                    <th className="p-3 text-start">{t("Item", "الصنف")}</th>
                    <th className="p-3 text-start">{t("Branch", "الفرع")}</th>
                    <th className="p-3 text-start">{t("Remaining", "المتبقي")}</th>
                    <th className="p-3 text-start">{t("Nearest expiry", "أقرب انتهاء")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {stockRows.map((row) => {
                    const meta = itemById.get(row.itemId);
                    return (
                      <tr key={`${row.itemId}-${row.branchId}`}>
                        <td className="p-3 font-semibold">{meta?.name ?? row.itemId}</td>
                        <td className="p-3 text-muted-foreground">{branchName(row.branchId)}</td>
                        <td className="num p-3 font-bold">
                          {num(Number(row.remainingQuantity))}{" "}
                          <span className="text-xs font-normal text-muted-foreground">{meta?.unit ?? ""}</span>
                        </td>
                        <td className="num p-3 text-xs text-muted-foreground">{row.nearestExpiryDate ?? "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>

        <TabsContent value="alerts">
          <ApiStatusBanner
            isLoading={alertsQ.isLoading}
            errorMessage={alertsQ.error instanceof ApiError ? alertsQ.error.toUserMessage(lang) : null}
            onRetry={() => void alertsQ.refetch()}
          />
          {!alertsQ.isLoading && !alertsQ.isError && alertRows.length === 0 ? (
            <EmptyState icon={AlertTriangle} title={t("No active alerts", "لا توجد تنبيهات نشطة")} />
          ) : (
            <div className="surface-card divide-y">
              {alertRows.map((a) => (
                <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
                  <div>
                    <p className="font-semibold">{a.itemName}</p>
                    <p className="num text-xs text-muted-foreground">
                      {branchName(a.branchId)} · {dateTime(a.raisedAt)}
                      {a.expiryDate ? ` · ${t("Expiry", "انتهاء")} ${a.expiryDate}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {a.quantity != null && <span className="num text-xs font-semibold">{num(Number(a.quantity))}</span>}
                    <StatusBadge status={String(a.kind).toLowerCase()} label={a.kind} />
                    <StatusBadge status={String(a.state).toLowerCase()} label={a.state} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="movements">
          <ApiStatusBanner
            isLoading={movesQ.isLoading}
            errorMessage={movesQ.error instanceof ApiError ? movesQ.error.toUserMessage(lang) : null}
            onRetry={() => void movesQ.refetch()}
          />
          {!movesQ.isLoading && !movesQ.isError && moveRows.length === 0 ? (
            <EmptyState icon={History} title={t("No movements recorded", "لا توجد حركات مسجلة")} />
          ) : (
            <div className="surface-card divide-y">
              {moveRows.map((m) => {
                const meta = itemById.get(m.itemId);
                const qtyVal = Number(m.quantity);
                return (
                  <div key={m.id} className="flex flex-wrap items-center gap-3 px-4 py-3 text-sm">
                    <StatusBadge status={String(m.type).toLowerCase()} label={m.type} />
                    <span className="font-semibold">{meta?.name ?? m.itemId}</span>
                    <span className={cn("num font-bold", qtyVal < 0 ? "text-destructive" : "text-success")} dir="ltr">
                      {qtyVal > 0 ? "+" : ""}{num(qtyVal)} {meta?.unit ?? ""}
                    </span>
                    <span className="ms-auto text-xs text-muted-foreground">
                      {branchName(m.branchId)}{m.reason ? ` · ${m.reason}` : ""} · {dateTime(m.createdAt)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Create / Edit Inventory Item Dialog */}
      <Dialog open={!!itemModal} onOpenChange={(o) => !o && setItemModal(null)}>
        <DialogContent className="rounded-2xl sm:max-w-lg">
          <DialogHeader className="text-start">
            <DialogTitle>
              {itemModal?.mode === "edit"
                ? t("Edit inventory item", "تعديل صنف مخزون")
                : t("Add inventory item", "إضافة صنف مخزون")}
            </DialogTitle>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              setFormError(null);
              const name = form.name.trim();
              const threshold = Number(form.lowStockThreshold);
              const nearDays = Number(form.nearExpiryDays);
              if (!name) {
                setFormError(t("Item name is required.", "اسم الصنف مطلوب."));
                return;
              }
              if (!Number.isFinite(threshold) || threshold < 0) {
                setFormError(t("Low-stock threshold must be 0 or greater.", "حد التنبيه يجب أن يكون صفرًا أو أكثر."));
                return;
              }
              if (form.tracksExpiry && (!Number.isInteger(nearDays) || nearDays < 1)) {
                setFormError(t("Near-expiry days must be at least 1.", "أيام التنبيه قبل الانتهاء يجب أن تكون 1 على الأقل."));
                return;
              }

              if (itemModal?.mode === "edit" && itemModal.item) {
                updateMut.mutate(
                  {
                    id: itemModal.item.id,
                    body: {
                      name,
                      unit: form.unit,
                      lowStockThreshold: threshold,
                      tracksExpiry: form.tracksExpiry,
                      nearExpiryDays: form.tracksExpiry ? nearDays : Number(itemModal.item.nearExpiryDays ?? 0),
                      concurrencyToken: itemModal.item.concurrencyToken,
                    },
                  },
                  {
                    onSuccess: () => {
                      toast.success(t("Inventory item updated", "تم تحديث صنف المخزون"));
                      setItemModal(null);
                    },
                    onError: (err) => {
                      const detail =
                        firstFieldError(err, "unit", "name", "lowStockThreshold", "nearExpiryDays") ??
                        (err instanceof ApiError ? err.toUserMessage(lang) : t("Failed to update item.", "تعذر تحديث الصنف."));
                      setFormError(detail);
                    },
                  },
                );
              } else {
                createMut.mutate(
                  {
                    name,
                    unit: form.unit,
                    lowStockThreshold: threshold,
                    tracksExpiry: form.tracksExpiry,
                    nearExpiryDays: form.tracksExpiry ? nearDays : null,
                  },
                  {
                    onSuccess: () => {
                      toast.success(t("Inventory item created", "تم إضافة صنف المخزون"));
                      setItemModal(null);
                    },
                    onError: (err) => {
                      const detail =
                        firstFieldError(err, "unit", "name", "lowStockThreshold", "nearExpiryDays") ??
                        (err instanceof ApiError ? err.toUserMessage(lang) : t("Failed to create item.", "تعذر إضافة الصنف."));
                      setFormError(detail);
                    },
                  },
                );
              }
            }}
          >
            <Field label={t("Item name", "اسم الصنف")} required error={formError ?? undefined}>
              <Input value={form.name} onChange={(e) => { setForm((x) => ({ ...x, name: e.target.value })); setFormError(null); }} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t("Unit", "الوحدة")} required>
                <Select value={form.unit} onValueChange={(v) => setForm((x) => ({ ...x, unit: v as InventoryUnit }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {INVENTORY_UNITS.map((u) => (
                      <SelectItem key={u} value={u}>{unitLabel(u)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label={t("Low stock threshold", "حد التنبيه للنقص")} required>
                <Input
                  type="number"
                  min={0}
                  step="any"
                  dir="ltr"
                  value={form.lowStockThreshold}
                  onChange={(e) => setForm((x) => ({ ...x, lowStockThreshold: e.target.value }))}
                />
              </Field>
            </div>
            <label className="flex items-center justify-between rounded-xl border p-3 text-sm">
              <span>{t("Track expiry dates", "تتبع تواريخ الصلاحية")}</span>
              <Switch checked={form.tracksExpiry} onCheckedChange={(v) => setForm((x) => ({ ...x, tracksExpiry: v }))} />
            </label>
            {form.tracksExpiry && (
              <Field label={t("Near-expiry warning (days)", "التنبيه قبل الانتهاء (أيام)")} required>
                <Input
                  type="number"
                  min={1}
                  step={1}
                  dir="ltr"
                  value={form.nearExpiryDays}
                  onChange={(e) => setForm((x) => ({ ...x, nearExpiryDays: e.target.value }))}
                />
              </Field>
            )}
            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" onClick={() => setItemModal(null)}>{t("Cancel", "إلغاء")}</Button>
              <Button type="submit" disabled={createMut.isPending || updateMut.isPending}>
                {createMut.isPending || updateMut.isPending ? t("Saving…", "جارٍ الحفظ…") : t("Save", "حفظ")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Receive Stock Batch Dialog */}
      <Dialog open={!!receiveItem} onOpenChange={(o) => !o && setReceiveItem(null)}>
        <DialogContent className="rounded-2xl sm:max-w-md">
          <DialogHeader className="text-start">
            <DialogTitle>{t("Receive stock batch", "استلام دفعة مخزون")}</DialogTitle>
            <DialogDescription>{receiveItem?.name}</DialogDescription>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!receiveItem) return;
              setReceiveErr(null);
              const qtyNum = Number(receiveQty);
              const targetBranch = receiveBranchId || actionBranchId;
              if (!targetBranch) {
                setReceiveErr(t("Select a branch first.", "اختر فرعًا أولًا."));
                return;
              }
              if (!Number.isFinite(qtyNum) || qtyNum <= 0) {
                setReceiveErr(t("Enter a quantity greater than zero.", "أدخل كمية أكبر من صفر."));
                return;
              }
              if (!receiveDate) {
                setReceiveErr(t("Received date is required.", "تاريخ الاستلام مطلوب."));
                return;
              }
              receiveMut.mutate(
                {
                  branchId: targetBranch,
                  body: {
                    itemId: receiveItem.id,
                    receivedQuantity: qtyNum,
                    receivedDate: receiveDate,
                    expiryDate: receiveExpiry ? receiveExpiry : null,
                  },
                },
                {
                  onSuccess: () => {
                    toast.success(t("Stock batch received", "تم استلام الدفعة بنجاح"));
                    setReceiveItem(null);
                  },
                  onError: (err) => {
                    const detail =
                      firstFieldError(err, "receivedQuantity", "receivedDate", "expiryDate", "itemId") ??
                      (err instanceof ApiError ? err.toUserMessage(lang) : t("Failed to receive stock.", "تعذر استلام الدفعة."));
                    setReceiveErr(detail);
                  },
                },
              );
            }}
          >
            {!meQ.data?.branchId && branches.length > 1 && (
              <Field label={t("Branch", "الفرع")} required>
                <Select value={receiveBranchId} onValueChange={setReceiveBranchId}>
                  <SelectTrigger><SelectValue placeholder={t("Select branch", "اختر فرعًا")} /></SelectTrigger>
                  <SelectContent>{branches.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
            )}
            <Field label={t(`Quantity (${receiveItem?.unit ?? ""})`, `الكمية (${receiveItem?.unit ?? ""})`)} required error={receiveErr ?? undefined}>
              <Input type="number" step="any" min="0" dir="ltr" value={receiveQty} onChange={(e) => { setReceiveQty(e.target.value); setReceiveErr(null); }} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t("Received date", "تاريخ الاستلام")} required>
                <Input type="date" dir="ltr" value={receiveDate} onChange={(e) => setReceiveDate(e.target.value)} />
              </Field>
              <Field label={t("Expiry date (optional)", "تاريخ الانتهاء (اختياري)")}>
                <Input type="date" dir="ltr" value={receiveExpiry} onChange={(e) => setReceiveExpiry(e.target.value)} />
              </Field>
            </div>
            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" onClick={() => setReceiveItem(null)}>{t("Cancel", "إلغاء")}</Button>
              <Button type="submit" disabled={receiveMut.isPending}>{receiveMut.isPending ? t("Saving…", "جارٍ الحفظ…") : t("Receive", "استلام")}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Record Stock Movement Dialog */}
      <Dialog open={!!moveItem} onOpenChange={(o) => !o && setMoveItem(null)}>
        <DialogContent className="rounded-2xl sm:max-w-md">
          <DialogHeader className="text-start">
            <DialogTitle>{t("Record stock movement", "تسجيل حركة مخزون")}</DialogTitle>
            <DialogDescription>{moveItem?.name}</DialogDescription>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!moveItem) return;
              setMoveErr(null);
              const qtyNum = Number(moveQty);
              const targetBranch = moveBranchId || actionBranchId;
              if (!targetBranch) {
                setMoveErr(t("Select a branch first.", "اختر فرعًا أولًا."));
                return;
              }
              if (!Number.isFinite(qtyNum) || qtyNum === 0) {
                setMoveErr(t("Enter a non-zero quantity.", "أدخل كمية غير صفرية."));
                return;
              }
              if (moveType !== "Receive" && !moveReason.trim()) {
                setMoveErr(t("Reason is required for this movement type.", "السبب مطلوب لهذا النوع من الحركة."));
                return;
              }
              moveMut.mutate(
                {
                  branchId: targetBranch,
                  body: {
                    itemId: moveItem.id,
                    batchId: null,
                    type: moveType,
                    quantity: qtyNum,
                    reason: moveReason.trim() || null,
                  },
                },
                {
                  onSuccess: () => {
                    toast.success(t("Stock movement recorded", "تم تسجيل الحركة"));
                    setMoveItem(null);
                  },
                  onError: (err) => {
                    const detail =
                      firstFieldError(err, "quantity", "type", "reason", "itemId") ??
                      (err instanceof ApiError ? err.toUserMessage(lang) : t("Failed to record movement.", "تعذر تسجيل الحركة."));
                    setMoveErr(detail);
                  },
                },
              );
            }}
          >
            {!meQ.data?.branchId && branches.length > 1 && (
              <Field label={t("Branch", "الفرع")} required>
                <Select value={moveBranchId} onValueChange={setMoveBranchId}>
                  <SelectTrigger><SelectValue placeholder={t("Select branch", "اختر فرعًا")} /></SelectTrigger>
                  <SelectContent>{branches.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
            )}
            <div className="grid grid-cols-4 gap-1 rounded-xl bg-muted p-1">
              {STOCK_MOVEMENT_TYPES.map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => { setMoveType(k); setMoveErr(null); }}
                  className={cn("press rounded-lg py-2 text-xs font-semibold", moveType === k ? "bg-card shadow-card" : "text-muted-foreground")}
                >
                  {k === "Receive" ? t("Receive", "استلام") : k === "Consume" ? t("Consume", "استهلاك") : k === "Waste" ? t("Waste", "هدر") : t("Adjust", "تسوية")}
                </button>
              ))}
            </div>
            <Field label={t(`Quantity (${moveItem?.unit ?? ""})`, `الكمية (${moveItem?.unit ?? ""})`)} required error={moveErr ?? undefined}>
              <Input type="number" step="any" dir="ltr" value={moveQty} onChange={(e) => { setMoveQty(e.target.value); setMoveErr(null); }} />
            </Field>
            <Field label={t("Reason", "السبب")} required={moveType !== "Receive"}>
              <Input value={moveReason} onChange={(e) => { setMoveReason(e.target.value); setMoveErr(null); }} />
            </Field>
            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" onClick={() => setMoveItem(null)}>{t("Cancel", "إلغاء")}</Button>
              <Button type="submit" disabled={moveMut.isPending}>{moveMut.isPending ? t("Saving…", "جارٍ الحفظ…") : t("Save", "حفظ")}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

function DemoOwnerInventory() {
  const { t, L, num, date } = useI18n();
  const { data, cafe, branches, branchId } = useOwnerScope();
  const [br, setBr] = useState(branchId ?? branches[0]?.id ?? "");
  const b = branchId ?? br;
  const [q, setQ] = useState("");
  const [action, setAction] = useState<Action>(null);
  const [detail, setDetail] = useState<InventoryItem | null>(null);
  const [edit, setEdit] = useState<{ i: InventoryItem; isNew: boolean } | null>(null);
  const items = data.inventory.filter((i) => i.cafeId === cafe.id && (!q || `${i.name.en} ${i.name.ar}`.toLowerCase().includes(q.toLowerCase())));
  const alerts = inventoryAlerts(data, cafe.id, b);
  const nextExpiry = (id: string) => batchRemaining(data, id, b).filter((x) => x.remaining > 0 && x.expiresAt).sort((x, y) => x.expiresAt!.localeCompare(y.expiresAt!))[0];

  return (
    <>
      <PageHeader title={t("Inventory", "المخزون")} description={t("Operational stock per branch. Quantities are calculated from receive, consume, waste and adjustment records.", "مخزون تشغيلي لكل فرع. الكميات تُحسب من سجلات الاستلام والاستهلاك والهدر والتسوية.")}
        actions={<>
          {!branchId && <Select value={br} onValueChange={setBr}><SelectTrigger className="w-48"><SelectValue /></SelectTrigger><SelectContent>{branches.map((x) => <SelectItem key={x.id} value={x.id}>{L(x.name)}</SelectItem>)}</SelectContent></Select>}
          <Button onClick={() => setEdit({ i: { id: uid("inv"), cafeId: cafe.id, name: { en: "", ar: "" }, unit: "kg", category: { en: "Dry goods", ar: "مواد جافة" }, threshold: 1, active: true }, isNew: true })}><Plus />{t("Add item", "إضافة صنف")}</Button>
        </>} />
      {alerts.length > 0 && (
        <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {alerts.slice(0, 6).map((a, i) => (
            <div key={i} className={cn("row-in flex items-center gap-3 rounded-2xl border p-3", a.kind === "expired" ? "ring-alert border-destructive/40 bg-danger-soft" : "border-warning/40 bg-warning-soft")} style={{ animationDelay: `${i * 40}ms` }}>
              <AlertTriangle className={cn("size-5 shrink-0", a.kind === "expired" ? "text-destructive" : "text-warning")} />
              <div className="min-w-0 flex-1 text-sm"><p className="truncate font-semibold">{L(a.name)}</p><p className="num text-xs text-muted-foreground">{a.kind === "low" ? t(`${a.qty} ${a.unit} left · reorder at ${a.threshold}`, `متبقي ${a.qty} ${a.unit} · الحد ${a.threshold}`) : `${a.batchCode} · ${a.qty} ${a.unit} · ${a.expiresAt ? date(a.expiresAt) : ""}`}</p></div>
              <StatusBadge status={a.kind} />
            </div>
          ))}
        </div>
      )}
      <Tabs defaultValue="stock">
        <TabsList className="mb-4"><TabsTrigger value="stock"><Boxes className="size-4" />{t("Stock", "المخزون")}</TabsTrigger><TabsTrigger value="moves"><History className="size-4" />{t("Movements", "الحركات")}</TabsTrigger></TabsList>
        <TabsContent value="stock">
          <SearchInput value={q} onChange={setQ} placeholder={t("Search items…", "ابحث عن صنف…")} className="mb-4 sm:max-w-xs" />
          {items.length === 0 ? <EmptyState icon={Package} title={t("No inventory items", "لا توجد أصناف مخزون")} /> : (
            <div className="surface-card overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead className="bg-tint text-xs text-muted-foreground"><tr><th className="p-3 text-start">{t("Item", "الصنف")}</th><th className="p-3 text-start">{t("On hand", "الرصيد")}</th><th className="p-3 text-start">{t("Reorder at", "حد الطلب")}</th><th className="p-3 text-start">{t("Next expiry", "أقرب انتهاء")}</th><th className="p-3 text-start">{t("Status", "الحالة")}</th><th className="p-3 text-end">{t("Actions", "إجراءات")}</th></tr></thead>
                <tbody>
                  {items.map((i) => {
                    const lvl = stockLevel(data, i.id, b);
                    const nx = nextExpiry(i.id);
                    const low = lvl <= i.threshold;
                    const pctFill = Math.min(100, (lvl / Math.max(i.threshold * 3, 0.01)) * 100);
                    return (
                      <tr key={i.id} className={cn("border-t transition-colors hover:bg-muted/50", !i.active && "opacity-60")}>
                        <td className="p-3"><button onClick={() => setDetail(i)} className="text-start font-semibold hover:underline">{L(i.name)}</button><p className="text-xs text-muted-foreground">{L(i.category)}</p></td>
                        <td className="p-3"><p className="num font-bold">{num(lvl)} <span className="text-xs font-normal text-muted-foreground">{i.unit}</span></p><div className="mt-1 h-1.5 w-24 overflow-hidden rounded-full bg-muted"><div className={cn("h-full rounded-full transition-all duration-700", low ? "bg-warning" : "bg-success")} style={{ width: `${pctFill}%` }} /></div></td>
                        <td className="num p-3">{i.threshold} {i.unit}</td>
                        <td className="p-3 text-xs">{nx ? <>{date(nx.expiresAt!)}<span className="block text-muted-foreground">{nx.code}</span></> : "—"}</td>
                        <td className="p-3"><StatusBadge status={low ? "low" : "ok"} /></td>
                        <td className="p-3"><div className="flex justify-end gap-1">
                          <Button size="sm" variant="outline" onClick={() => setAction({ kind: "receive", item: i })}><ArrowDownToLine />{t("Receive", "استلام")}</Button>
                          <Button size="sm" variant="ghost" onClick={() => setAction({ kind: "waste", item: i })}><ClipboardMinus />{t("Record", "تسجيل")}</Button>
                          <Button size="icon-sm" variant="ghost" onClick={() => setEdit({ i, isNew: false })} aria-label={t("Edit", "تعديل")}><Pencil /></Button>
                        </div></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>
        <TabsContent value="moves"><Movements branchId={b} /></TabsContent>
      </Tabs>
      <MovementDialog action={action} branchId={b} onClose={() => setAction(null)} />
      <ItemDialog edit={edit} onClose={() => setEdit(null)} />
      <Sheet open={!!detail} onOpenChange={(o) => !o && setDetail(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
          {detail && <ItemDetail item={detail} branchId={b} />}
        </SheetContent>
      </Sheet>
    </>
  );
}

function ItemDetail({ item, branchId }: { item: InventoryItem; branchId: string }) {
  const { t, L, num, date, relative } = useI18n();
  const { data } = useOwnerScope();
  const batches = batchRemaining(data, item.id, branchId);
  const moves = data.movements.filter((m) => m.itemId === item.id && m.branchId === branchId).slice(-15).reverse();
  return (
    <>
      <SheetHeader className="text-start"><SheetTitle>{L(item.name)}</SheetTitle></SheetHeader>
      <p className="num mt-2 text-3xl font-bold">{num(stockLevel(data, item.id, branchId))} <span className="text-base font-normal text-muted-foreground">{item.unit}</span></p>
      <p className="mb-2 mt-6 font-bold">{t("Batches (used first-expiring first)", "الدفعات (الأقرب انتهاءً يُستخدم أولًا)")}</p>
      <ul className="space-y-2">
        {batches.map((bt) => {
          const days = bt.expiresAt ? Math.ceil((new Date(bt.expiresAt).getTime() - Date.now()) / DAY) : null;
          return (
            <li key={bt.id} className={cn("flex items-center gap-3 rounded-xl border p-3 text-sm", bt.remaining <= 0 && "opacity-50")}>
              <code className="text-xs" dir="ltr">{bt.code}</code>
              <span className="num flex-1">{bt.remaining}/{bt.qty} {item.unit}</span>
              <span className="text-xs text-muted-foreground">{bt.expiresAt ? date(bt.expiresAt) : t("No expiry", "بدون انتهاء")}</span>
              {days != null && bt.remaining > 0 && (days < 0 ? <StatusBadge status="expired" /> : days <= 4 ? <StatusBadge status="near_expiry" /> : null)}
            </li>
          );
        })}
        {!batches.length && <p className="text-sm text-muted-foreground">{t("No batches yet.", "لا توجد دفعات.")}</p>}
      </ul>
      <p className="mb-2 mt-6 font-bold">{t("Recent movements", "آخر الحركات")}</p>
      <ul className="space-y-1.5 text-sm">
        {moves.map((m) => <li key={m.id} className="flex items-center gap-2"><StatusBadge status={m.type} /><span className={cn("num font-semibold", m.qty < 0 ? "text-destructive" : "text-success")} dir="ltr">{m.qty > 0 ? "+" : ""}{m.qty}</span><span className="flex-1 truncate text-xs text-muted-foreground">{m.reason} · {m.by} · {relative(m.at)}</span></li>)}
      </ul>
    </>
  );
}

function Movements({ branchId }: { branchId: string }) {
  const { t, L, relative } = useI18n();
  const { data, cafe } = useOwnerScope();
  const [type, setType] = useState("all");
  const [page, setPage] = useState(1);
  const list = useMemo(() => data.movements.filter((m) => m.branchId === branchId && (type === "all" || m.type === type) && data.inventory.find((i) => i.id === m.itemId)?.cafeId === cafe.id).sort((a, b) => b.at.localeCompare(a.at)), [data, branchId, type, cafe.id]);
  const { rows, pages, page: p } = usePaged(list, page, 15);
  return (
    <Section title={t("Stock movements", "حركات المخزون")} actions={<Select value={type} onValueChange={(v) => { setType(v); setPage(1); }}><SelectTrigger className="w-40"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">{t("All types", "كل الأنواع")}</SelectItem>{["receive", "consume", "waste", "adjust"].map((x) => <SelectItem key={x} value={x}><StatusBadge status={x} /></SelectItem>)}</SelectContent></Select>}>
      <ul className="divide-y">
        {rows.map((m) => {
          const item = data.inventory.find((i) => i.id === m.itemId);
          return <li key={m.id} className="flex flex-wrap items-center gap-3 py-2.5 text-sm"><StatusBadge status={m.type} /><span className="font-semibold">{L(item?.name)}</span><span className={cn("num font-bold", m.qty < 0 ? "text-destructive" : "text-success")} dir="ltr">{m.qty > 0 ? "+" : ""}{m.qty} {item?.unit}</span><span className="ms-auto text-xs text-muted-foreground">{m.reason} · {m.by} · {relative(m.at)}</span></li>;
        })}
      </ul>
      <Pager page={p} pages={pages} total={list.length} onPage={setPage} />
    </Section>
  );
}

export function MovementDialog({ action, branchId, onClose }: { action: Action; branchId: string; onClose: () => void }) {
  const { t, L } = useI18n();
  const [kind, setKind] = useState<"receive" | "consume" | "waste" | "adjust">("receive");
  const [qty, setQty] = useState("");
  const [exp, setExp] = useState(ymd(Date.now() + 14 * DAY));
  const [noExp, setNoExp] = useState(false);
  const [reason, setReason] = useState("");
  const [err, setErr] = useState("");
  const [key, setKey] = useState<string | null>(null);
  const id = action ? `${action.kind}-${action.item.id}` : null;
  if (id !== key) { setKey(id); if (action) { setKind(action.kind); setQty(""); setReason(""); setErr(""); } }
  if (!action) return null;
  const item = action.item;
  const submit = () => {
    const n = Number(qty);
    if (!qty || Number.isNaN(n) || (kind !== "adjust" && n <= 0) || n === 0) { setErr(kind === "adjust" ? t("Enter a non-zero amount (use − to reduce).", "أدخل كمية غير صفرية (استخدم − للتقليل).") : t("Enter a quantity greater than zero.", "أدخل كمية أكبر من صفر.")); return; }
    if (kind !== "receive" && !reason.trim()) { setErr(t("A reason is required.", "السبب مطلوب.")); return; }
    if (kind === "receive" && !noExp && new Date(exp).getTime() < Date.now() - DAY) { setErr(t("Expiry date is in the past.", "تاريخ الانتهاء في الماضي.")); return; }
    if (kind === "receive") demo.receiveStock({ itemId: item.id, branchId, qty: n, expiresAt: noExp ? null : new Date(exp).toISOString(), note: reason || undefined });
    else demo.recordMovement({ itemId: item.id, branchId, type: kind, qty: n, reason });
    toast.success(kind === "receive" ? t("Stock received — new batch added", "تم الاستلام — أضيفت دفعة جديدة") : t("Movement recorded", "تم تسجيل الحركة"));
    onClose();
  };
  return (
    <Dialog open={!!action} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="rounded-2xl sm:max-w-md">
        <DialogHeader className="text-start"><DialogTitle>{L(item.name)}</DialogTitle><DialogDescription>{t("Record a stock movement for this branch.", "سجل حركة مخزون لهذا الفرع.")}</DialogDescription></DialogHeader>
        <div className="grid grid-cols-4 gap-1 rounded-xl bg-muted p-1">
          {(["receive", "consume", "waste", "adjust"] as const).map((k) => <button key={k} onClick={() => { setKind(k); setErr(""); }} className={cn("press rounded-lg py-2 text-xs font-semibold", kind === k ? "bg-card shadow-card" : "text-muted-foreground")}>{k === "receive" ? t("Receive", "استلام") : k === "consume" ? t("Consume", "استهلاك") : k === "waste" ? t("Waste", "هدر") : t("Adjust", "تسوية")}</button>)}
        </div>
        <div className="grid gap-4">
          <Field label={t(`Quantity (${item.unit})`, `الكمية (${item.unit})`)} error={err} hint={kind === "adjust" ? t("Positive adds, negative removes (stock count correction).", "الموجب يضيف والسالب يخصم (تصحيح جرد).") : undefined}><Input type="number" step="any" value={qty} onChange={(e) => { setQty(e.target.value); setErr(""); }} autoFocus /></Field>
          {kind === "receive" && (
            <div className="grid gap-2">
              <Field label={t("Expiry date", "تاريخ الانتهاء")}><Input type="date" value={exp} disabled={noExp} onChange={(e) => setExp(e.target.value)} /></Field>
              <label className="flex items-center gap-2 text-sm"><Switch checked={noExp} onCheckedChange={setNoExp} />{t("No expiry date", "بدون تاريخ انتهاء")}</label>
            </div>
          )}
          <Field label={kind === "receive" ? t("Supplier note (optional)", "ملاحظة المورد (اختياري)") : t("Reason", "السبب")} required={kind !== "receive"}><Input value={reason} onChange={(e) => { setReason(e.target.value); setErr(""); }} placeholder={kind === "waste" ? t("e.g. Spilled, expired", "مثال: انسكب، منتهي") : ""} /></Field>
        </div>
        <DialogFooter className="gap-2"><Button variant="outline" onClick={onClose}>{t("Cancel", "إلغاء")}</Button><Button onClick={submit}>{t("Save", "حفظ")}</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ItemDialog({ edit, onClose }: { edit: { i: InventoryItem; isNew: boolean } | null; onClose: () => void }) {
  const { t } = useI18n();
  const [i, setI] = useState<InventoryItem | null>(null);
  const [err, setErr] = useState("");
  if (edit && i?.id !== edit.i.id) { setI(edit.i); setErr(""); }
  return (
    <Dialog open={!!edit} onOpenChange={(o) => { if (!o) { onClose(); setI(null); } }}>
      <DialogContent className="rounded-2xl sm:max-w-lg">
        <DialogHeader className="text-start"><DialogTitle>{edit?.isNew ? t("Add inventory item", "إضافة صنف مخزون") : t("Edit item", "تعديل الصنف")}</DialogTitle></DialogHeader>
        {i && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t("Name (English)", "الاسم (إنجليزي)")} required error={err}><Input dir="ltr" value={i.name.en} onChange={(e) => setI({ ...i, name: { ...i.name, en: e.target.value } })} /></Field>
            <Field label={t("Name (Arabic)", "الاسم (عربي)")} required><Input dir="rtl" value={i.name.ar} onChange={(e) => setI({ ...i, name: { ...i.name, ar: e.target.value } })} /></Field>
            <Field label={t("Unit", "الوحدة")}><Select value={i.unit} onValueChange={(v) => setI({ ...i, unit: v as InventoryItem["unit"] })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{["kg", "g", "L", "ml", "pcs", "pack"].map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent></Select></Field>
            <Field label={t("Low-stock threshold", "حد التنبيه")}><Input type="number" min={0} step="any" value={i.threshold} onChange={(e) => setI({ ...i, threshold: Number(e.target.value) })} /></Field>
            <label className="flex items-center justify-between rounded-xl border p-3 sm:col-span-2"><span className="text-sm">{t("Active", "نشط")}</span><Switch checked={i.active} onCheckedChange={(v) => setI({ ...i, active: v })} /></label>
          </div>
        )}
        <DialogFooter className="gap-2"><Button variant="outline" onClick={onClose}>{t("Cancel", "إلغاء")}</Button><Button onClick={() => { if (!i) return; if (!i.name.en.trim() || !i.name.ar.trim()) { setErr(t("Both names are required.", "الاسمان مطلوبان.")); return; } if (i.threshold < 0) { setErr(t("Threshold can't be negative.", "الحد لا يكون سالبًا.")); return; } demo.upsert("inventory", i, edit?.isNew ? { en: "Added inventory item", ar: "إضافة صنف مخزون" } : { en: "Updated inventory item", ar: "تعديل صنف مخزون" }); toast.success(t("Item saved", "تم الحفظ")); onClose(); setI(null); }}>{t("Save", "حفظ")}</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
