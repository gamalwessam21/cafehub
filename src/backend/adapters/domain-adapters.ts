import type {
  GuestMenuItemResponse,
  GuestOrderStatus,
  OnboardingRequestListItem,
  OrderFeedItem,
  PlanResponse,
} from "../contracts/swagger.types";

/** Unified UI-safe onboarding summary model shared by Demo and API modes. */
export interface UnifiedOnboardingItem {
  id: string;
  cafeName: string;
  ownerName: string;
  email: string;
  tenantSlug: string;
  state: string;
  createdAt: string;
  source: "demo" | "api";
}

export function adaptApiOnboardingItem(dto: OnboardingRequestListItem): UnifiedOnboardingItem {
  return {
    id: dto.requestId,
    cafeName: dto.cafeName,
    ownerName: dto.ownerFullName,
    email: dto.ownerEmail,
    tenantSlug: dto.tenantSlug,
    state: String(dto.state),
    createdAt: dto.createdAt,
    source: "api",
  };
}

/** Unified UI-safe subscription plan model. */
export interface UnifiedPlanSummary {
  id: string;
  key: string;
  name: string;
  isSelectable: boolean;
  latestPrice: number | null;
  currency: string;
  period: string | null;
  source: "demo" | "api";
}

export function adaptApiPlan(dto: PlanResponse): UnifiedPlanSummary {
  const latest = dto.versions?.[dto.versions.length - 1];
  return {
    id: dto.id,
    key: dto.key,
    name: dto.name,
    isSelectable: dto.isSelectable,
    latestPrice: latest ? Number(latest.price) : null,
    currency: latest?.currency ?? "EGP",
    period: latest?.period ?? null,
    source: "api",
  };
}

/** Unified UI-safe order feed item. */
export interface UnifiedOrderFeedItem {
  id: string;
  number: string;
  tableNumber: string | null;
  serviceType: string;
  status: string;
  customerName: string;
  submittedAt: string;
  totalAmount: number;
  items: { productName: string; sizeName: string; quantity: number; addonNames: string[] }[];
  source: "demo" | "api";
}

export function adaptApiOrderFeedItem(dto: OrderFeedItem): UnifiedOrderFeedItem {
  return {
    id: dto.id,
    number: String(dto.orderNumber),
    tableNumber: dto.tableNumber != null ? String(dto.tableNumber) : null,
    serviceType: dto.serviceType,
    status: dto.status,
    customerName: dto.guestDisplayName,
    submittedAt: dto.submittedAt,
    totalAmount: Number(dto.totalAmount ?? 0),
    items: (dto.items ?? []).map((line) => ({
      productName: line.productName,
      sizeName: line.sizeName,
      quantity: Number(line.quantity ?? 0),
      addonNames: line.addonNames ?? [],
    })),
    source: "api",
  };
}

/** Unified UI-safe guest menu item. */
export interface UnifiedGuestProduct {
  id: string;
  categoryId: string;
  categoryName: string;
  name: string;
  description: string;
  price: number;
  sizes: { id: string; name: string; price: number; isDefault: boolean }[];
  addons: { id: string; name: string; price: number }[];
  tags: string[];
}

export function adaptApiGuestProduct(dto: GuestMenuItemResponse): UnifiedGuestProduct {
  const defaultSize = dto.sizes.find((s) => s.isDefault) ?? dto.sizes[0];
  return {
    id: dto.id,
    categoryId: dto.parentCategoryId ?? dto.categoryId,
    categoryName: dto.parentCategoryName ?? dto.categoryName,
    name: dto.name,
    description: dto.description ?? "",
    price: defaultSize ? Number(defaultSize.price) : 0,
    sizes: dto.sizes.map((s) => ({
      id: s.id,
      name: s.name,
      price: Number(s.price),
      isDefault: s.isDefault,
    })),
    addons: dto.addons.map((a) => ({
      id: a.id,
      name: a.name,
      price: Number(a.price),
    })),
    tags: dto.tags ?? [],
  };
}

export function adaptApiGuestOrder(dto: GuestOrderStatus) {
  return {
    orderNumber: String(dto.orderNumber),
    status: dto.status,
    rejectionReason: dto.rejectionReason,
    tableNumber: dto.tableNumber != null ? String(dto.tableNumber) : null,
    serviceType: dto.serviceType,
    submittedAt: dto.submittedAt,
    total: Number(dto.totalAmount),
    billReference: dto.billReference ?? null,
    items: (dto.items ?? []).map((item, idx) => ({
      id: `${idx}-${item.productName}`,
      name: item.productName,
      sizeName: item.sizeName,
      qty: Number(item.quantity),
      addonNames: item.addonNames ?? [],
    })),
  };
}
