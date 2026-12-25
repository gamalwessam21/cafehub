import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Eye, FolderPlus, ImageOff, Loader2, Pencil, Plus, Power, ScanText, Trash2, UtensilsCrossed } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/shared/components/layouts/PageHeader";
import { SearchInput } from "@/shared/components/ui/SearchInput";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { Field } from "@/shared/components/ui/Field";
import { ConfirmDialog } from "@/shared/components/ui/ConfirmDialog";
import { ProductEditor } from "../components/ProductEditor";
import { useOwnerScope } from "../hooks/scope";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Input } from "@/shared/components/ui/input";
import { Switch } from "@/shared/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { useI18n } from "@/i18n";
import { demo } from "@/state/demo/store";
import { productImage } from "@/state/demo/images";
import type { Category, Product } from "@/state/demo/types";
import { uid } from "@/state/demo/util";
import { cn } from "@/shared/utils/cn";
import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { getActiveTenantSlug } from "@/backend/tenant/tenant-context";
import { useTenantProductsQuery, useTenantCategoriesQuery } from "@/backend/query/use-api-queries";
import {
  useCreateCategoryMutation,
  useCreateProductMutation,
  useDeactivateProductMutation,
  useReactivateProductMutation,
  useUpdateProductMutation,
} from "@/backend/query/use-api-mutations";
import { getMenuProductsById } from "@/backend/modules/menu.service";
import type { ProductResponse } from "@/backend/contracts/swagger.types";
import { ApiError, firstFieldError } from "@/backend/errors/api-error";

type ApiSizeDraft = { id: string | null; name: string; price: string; isDefault: boolean };

export function OwnerMenuPage() {
  const isApi = resolveDomainSource("owner") === "api";
  if (isApi) return <ApiOwnerMenu />;
  return <DemoOwnerMenu />;
}

function ApiOwnerMenu() {
  const { t, money, lang } = useI18n();
  const slug = getActiveTenantSlug();
  const prodsQ = useTenantProductsQuery(slug, true);
  const catsQ = useTenantCategoriesQuery(slug, true);
  const createCatMut = useCreateCategoryMutation(slug ?? "");
  const createProdMut = useCreateProductMutation(slug ?? "");
  const updateProdMut = useUpdateProductMutation(slug ?? "");
  const deactivateMut = useDeactivateProductMutation(slug ?? "");
  const reactivateMut = useReactivateProductMutation(slug ?? "");

  const [selectedCat, setSelectedCat] = useState("all");
  const [search, setSearch] = useState("");
  const [catOpen, setCatOpen] = useState(false);
  const [catName, setCatName] = useState("");

  const [prodOpen, setProdOpen] = useState(false);
  const [editingProd, setEditingProd] = useState<ProductResponse | null>(null);
  const [loadingDetailId, setLoadingDetailId] = useState<string | null>(null);
  const [prodForm, setProdForm] = useState<{
    name: string;
    categoryId: string;
    description: string;
    ingredients: string;
    kind: "Drink" | "Food";
    caffeine: boolean;
    preparationMinutes: string;
    sizes: ApiSizeDraft[];
  }>({
    name: "",
    categoryId: "",
    description: "",
    ingredients: "",
    kind: "Drink",
    caffeine: false,
    preparationMinutes: "5",
    sizes: [{ id: null, name: "Regular", price: "65", isDefault: true }],
  });
  const [prodErr, setProdErr] = useState<string | null>(null);

  const anyErr = prodsQ.error ?? catsQ.error;
  const errMsg = !slug
    ? t("Active café slug is missing. Please sign in again.", "معرف المقهى غير متوفر. يرجى تسجيل الدخول مجددًا.")
    : anyErr instanceof ApiError
      ? anyErr.toUserMessage(lang)
      : anyErr
        ? t("Failed to load menu.", "تعذر تحميل القائمة.")
        : null;

  const apiProds = useMemo(() => prodsQ.data?.items ?? [], [prodsQ.data?.items]);
  const apiCats = useMemo(() => catsQ.data?.items ?? [], [catsQ.data?.items]);
  const catNameById = useMemo(() => new Map(apiCats.map((c) => [c.id, c.name])), [apiCats]);

  const filteredProds = useMemo(
    () =>
      apiProds.filter((p) => {
        if (selectedCat !== "all" && p.categoryId !== selectedCat) return false;
        if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
        return true;
      }),
    [apiProds, selectedCat, search],
  );

  const openCreateProduct = () => {
    setEditingProd(null);
    setProdForm({
      name: "",
      categoryId: apiCats[0]?.id ?? "",
      description: "",
      ingredients: "",
      kind: "Drink",
      caffeine: false,
      preparationMinutes: "5",
      sizes: [{ id: null, name: "Regular", price: "65", isDefault: true }],
    });
    setProdErr(null);
    setProdOpen(true);
  };

  const openEditProduct = async (id: string) => {
    if (!slug) return;
    setLoadingDetailId(id);
    try {
      const detail = await getMenuProductsById(slug, id);
      setEditingProd(detail);
      setProdForm({
        name: detail.name,
        categoryId: detail.categoryId,
        description: detail.description ?? "",
        ingredients: detail.ingredients ?? "",
        kind: detail.kind.toLowerCase() === "food" ? "Food" : "Drink",
        caffeine: Boolean(detail.caffeine),
        preparationMinutes: detail.preparationMinutes != null ? String(detail.preparationMinutes) : "",
        sizes: detail.sizes.length
          ? detail.sizes.map((s) => ({
              id: s.id,
              name: s.name,
              price: String(s.price),
              isDefault: Boolean(s.isDefault),
            }))
          : [{ id: null, name: "Regular", price: "0", isDefault: true }],
      });
      setProdErr(null);
      setProdOpen(true);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.toUserMessage(lang) : t("Failed to load product details.", "تعذر تحميل تفاصيل الصنف."));
    } finally {
      setLoadingDetailId(null);
    }
  };

  const toggleProductStatus = async (id: string, currentlyActive: boolean) => {
    if (!slug) return;
    setLoadingDetailId(id);
    try {
      const detail = await getMenuProductsById(slug, id);
      const body = { concurrencyToken: detail.concurrencyToken };
      if (currentlyActive) {
        await deactivateMut.mutateAsync({ id, body });
        toast.success(t("Product deactivated", "تم إيقاف الصنف"));
      } else {
        await reactivateMut.mutateAsync({ id, body });
        toast.success(t("Product reactivated", "تم إعادة تفعيل الصنف"));
      }
    } catch (err) {
      toast.error(err instanceof ApiError ? err.toUserMessage(lang) : t("Status update failed.", "تعذر تحديث حالة الصنف."));
    } finally {
      setLoadingDetailId(null);
    }
  };

  const setDefaultSize = (index: number) => {
    setProdForm((prev) => ({
      ...prev,
      sizes: prev.sizes.map((s, i) => ({ ...s, isDefault: i === index })),
    }));
  };

  return (
    <>
      <PageHeader
        title={t("Menu", "القائمة")}
        description={t("Live categories and products synced with CafeHub backend.", "التصنيفات والمنتجات المباشرة المتزامنة مع خادم CafeHub.")}
        actions={
          slug ? (
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="cream">
                <Link to="/owner/menu/import">
                  <ScanText />
                  {t("Import from photo", "استيراد من صورة")}
                </Link>
              </Button>
              <Button variant="outline" onClick={() => { setCatName(""); setCatOpen(true); }}>
                <FolderPlus />
                {t("Add category", "إضافة تصنيف")}
              </Button>
              <Button onClick={openCreateProduct} disabled={!apiCats.length}>
                <Plus />
                {t("Add product", "إضافة صنف")}
              </Button>
            </div>
          ) : undefined
        }
      />

      <ApiStatusBanner
        isLoading={prodsQ.isLoading || catsQ.isLoading}
        errorMessage={errMsg}
        onRetry={() => { void prodsQ.refetch(); void catsQ.refetch(); }}
      />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="surface-card h-fit p-3 lg:sticky lg:top-20">
          <p className="mb-2 px-2 text-sm font-bold">{t("Categories", "التصنيفات")}</p>
          <ul className="flex gap-1 overflow-x-auto lg:flex-col">
            <li>
              <CatBtn
                active={selectedCat === "all"}
                onClick={() => setSelectedCat("all")}
                label={t("All products", "كل الأصناف")}
                count={apiProds.length}
              />
            </li>
            {apiCats.map((c) => (
              <li key={c.id}>
                <CatBtn
                  active={selectedCat === c.id}
                  onClick={() => setSelectedCat(c.id)}
                  label={c.name}
                  count={apiProds.filter((p) => p.categoryId === c.id).length}
                />
              </li>
            ))}
          </ul>
        </aside>

        <section>
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder={t("Search products…", "ابحث عن صنف…")}
            className="mb-4 sm:max-w-xs"
          />
          {!prodsQ.isLoading && !prodsQ.isError && filteredProds.length === 0 ? (
            <EmptyState icon={UtensilsCrossed} title={t("No products found", "لا توجد منتجات")} />
          ) : (
            <div className="surface-card divide-y">
              {filteredProds.map((p) => {
                const isActive = String(p.status).toLowerCase() === "active";
                const isBusy = loadingDetailId === p.id;
                return (
                  <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
                    <div className="min-w-0">
                      <p className="font-semibold">{p.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {catNameById.get(p.categoryId) ?? ""} · {p.kind}
                        {p.caffeine ? ` · ${t("Caffeine", "كافيين")}` : ""}
                        {p.defaultSizePrice != null ? ` · ${money(Number(p.defaultSizePrice))}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={isActive ? "outline" : "warning"}>{p.status}</Badge>
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={isBusy}
                        onClick={() => void toggleProductStatus(p.id, isActive)}
                        aria-label={isActive ? t("Deactivate", "إيقاف") : t("Reactivate", "تفعيل")}
                      >
                        {isBusy ? <Loader2 className="animate-spin" /> : <Power />}
                        {isActive ? t("Deactivate", "إيقاف") : t("Reactivate", "تفعيل")}
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="outline"
                        disabled={isBusy}
                        onClick={() => void openEditProduct(p.id)}
                        aria-label={t("Edit", "تعديل")}
                      >
                        <Pencil />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Add Category Dialog */}
      <Dialog open={catOpen} onOpenChange={setCatOpen}>
        <DialogContent className="rounded-2xl sm:max-w-md">
          <DialogHeader><DialogTitle>{t("Add category", "إضافة تصنيف")}</DialogTitle></DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!catName.trim()) {
                toast.error(t("Enter category name.", "أدخل اسم التصنيف."));
                return;
              }
              createCatMut.mutate(
                { name: catName.trim(), sortOrder: apiCats.length + 1, parentId: null },
                {
                  onSuccess: () => { toast.success(t("Category created", "تم إنشاء التصنيف")); setCatOpen(false); },
                  onError: (err) => toast.error(err instanceof ApiError ? err.toUserMessage(lang) : t("Failed to create category.", "تعذر إنشاء التصنيف.")),
                },
              );
            }}
          >
            <Field label={t("Category name", "اسم التصنيف")} required>
              <Input value={catName} onChange={(e) => setCatName(e.target.value)} autoFocus />
            </Field>
            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" onClick={() => setCatOpen(false)}>{t("Cancel", "إلغاء")}</Button>
              <Button type="submit" disabled={createCatMut.isPending}>{createCatMut.isPending ? t("Saving…", "جارٍ الحفظ…") : t("Create", "إنشاء")}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Create / Edit Product Dialog */}
      <Dialog open={prodOpen} onOpenChange={setProdOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{editingProd ? t("Edit product", "تعديل الصنف") : t("Add product", "إضافة صنف")}</DialogTitle>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              setProdErr(null);
              const catId = prodForm.categoryId || apiCats[0]?.id || "";
              const cleanName = prodForm.name.trim();
              if (!cleanName || !catId) {
                setProdErr(t("Product name and category are required.", "اسم الصنف والتصنيف مطلوبان."));
                return;
              }
              const parsedSizes = prodForm.sizes.map((s) => ({
                id: s.id,
                name: s.name.trim(),
                price: Number(s.price),
                isDefault: s.isDefault,
              }));
              if (parsedSizes.length === 0 || parsedSizes.some((s) => !s.name || !Number.isFinite(s.price) || s.price < 0)) {
                setProdErr(t("Each size needs a name and a valid non-negative price.", "كل حجم يحتاج اسمًا وسعرًا صالحًا."));
                return;
              }
              if (!parsedSizes.some((s) => s.isDefault)) parsedSizes[0].isDefault = true;

              const prepRaw = prodForm.preparationMinutes.trim();
              const prepMinutes = prepRaw ? Number(prepRaw) : null;
              if (prepMinutes !== null && (!Number.isInteger(prepMinutes) || prepMinutes < 0)) {
                setProdErr(t("Preparation minutes must be a non-negative integer.", "مدة التحضير يجب أن تكون رقمًا صحيحًا غير سالب."));
                return;
              }

              const commonPayload = {
                categoryId: catId,
                name: cleanName,
                description: prodForm.description.trim() || null,
                ingredients: prodForm.ingredients.trim() || null,
                kind: prodForm.kind,
                caffeine: prodForm.caffeine,
                preparationMinutes: prepMinutes,
                sortOrder: editingProd ? Number(editingProd.sortOrder) : apiProds.length + 1,
                sizes: parsedSizes,
                addons: editingProd
                  ? editingProd.addons.map((a) => ({
                      id: a.id,
                      name: a.name,
                      price: Number(a.price),
                    }))
                  : [],
                tags: editingProd
                  ? editingProd.tags.map((tg) => ({ id: tg.id, tag: tg.tag }))
                  : [],
              };

              if (editingProd) {
                updateProdMut.mutate(
                  { id: editingProd.id, body: { ...commonPayload, concurrencyToken: editingProd.concurrencyToken } },
                  {
                    onSuccess: () => { toast.success(t("Product updated", "تم تحديث الصنف")); setProdOpen(false); },
                    onError: (err) => {
                      setProdErr(
                        firstFieldError(err, "name", "categoryId", "kind", "sizes") ??
                          (err instanceof ApiError ? err.toUserMessage(lang) : t("Failed to update product.", "تعذر تحديث الصنف.")),
                      );
                    },
                  },
                );
              } else {
                createProdMut.mutate(commonPayload, {
                  onSuccess: () => { toast.success(t("Product created", "تم إنشاء الصنف")); setProdOpen(false); },
                  onError: (err) => {
                    setProdErr(
                      firstFieldError(err, "name", "categoryId", "kind", "sizes") ??
                        (err instanceof ApiError ? err.toUserMessage(lang) : t("Failed to create product.", "تعذر إنشاء الصنف.")),
                    );
                  },
                });
              }
            }}
          >
            <Field label={t("Product name", "اسم الصنف")} required error={prodErr ?? undefined}>
              <Input value={prodForm.name} onChange={(e) => { setProdForm((x) => ({ ...x, name: e.target.value })); setProdErr(null); }} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t("Category", "التصنيف")} required>
                <Select value={prodForm.categoryId || apiCats[0]?.id || ""} onValueChange={(v) => setProdForm((x) => ({ ...x, categoryId: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{apiCats.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label={t("Kind", "النوع")} required>
                <Select value={prodForm.kind} onValueChange={(v) => setProdForm((x) => ({ ...x, kind: v as "Drink" | "Food" }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Drink">{t("Drink", "مشروب")}</SelectItem>
                    <SelectItem value="Food">{t("Food", "طعام")}</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t("Prep time (min)", "وقت التحضير (دقيقة)")}>
                <Input type="number" min={0} step={1} dir="ltr" value={prodForm.preparationMinutes} onChange={(e) => setProdForm((x) => ({ ...x, preparationMinutes: e.target.value }))} />
              </Field>
              <label className="mt-6 flex items-center justify-between rounded-xl border px-3 py-2 text-sm">
                <span>{t("Contains caffeine", "يحتوي على كافيين")}</span>
                <Switch checked={prodForm.caffeine} onCheckedChange={(v) => setProdForm((x) => ({ ...x, caffeine: v }))} />
              </label>
            </div>
            <Field label={t("Description", "الوصف")}>
              <Input value={prodForm.description} onChange={(e) => setProdForm((x) => ({ ...x, description: e.target.value }))} />
            </Field>
            <Field label={t("Ingredients", "المكونات")}>
              <Input value={prodForm.ingredients} onChange={(e) => setProdForm((x) => ({ ...x, ingredients: e.target.value }))} />
            </Field>

            <div className="space-y-2 rounded-xl border p-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">{t("Sizes & prices", "الأحجام والأسعار")}</p>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setProdForm((prev) => ({
                      ...prev,
                      sizes: [...prev.sizes, { id: null, name: "", price: "0", isDefault: false }],
                    }))
                  }
                >
                  <Plus className="size-3.5" />
                  {t("Add size", "إضافة حجم")}
                </Button>
              </div>
              {prodForm.sizes.map((s, idx) => (
                <div key={idx} className="grid grid-cols-[1fr_100px_auto_auto] items-center gap-2">
                  <Input
                    placeholder={t("Size name", "اسم الحجم")}
                    value={s.name}
                    onChange={(e) =>
                      setProdForm((prev) => ({
                        ...prev,
                        sizes: prev.sizes.map((row, i) => (i === idx ? { ...row, name: e.target.value } : row)),
                      }))
                    }
                  />
                  <Input
                    type="number"
                    min={0}
                    step="any"
                    dir="ltr"
                    placeholder="0"
                    value={s.price}
                    onChange={(e) =>
                      setProdForm((prev) => ({
                        ...prev,
                        sizes: prev.sizes.map((row, i) => (i === idx ? { ...row, price: e.target.value } : row)),
                      }))
                    }
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant={s.isDefault ? "secondary" : "ghost"}
                    onClick={() => setDefaultSize(idx)}
                  >
                    {t("Default", "افتراضي")}
                  </Button>
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    disabled={prodForm.sizes.length <= 1}
                    onClick={() =>
                      setProdForm((prev) => {
                        const next = prev.sizes.filter((_, i) => i !== idx);
                        if (next.length && !next.some((x) => x.isDefault)) next[0].isDefault = true;
                        return { ...prev, sizes: next };
                      })
                    }
                    aria-label={t("Remove size", "حذف الحجم")}
                  >
                    <Trash2 />
                  </Button>
                </div>
              ))}
            </div>

            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" onClick={() => setProdOpen(false)}>{t("Cancel", "إلغاء")}</Button>
              <Button type="submit" disabled={createProdMut.isPending || updateProdMut.isPending}>
                {createProdMut.isPending || updateProdMut.isPending ? t("Saving…", "جارٍ الحفظ…") : editingProd ? t("Save changes", "حفظ التغييرات") : t("Create", "إنشاء")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

function DemoOwnerMenu() {
  const { t, L, money, num } = useI18n();
  const { data, cafe, branches, branchId } = useOwnerScope();
  const cats = useMemo(() => data.categories.filter((c) => c.cafeId === cafe.id).sort((a, b) => a.sort - b.sort), [data.categories, cafe.id]);
  const ordered = useMemo(() => cats.filter((c) => !c.parentId).flatMap((c) => [c, ...cats.filter((s) => s.parentId === c.id)]), [cats]);
  const products = data.products.filter((p) => p.cafeId === cafe.id);
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const [state, setState] = useState("all");
  const [edit, setEdit] = useState<{ p: Product | null; isNew: boolean } | null>(null);
  const [catEdit, setCatEdit] = useState<Category | null>(null);
  const [catDel, setCatDel] = useState<Category | null>(null);
  const previewBranch = branchId ?? branches[0]?.id;
  const previewTable = data.tables.find((x) => x.branchId === previewBranch && x.active);

  const inCat = (p: Product) => cat === "all" || p.categoryId === cat || cats.find((c) => c.id === p.categoryId)?.parentId === cat;
  const list = products
    .filter(inCat)
    .filter((p) => state === "all" || (state === "active" ? p.active : state === "inactive" ? !p.active : branches.some((b) => p.availability[b.id] === false)))
    .filter((p) => !q || `${p.name.en} ${p.name.ar}`.toLowerCase().includes(q.toLowerCase()));
  const drafts = products.filter((p) => !p.active && p.tags.includes("new")).length;

  return (
    <>
      <PageHeader
        title={t("Menu", "القائمة")}
        description={t(`${num(products.length)} products in ${num(cats.length)} categories. Changes reflect immediately in the guest menu.`, `${num(products.length)} صنف في ${num(cats.length)} تصنيف. التعديلات تظهر فورًا في قائمة الضيف.`)}
        actions={
          <>
            {previewTable && <Button asChild variant="outline"><Link to="/t/$tableId" params={{ tableId: previewTable.id }} target="_blank"><Eye />{t("Preview guest menu", "معاينة قائمة الضيف")}</Link></Button>}
            <Button asChild variant="cream"><Link to="/owner/menu/import"><ScanText />{t("Import from photo", "استيراد من صورة")}</Link></Button>
            <Button onClick={() => setEdit({ p: null, isNew: true })} disabled={!cats.length}><Plus />{t("New product", "صنف جديد")}</Button>
          </>
        }
      />
      {drafts > 0 && (
        <div className="row-in mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-warning/40 bg-warning-soft p-4 text-sm">
          <ScanText className="size-5 text-warning" />
          <p className="flex-1">{t(`${drafts} imported item(s) are inactive drafts. Review and activate them to publish.`, `${drafts} صنف مستورد كمسودة غير مفعلة. راجعها وفعّلها للنشر.`)}</p>
          <Button size="sm" variant="outline" onClick={() => setState("inactive")}>{t("Show drafts", "عرض المسودات")}</Button>
        </div>
      )}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="surface-card h-fit p-3 lg:sticky lg:top-20">
          <div className="mb-2 flex items-center justify-between px-2"><p className="text-sm font-bold">{t("Categories", "التصنيفات")}</p><Button size="icon-sm" variant="ghost" aria-label={t("Add category", "إضافة تصنيف")} onClick={() => setCatEdit({ id: uid("cat"), cafeId: cafe.id, name: { en: "", ar: "" }, parentId: null, sort: cats.length + 1, icon: "coffee" })}><FolderPlus /></Button></div>
          <ul className="flex gap-1 overflow-x-auto lg:flex-col">
            <li><CatBtn active={cat === "all"} onClick={() => setCat("all")} label={t("All products", "كل الأصناف")} count={products.length} /></li>
            {ordered.map((c) => (
              <li key={c.id} className={cn("group flex items-center", c.parentId && "lg:ps-4")}>
                <CatBtn active={cat === c.id} onClick={() => setCat(c.id)} label={L(c.name)} count={products.filter((p) => p.categoryId === c.id).length} />
                <button className="hidden size-7 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-muted group-hover:grid group-focus-within:grid" onClick={() => setCatEdit(c)} aria-label={t("Edit category", "تعديل التصنيف")}><Pencil className="size-3.5" /></button>
              </li>
            ))}
          </ul>
        </aside>
        <section>
          <div className="mb-4 flex flex-col gap-2 sm:flex-row">
            <SearchInput value={q} onChange={setQ} placeholder={t("Search products…", "ابحث عن صنف…")} className="sm:max-w-xs" />
            <Select value={state} onValueChange={setState}><SelectTrigger className="sm:w-52"><SelectValue /></SelectTrigger><SelectContent>
              <SelectItem value="all">{t("All products", "كل الأصناف")}</SelectItem><SelectItem value="active">{t("Active", "مفعّل")}</SelectItem><SelectItem value="inactive">{t("Inactive / drafts", "غير مفعّل / مسودات")}</SelectItem><SelectItem value="unavailable">{t("Unavailable in a branch", "غير متاح في فرع")}</SelectItem>
            </SelectContent></Select>
          </div>
          {list.length === 0 ? (
            <EmptyState icon={UtensilsCrossed} title={products.length ? t("No products match", "لا توجد أصناف مطابقة") : t("Your menu is empty", "قائمتك فارغة")} description={products.length ? t("Try another search or category.", "جرب بحثًا أو تصنيفًا آخر.") : t("Add products manually or import them from a menu photo.", "أضف الأصناف يدويًا أو استوردها من صورة القائمة.")} action={<Button onClick={() => setEdit({ p: null, isNew: true })} disabled={!cats.length}><Plus />{t("New product", "صنف جديد")}</Button>} />
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
              {list.map((p, i) => {
                const img = productImage(p.image);
                return (
                  <li key={p.id} className={cn("row-in surface-card overflow-hidden", !p.active && "opacity-80")} style={{ animationDelay: `${Math.min(i, 12) * 30}ms` }}>
                    <div className="flex gap-3 p-4">
                      <div className="size-20 shrink-0 overflow-hidden rounded-xl bg-muted">{img ? <img src={img} alt={L(p.name)} loading="lazy" decoding="async" onError={(e) => { e.currentTarget.style.display = "none"; }} className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-muted-foreground"><ImageOff className="size-5" /></div>}</div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2"><p className="font-bold leading-snug">{L(p.name)}</p><button onClick={() => setEdit({ p, isNew: false })} className="press grid size-8 shrink-0 place-items-center rounded-lg hover:bg-muted" aria-label={t("Edit", "تعديل")}><Pencil className="size-4" /></button></div>
                        <p className="text-xs text-muted-foreground">{L(cats.find((c) => c.id === p.categoryId)?.name)} · {p.station === "bar" ? t("Bar", "البار") : t("Kitchen", "المطبخ")}</p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <span className="num font-bold text-secondary">{money(p.price)}</span>
                          {!p.active && <Badge variant="warning">{p.tags.includes("new") ? t("Draft", "مسودة") : t("Inactive", "غير مفعّل")}</Badge>}
                          {p.variants.length > 0 && <Badge variant="muted">{p.variants.length} {t("sizes", "أحجام")}</Badge>}
                          {p.addOns.length > 0 && <Badge variant="muted">{p.addOns.length} {t("add-ons", "إضافات")}</Badge>}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t bg-tint/60 px-4 py-2.5">
                      <label className="flex items-center gap-2 text-xs font-semibold"><Switch checked={p.active} onCheckedChange={(v) => { demo.upsert("products", { ...p, active: v, tags: v ? p.tags.filter((x) => x !== "new") : p.tags }, v ? { en: "Activated product", ar: "تفعيل صنف" } : { en: "Deactivated product", ar: "إيقاف صنف" }); toast.success(v ? t("Published to guest menu", "تم النشر في قائمة الضيف") : t("Hidden from guest menu", "تم الإخفاء من قائمة الضيف")); }} aria-label={t("Active", "مفعّل")} />{t("Active", "مفعّل")}</label>
                      {branches.map((b) => (
                        <label key={b.id} className="flex items-center gap-1.5 text-xs text-muted-foreground"><Switch className="scale-75" checked={p.availability[b.id] !== false} onCheckedChange={(v) => { demo.setAvailability(p.id, b.id, v); toast(v ? t(`Available at ${b.name.en}`, `متاح في ${b.name.ar}`) : t(`Marked unavailable at ${b.name.en}`, `غير متاح في ${b.name.ar}`)); }} />{L(b.name)}</label>
                      ))}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
      <ProductEditor open={!!edit} onOpenChange={(o) => !o && setEdit(null)} product={edit?.p ?? null} isNew={!!edit?.isNew} cafeId={cafe.id} categories={ordered} branches={branches} />
      <CategoryDialog cat={catEdit} cats={cats.filter((c) => !c.parentId)} onClose={() => setCatEdit(null)} onDelete={(c) => { setCatEdit(null); setCatDel(c); }} isNew={!!catEdit && !cats.some((c) => c.id === catEdit.id)} />
      <ConfirmDialog open={!!catDel} onOpenChange={(o) => !o && setCatDel(null)} destructive title={t("Delete this category?", "حذف هذا التصنيف؟")}
        description={catDel && products.some((p) => p.categoryId === catDel.id) ? t("This category still has products. Move or delete them first.", "هذا التصنيف يحتوي على أصناف. انقلها أو احذفها أولًا.") : t("This cannot be undone.", "لا يمكن التراجع.")}
        confirmLabel={t("Delete", "حذف")}
        onConfirm={() => { if (!catDel) return; if (products.some((p) => p.categoryId === catDel.id) || cats.some((c) => c.parentId === catDel.id)) { toast.error(t("Category isn't empty", "التصنيف غير فارغ")); return; } demo.remove("categories", catDel.id, { en: "Deleted category", ar: "حذف تصنيف" }); if (cat === catDel.id) setCat("all"); toast(t("Category deleted", "تم حذف التصنيف")); }} />
    </>
  );
}

function CatBtn({ active, onClick, label, count }: { active: boolean; onClick: () => void; label: string; count: number }) {
  return (
    <button onClick={onClick} className={cn("press flex w-full shrink-0 items-center justify-between gap-3 whitespace-nowrap rounded-xl px-3 py-2 text-sm transition-colors", active ? "bg-primary text-primary-foreground" : "hover:bg-muted")}>
      <span className="truncate">{label}</span><span className={cn("num text-xs", active ? "opacity-80" : "text-muted-foreground")}>{count}</span>
    </button>
  );
}

function CategoryDialog({ cat, cats, onClose, onDelete, isNew }: { cat: Category | null; cats: Category[]; onClose: () => void; onDelete: (c: Category) => void; isNew: boolean }) {
  const { t, L } = useI18n();
  const [c, setC] = useState<Category | null>(cat);
  const [err, setErr] = useState("");
  if (cat && c?.id !== cat.id) { setC(cat); setErr(""); }
  return (
    <Dialog open={!!cat} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="rounded-2xl">
        <DialogHeader className="text-start"><DialogTitle>{isNew ? t("New category", "تصنيف جديد") : t("Edit category", "تعديل التصنيف")}</DialogTitle></DialogHeader>
        {c && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t("Name (English)", "الاسم (إنجليزي)")} required error={err}><Input dir="ltr" value={c.name.en} onChange={(e) => { setC({ ...c, name: { ...c.name, en: e.target.value } }); setErr(""); }} /></Field>
              <Field label={t("Name (Arabic)", "الاسم (عربي)")} required><Input dir="rtl" value={c.name.ar} onChange={(e) => { setC({ ...c, name: { ...c.name, ar: e.target.value } }); setErr(""); }} /></Field>
            </div>
            <Field label={t("Parent category (optional)", "التصنيف الرئيسي (اختياري)")}>
              <Select value={c.parentId ?? "none"} onValueChange={(v) => setC({ ...c, parentId: v === "none" ? null : v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">{t("None — top level", "بدون — مستوى رئيسي")}</SelectItem>{cats.filter((x) => x.id !== c.id).map((x) => <SelectItem key={x.id} value={x.id}>{L(x.name)}</SelectItem>)}</SelectContent></Select>
            </Field>
          </div>
        )}
        <DialogFooter className="gap-2 sm:justify-between">
          {!isNew && c ? <Button variant="ghost" className="text-destructive" onClick={() => onDelete(c)}><Trash2 />{t("Delete", "حذف")}</Button> : <span />}
          <div className="flex gap-2"><Button variant="outline" onClick={onClose}>{t("Cancel", "إلغاء")}</Button><Button onClick={() => { if (!c) return; if (!c.name.en.trim() || !c.name.ar.trim()) { setErr(t("Both names are required.", "الاسمان مطلوبان.")); return; } demo.upsert("categories", c, isNew ? { en: "Created category", ar: "إضافة تصنيف" } : { en: "Updated category", ar: "تعديل تصنيف" }); toast.success(t("Category saved", "تم حفظ التصنيف")); onClose(); }}>{t("Save", "حفظ")}</Button></div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
