/**
 * Auto-generated TypeScript contracts from CafeHub.WebApi OpenAPI 3.1.1 (swaggerr.json).
 * Do not invent fields or alter backend nullability.
 */

export interface AddTableRequest {
  label: string | null;
}

export interface AddTablesBulkRequest {
  count: number | string;
}

export interface AdminTokenResponse {
  accessToken: string;
  accessTokenExpiresAt: string;
  refreshToken: string;
  refreshTokenExpiresAt: string;
}

export interface ApprovalResponse {
  requestId: string;
  tenantId: string;
  state: string;
}

export interface AssignRefundRequestRequest {
  assignedUserId: string;
}

export interface AssignRefundRequestResult {
  refundRequestId: string;
  assignedUserId: string;
  status: string;
}

export interface AssistedOrderResponse {
  orderNumber: number | string;
  publicReference: string;
  status: string;
  totalAmount: number | string;
}

export interface AttendanceDeviceCodeResponse {
  branchId: string;
  staffId: string;
  deviceCode: string;
}

export interface AttendanceDeviceCreatedResponse {
  id: string;
  branchId: string;
  name: string;
  status: string;
  createdAt: string;
  key: string;
}

export interface AttendanceDeviceEventOutcome {
  eventId: string;
  outcome: string;
  recordId: string | null;
  reason: string | null;
}

export interface AttendanceDeviceEventRequest {
  eventId: string | null;
  code: string | null;
  occurredAt: string;
  direction: string | null;
}

export interface AttendanceDeviceEventsRequest {
  events: (AttendanceDeviceEventRequest)[] | null;
}

export interface AttendanceDeviceEventsResponse {
  outcomes: (AttendanceDeviceEventOutcome)[];
}

export interface AttendanceDeviceReprocessResponse {
  processed: number | string;
  unmatched: number | string;
  rejected: number | string;
}

export interface AttendanceDeviceResponse {
  id: string;
  branchId: string;
  name: string;
  status: string;
  lastSeenAt: string | null;
  createdAt: string;
}

export interface AttendanceDeviceScopeRequest {
  branchId: string;
}

export interface AttendanceHistoryItem {
  id: string;
  staffId: string;
  staffName: string;
  branchId: string;
  branchName: string;
  checkInAt: string;
  checkOutAt: string | null;
  checkInSessionId: string | null;
  checkOutSessionId: string | null;
  source: string;
}

export interface AttendanceQrSessionResponse {
  branchId: string;
  token: string;
  validFrom: string;
  validTo: string;
}

export interface AttendanceScanRequest {
  token: string;
}

export interface AttendanceScanResponse {
  recordId: string;
  status: string;
  branchId: string;
  at: string;
}

export interface AttendanceSettingsResponse {
  mode: string;
  concurrencyToken: string;
}

export interface AttendanceUnmatchedEventResponse {
  id: string;
  deviceId: string;
  deviceName: string;
  deviceCode: string;
  occurredAt: string;
  direction: string | null;
  receivedAt: string;
}

export interface BillDetail {
  id: string;
  branchId: string;
  tableId: string | null;
  status: string;
  publicReference: string;
  openedAt: string;
  closedAt: string | null;
  closeReason: string | null;
  totalAmount: number | string;
  paidAmount: number | string;
  remainingAmount: number | string;
  settlementType: string | null;
  groups: (BillGuestGroup)[];
  receiptId?: string | null;
}

export interface BillGuestGroup {
  guestDisplayName: string;
  totalAmount: number | string;
  paidAmount: number | string;
  remainingAmount: number | string;
  orders: (BillOrderView)[];
}

export interface BillListItem {
  id: string;
  branchId: string;
  tableId: string | null;
  tableNumber: number | string | null;
  status: string;
  publicReference: string;
  openedAt: string;
  closedAt: string | null;
  totalAmount: number | string;
  paidAmount: number | string;
  remainingAmount: number | string;
}

export interface BillOrderView {
  id: string;
  orderNumber: number | string;
  totalAmount: number | string;
  paidAmount: number | string;
  submittedAt: string;
}

export type BillStatus = number;

export interface BranchLifecycleRequest {
  concurrencyToken: string;
}

export type BranchLifecycleStatus = number;

export interface BranchProductAvailabilityItem {
  productId: string;
  name: string;
  categoryId: string;
  available: boolean;
  reason: string | null;
}

export interface BranchProductAvailabilityResponse {
  branchId: string;
  productId: string;
  available: boolean;
  reason: string;
  updatedAt: string;
}

export interface BranchResponse {
  id: string;
  name: string;
  lifecycleStatus: string;
  address: string | null;
  contactPhone: string | null;
  openingHoursSummary: string | null;
  createdAt: string;
  updatedAt: string;
  concurrencyToken: string;
}

export type BranchTableStatus = number;

export interface CafeProfileResponse {
  cafeName: string;
  logoMediaReference: string | null;
  primaryColor: string | null;
  secondaryColor: string | null;
  accentColor: string | null;
  contactPhone: string | null;
  contactEmail: string | null;
  contactAddress: string | null;
  timezone: string;
  currency: string;
  concurrencyToken: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface ChangeRefundRequestStatusRequest {
  status: string | null;
  note: string | null;
}

export interface ChangeRefundRequestStatusResult {
  refundRequestId: string;
  status: string;
  resolutionNote: string | null;
  decidedAt: string | null;
}

export interface CloseBillRequest {
  reason: string | null;
}

export interface ConfirmCashPaymentRequest {
  amount: number | string;
  orderId: string | null;
}

export interface ConfirmCashPaymentResult {
  paymentId: string;
  amount: number | string;
  method: string;
  status: string;
  orderId: string | null;
  billPaidAmount: number | string;
  billRemainingAmount: number | string;
  confirmedAt: string;
}

export interface ConfirmPaymentRequest {
  amount: number | string | null;
}

export interface ConfirmPaymentResult {
  paymentId: string;
  status: string;
  amount: number | string;
  claimedAmount: number | string;
  billPaidAmount: number | string;
  billRemainingAmount: number | string;
  confirmedAt: string;
}

export interface ConnectorFailureRequest {
  errorCode: string | null;
}

export interface CreateAttendanceDeviceRequest {
  branchId: string;
  name: string | null;
}

export interface CreateBranchRequest {
  name: string;
  address: string | null;
  contactPhone: string | null;
  openingHoursSummary: string | null;
}

export interface CreateInventoryItemRequest {
  name: string | null;
  unit: string | null;
  lowStockThreshold: number | string;
  tracksExpiry: boolean;
  nearExpiryDays: number | string | null;
}

export interface CreateMenuCategoryRequest {
  name: string;
  sortOrder: number | string;
  parentId?: string | null;
}

export interface CreatePlanCommand {
  key: string;
  name: string;
  isSelectable: boolean;
}

export interface CreatePlanVersionCommand {
  planId: string;
  price: number | string;
  currency: string;
  period: string;
  entitlements: (PlanEntitlementRequest)[];
}

export interface CreatePrintConnectorRequest {
  name: string | null;
}

export interface CreateProductAddonRequest {
  id: string | null;
  name: string;
  price: number | string;
}

export interface CreateProductRequest {
  categoryId: string;
  name: string;
  description: string | null;
  ingredients: string | null;
  kind: string;
  caffeine: boolean;
  preparationMinutes: number | string | null;
  sortOrder: number | string;
  sizes: (CreateProductSizeRequest)[];
  addons: (CreateProductAddonRequest)[];
  tags: (ProductTagInput)[];
}

export interface CreateProductSizeRequest {
  id: string | null;
  name: string;
  price: number | string;
  isDefault: boolean;
}

export interface CreateStaffRequest {
  fullName: string;
  email: string;
  phoneNumber: string | null;
  branchId: string;
  password: string;
}

export interface CreateStationRequest {
  name: string;
  sortOrder: number | string;
}

export interface CreateTenantRole {
  name: string | null;
  permissionCodes: (string)[] | null;
}

export interface CreateWifiPackageRequest {
  name: string | null;
  durationMinutes: number | string;
  speedMbps: number | string | null;
  dataMode: string | null;
  quotaMb: number | string | null;
  price: number | string;
  sortOrder: number | string;
}

export interface CurrentAdminResponse {
  id: string;
  email: string;
  roles: (string)[];
}

export interface DashboardBestSeller {
  productId: string;
  name: string;
  quantity: number | string;
  sales: number | string;
}

export interface DashboardLeakageContributor {
  id: string;
  total: number | string;
  occurredAt: string;
}

export interface DashboardLeakageResponse {
  notice: string;
  definitions: (DashboardMetricDefinition)[];
  signals: (DashboardLeakageSignal)[];
}

export interface DashboardLeakageSignal {
  key: string;
  count: number | string;
  value: number | string;
  contributorPage: number | string;
  hasMoreContributors: boolean;
  contributors: (DashboardLeakageContributor)[];
}

export interface DashboardLeakageSummary {
  signalCount: number | string;
}

export interface DashboardMetricDefinition {
  key: string;
  label: string;
  formula: string;
  includes: (string)[];
  excludes: (string)[];
}

export interface DashboardMetricResponse {
  definition: DashboardMetricDefinition;
  value: unknown;
}

export interface DashboardNearExpiryItem {
  itemId: string;
  itemName: string;
  branchId: string;
  batchId: string;
  expiryDate: string;
}

export interface DashboardOverviewMetrics {
  sales: number | string;
  collected: number | string;
  orders: number | string;
  averageOrderValue: number | string | null;
  paymentSplit: DashboardPaymentSplit;
  bestSellersByQuantity: (DashboardBestSeller)[];
  bestSellersBySales: (DashboardBestSeller)[];
  peakHours: (DashboardPeakHour)[];
  wifiAttachRate: DashboardWifiAttachRate;
  nearExpiryItems: (DashboardNearExpiryItem)[];
}

export interface DashboardPaymentSplit {
  cash: number | string;
  online: number | string;
}

export interface DashboardPeakHour {
  hour: number | string;
  orders: number | string;
}

export interface DashboardResponse {
  metricDefinitions: (DashboardMetricDefinition)[];
  metrics: DashboardOverviewMetrics;
  leakage: DashboardLeakageSummary;
}

export interface DashboardWifiAttachRate {
  rate: number | string | null;
  reason: string | null;
}

export interface GuestBannerResponse {
  title: string;
  text: string;
  imagePath: string;
}

export interface GuestBranding {
  name: string;
  logoMediaReference: string | null;
  primaryColor: string | null;
  secondaryColor: string | null;
  accentColor: string | null;
  contactPhone: string | null;
  contactEmail: string | null;
  contactAddress: string | null;
}

export interface GuestMenuAddonResponse {
  id: string;
  name: string;
  price: number | string;
}

export interface GuestMenuItemResponse {
  id: string;
  name: string;
  description: string | null;
  kind: string;
  caffeine: boolean;
  preparationMinutes: number | string | null;
  categoryId: string;
  categoryName: string;
  parentCategoryId: string | null;
  parentCategoryName: string | null;
  sizes: (GuestMenuSizeResponse)[];
  addons: (GuestMenuAddonResponse)[];
  tags: (string)[];
}

export interface GuestMenuSizeResponse {
  id: string;
  name: string;
  price: number | string;
  isDefault: boolean;
}

export interface GuestMuteListItem {
  id: string;
  orderId: string;
  orderNumber: number | string;
  reason: string;
  mutedByUserId: string;
  mutedByName: string;
  createdAt: string;
  expiresAt: string;
  liftedAt: string | null;
  liftedByUserId: string | null;
  liftedByName: string | null;
  deviceReference: string | null;
  isActive: boolean;
}

export interface GuestMuteResponse {
  id: string;
  orderId: string;
  orderNumber: number | string;
  reason: string;
  createdAt: string;
  expiresAt: string;
  liftedAt: string | null;
  mutedByUserId: string;
  mutedByName: string | null;
  liftedByName: string | null;
}

export interface GuestMuteSummaryEntry {
  userId: string;
  fullName: string;
  muteCount: number | string;
  liftedEarlyCount: number | string;
}

export interface GuestOrderResponse {
  orderNumber: number | string;
  publicReference: string;
  status: string;
  totalAmount: number | string;
  responseDeadline: string;
}

export interface GuestOrderStatus {
  orderNumber: number | string;
  status: string;
  rejectionReason: string | null;
  tableNumber: number | string | null;
  serviceType: string;
  submittedAt: string;
  responseDeadline: string;
  totalAmount: number | string;
  items: (GuestOrderStatusLine)[];
  billReference?: string | null;
}

export interface GuestOrderStatusLine {
  productName: string;
  sizeName: string;
  quantity: number | string;
  addonNames: (string)[];
  wifiDurationMinutes?: number | string | null;
  wifiSpeedMbps?: number | string | null;
  wifiCode?: string | null;
  wifiCodePending?: boolean;
}

export interface GuestPaymentOptionsResponse {
  onlineEnabled: boolean;
  methodLabel: string;
  paymentLink: string | null;
  paymentAddress: string | null;
  displayName: string | null;
}

export interface GuestQrContext {
  cafeName: string;
  branchId: string;
  branchName: string;
  tableId: string;
  tableNumber: number | string;
  branding: GuestBranding;
}

export interface GuestRefundablePayment {
  paymentId: string;
  method: string;
  amount: number | string;
  confirmedAt: string;
}

export interface GuestRefundRequestStatus {
  publicReference: string;
  status: string;
  resolutionNote: string | null;
}

export interface GuestWifiInfo {
  policy: string;
  network: unknown | null | GuestWifiNetwork;
  packages: (GuestWifiPackage)[];
}

export interface GuestWifiNetwork {
  ssid: string;
  security: string;
  password: string | null;
}

export interface GuestWifiPackage {
  name: string;
  durationMinutes: number | string;
  speedMbps: number | string | null;
  dataMode: string;
  quotaMb: number | string | null;
  price: number | string;
}

export type IFormFile = Blob | File;

export interface ImportWifiVouchersRequest {
  codes: (string)[] | null;
}

export interface InsightsCard {
  title: string;
  evidence: (InsightsEvidence)[];
  recommendation: string;
  confidence: number | string;
}

export interface InsightsEvidence {
  key: string;
  value: number | string;
}

export interface InsightsResponse {
  source: string;
  generatedAt: string;
  cards: (InsightsCard)[];
  reason: string | null;
}

export type InventoryAlertKind = number;

export interface InventoryAlertResponse {
  id: string;
  itemId: string;
  itemName: string;
  branchId: string;
  batchId: string | null;
  kind: string;
  state: string;
  quantity: number | string | null;
  expiryDate: string | null;
  raisedAt: string;
  resolvedAt: string | null;
  notifiedAt: string | null;
}

export type InventoryAlertState = number;

export interface InventoryBatchResponse {
  id: string;
  itemId: string;
  branchId: string;
  receivedQuantity: number | string;
  remainingQuantity: number | string;
  receivedDate: string;
  expiryDate: string | null;
  receivedByUserId: string;
}

export interface InventoryItemLifecycleRequest {
  concurrencyToken: string;
}

export interface InventoryItemResponse {
  id: string;
  name: string;
  unit: string;
  lowStockThreshold: number | string;
  tracksExpiry: boolean;
  nearExpiryDays: number | string;
  status: string;
  concurrencyToken: string;
}

export type InventoryItemStatus = number;

export interface IssuedWifiItem {
  packageId: string;
  packageName: string;
  durationMinutes: number | string;
  speedMbps: number | string | null;
  orderNumber: number | string;
  orderReference: string;
  issuedAt: string | null;
  code: string | null;
  status: string;
}

export type IssuedWifiStatus = number;

export interface LoginAdminCommand {
  email: string;
  password: string;
}

export interface LoginTenantUserCommand {
  email: string;
  password: string;
}

export interface LogoutAdminCommand {
  refreshToken: string;
}

export interface LogoutTenantUserCommand {
  refreshToken: string;
}

export interface MapAttendanceDeviceCodeRequest {
  branchId: string;
  staffId: string;
  deviceCode: string | null;
}

export interface MenuCategoryLifecycleRequest {
  concurrencyToken: string;
}

export interface MenuCategoryResponse {
  id: string;
  parentId: string | null;
  name: string;
  sortOrder: number | string;
  status: string;
  concurrencyToken: string;
}

export interface MenuCategoryTreeNodeResponse {
  children: (MenuCategoryResponse)[];
  id: string;
  parentId: string | null;
  name: string;
  sortOrder: number | string;
  status: string;
  concurrencyToken: string;
}

export interface MenuImportDraftItemResponse {
  id: string;
  categoryName: string | null;
  parentCategoryName: string | null;
  productName: string | null;
  sizeName: string | null;
  price: number | string | null;
  status: string;
  validationErrors: (string)[];
}

export interface MenuImportSessionResponse {
  id: string;
  status: string;
  failureCode: string | null;
  createdBy: string;
  appliedBy: string | null;
  appliedAt: string | null;
  createdCategoryCount: number | string;
  createdProductCount: number | string;
  createdAt: string;
  updatedAt: string;
}

export interface MissedResponseSummaryEntry {
  userId: string;
  fullName: string;
  missCount: number | string;
}

export interface MuteGuestDeviceRequest {
  orderId: string;
  reason: string | null;
  expiryHours: number | string | null;
}

export interface NotificationAttemptListItem {
  id: string;
  kind: string;
  tenantId: string;
  dedupeKey: string;
  state: NotificationAttemptState;
  attempts: number | string;
  lastErrorCode: string | null;
  nextRetryAt: string | null;
  sentAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type NotificationAttemptState = number;

export interface OffsetPageOfAttendanceHistoryItem {
  items: (AttendanceHistoryItem)[];
  page: number | string;
  pageSize: number | string;
  totalCount: number | string | null;
  hasNextPage: boolean;
}

export interface OffsetPageOfBillListItem {
  items: (BillListItem)[];
  page: number | string;
  pageSize: number | string;
  totalCount: number | string | null;
  hasNextPage: boolean;
}

export interface OffsetPageOfBranchProductAvailabilityItem {
  items: (BranchProductAvailabilityItem)[];
  page: number | string;
  pageSize: number | string;
  totalCount: number | string | null;
  hasNextPage: boolean;
}

export interface OffsetPageOfBranchResponse {
  items: (BranchResponse)[];
  page: number | string;
  pageSize: number | string;
  totalCount: number | string | null;
  hasNextPage: boolean;
}

export interface OffsetPageOfGuestMenuItemResponse {
  items: (GuestMenuItemResponse)[];
  page: number | string;
  pageSize: number | string;
  totalCount: number | string | null;
  hasNextPage: boolean;
}

export interface OffsetPageOfGuestMuteListItem {
  items: (GuestMuteListItem)[];
  page: number | string;
  pageSize: number | string;
  totalCount: number | string | null;
  hasNextPage: boolean;
}

export interface OffsetPageOfInventoryAlertResponse {
  items: (InventoryAlertResponse)[];
  page: number | string;
  pageSize: number | string;
  totalCount: number | string | null;
  hasNextPage: boolean;
}

export interface OffsetPageOfInventoryBatchResponse {
  items: (InventoryBatchResponse)[];
  page: number | string;
  pageSize: number | string;
  totalCount: number | string | null;
  hasNextPage: boolean;
}

export interface OffsetPageOfInventoryItemResponse {
  items: (InventoryItemResponse)[];
  page: number | string;
  pageSize: number | string;
  totalCount: number | string | null;
  hasNextPage: boolean;
}

export interface OffsetPageOfIssuedWifiItem {
  items: (IssuedWifiItem)[];
  page: number | string;
  pageSize: number | string;
  totalCount: number | string | null;
  hasNextPage: boolean;
}

export interface OffsetPageOfMenuCategoryTreeNodeResponse {
  items: (MenuCategoryTreeNodeResponse)[];
  page: number | string;
  pageSize: number | string;
  totalCount: number | string | null;
  hasNextPage: boolean;
}

export interface OffsetPageOfMenuImportSessionResponse {
  items: (MenuImportSessionResponse)[];
  page: number | string;
  pageSize: number | string;
  totalCount: number | string | null;
  hasNextPage: boolean;
}

export interface OffsetPageOfMissedResponseSummaryEntry {
  items: (MissedResponseSummaryEntry)[];
  page: number | string;
  pageSize: number | string;
  totalCount: number | string | null;
  hasNextPage: boolean;
}

export interface OffsetPageOfNotificationAttemptListItem {
  items: (NotificationAttemptListItem)[];
  page: number | string;
  pageSize: number | string;
  totalCount: number | string | null;
  hasNextPage: boolean;
}

export interface OffsetPageOfOnboardingRequestListItem {
  items: (OnboardingRequestListItem)[];
  page: number | string;
  pageSize: number | string;
  totalCount: number | string | null;
  hasNextPage: boolean;
}

export interface OffsetPageOfOrderFeedItem {
  items: (OrderFeedItem)[];
  page: number | string;
  pageSize: number | string;
  totalCount: number | string | null;
  hasNextPage: boolean;
}

export interface OffsetPageOfPaymentListItem {
  items: (PaymentListItem)[];
  page: number | string;
  pageSize: number | string;
  totalCount: number | string | null;
  hasNextPage: boolean;
}

export interface OffsetPageOfPlanResponse {
  items: (PlanResponse)[];
  page: number | string;
  pageSize: number | string;
  totalCount: number | string | null;
  hasNextPage: boolean;
}

export interface OffsetPageOfProductListItemResponse {
  items: (ProductListItemResponse)[];
  page: number | string;
  pageSize: number | string;
  totalCount: number | string | null;
  hasNextPage: boolean;
}

export interface OffsetPageOfPromoBannerResponse {
  items: (PromoBannerResponse)[];
  page: number | string;
  pageSize: number | string;
  totalCount: number | string | null;
  hasNextPage: boolean;
}

export interface OffsetPageOfRefundRequestListItem {
  items: (RefundRequestListItem)[];
  page: number | string;
  pageSize: number | string;
  totalCount: number | string | null;
  hasNextPage: boolean;
}

export interface OffsetPageOfStaffResponse {
  items: (StaffResponse)[];
  page: number | string;
  pageSize: number | string;
  totalCount: number | string | null;
  hasNextPage: boolean;
}

export interface OffsetPageOfStationResponse {
  items: (StationResponse)[];
  page: number | string;
  pageSize: number | string;
  totalCount: number | string | null;
  hasNextPage: boolean;
}

export interface OffsetPageOfStockLevelResponse {
  items: (StockLevelResponse)[];
  page: number | string;
  pageSize: number | string;
  totalCount: number | string | null;
  hasNextPage: boolean;
}

export interface OffsetPageOfStockMovementResponse {
  items: (StockMovementResponse)[];
  page: number | string;
  pageSize: number | string;
  totalCount: number | string | null;
  hasNextPage: boolean;
}

export interface OffsetPageOfSubscriptionHistoryItem {
  items: (SubscriptionHistoryItem)[];
  page: number | string;
  pageSize: number | string;
  totalCount: number | string | null;
  hasNextPage: boolean;
}

export interface OffsetPageOfTableResponse {
  items: (TableResponse)[];
  page: number | string;
  pageSize: number | string;
  totalCount: number | string | null;
  hasNextPage: boolean;
}

export interface OffsetPageOfWifiPackageListItem {
  items: (WifiPackageListItem)[];
  page: number | string;
  pageSize: number | string;
  totalCount: number | string | null;
  hasNextPage: boolean;
}

export interface OnboardingRequestDetail {
  requestId: string;
  state: string;
  ownerEmail: string;
  ownerFullName: string;
  ownerPhoneNumber: string | null;
  cafeName: string;
  tenantSlug: string;
  planKey: string;
  planVersionId: string;
  planVersionNumber: number | string;
  paymentStatus: string | null;
  paidAt: string | null;
  createdAt: string;
  reviewedBy: string | null;
  reviewedAt: string | null;
  rejectionReason: string | null;
}

export interface OnboardingRequestListItem {
  requestId: string;
  state: string;
  ownerEmail: string;
  ownerFullName: string;
  cafeName: string;
  tenantSlug: string;
  planVersionId: string;
  createdAt: string;
}

export type OnboardingRequestStatus = number;

export interface OnboardingStatusResponse {
  status: string;
}

export interface OrderDecisionResult {
  orderId: string;
  orderNumber: number | string;
  status: string;
  respondedAt: string;
}

export interface OrderFeedItem {
  id: string;
  orderNumber: number | string;
  tableNumber: number | string | null;
  serviceType: string;
  status: string;
  guestDisplayName: string;
  submittedAt: string;
  responseDeadline: string;
  updatedAt: string;
  totalAmount: number | string;
  items: (OrderFeedItemLine)[];
  suggestMute?: boolean;
}

export interface OrderFeedItemLine {
  productName: string;
  sizeName: string;
  quantity: number | string;
  stationName: string | null;
  addonNames: (string)[];
}

export interface OwnerRegistrationResponse {
  requestId: string;
  planVersionId: string;
  state: OnboardingRequestStatus;
  isDuplicate: boolean;
}

export interface PaymentListItem {
  id: string;
  billId: string;
  method: string;
  status: string;
  amount: number | string;
  claimedAmount: number | string | null;
  note: string | null;
  createdAt: string;
  confirmedAt: string | null;
}

export interface PaymentOutcomeResponse {
  requestId: string;
  state: OnboardingRequestStatus;
  paymentStatus: PlatformPaymentTransactionStatus;
}

export interface PaymentSettingsResponse {
  onlineEnabled: boolean;
  methodLabel: string;
  paymentLink: string | null;
  paymentAddress: string | null;
  displayName: string | null;
  concurrencyToken: string;
}

export type PaymentStatus = number;

export interface PlanEntitlementRequest {
  key: string;
  value: string;
}

export interface PlanEntitlementResponse {
  key: string;
  value: string;
}

export interface PlanResponse {
  id: string;
  key: string;
  name: string;
  isSelectable: boolean;
  versions: (PlanVersionResponse)[];
  createdAt: string;
  updatedAt: string;
}

export interface PlanVersionResponse {
  planVersionId: string;
  number: number | string;
  price: number | string;
  currency: string;
  period: string;
  entitlements: (PlanEntitlementResponse)[];
  createdAt: string;
  updatedAt: string;
}

export type PlatformPaymentTransactionStatus = number;

export interface PrintConnectorCreatedResponse {
  id: string;
  branchId: string;
  name: string;
  status: string;
  createdAt: string;
  key: string;
}

export interface PrintConnectorResponse {
  id: string;
  branchId: string;
  name: string;
  status: string;
  lastSeenAt: string | null;
  createdAt: string;
}

export interface PrinterLifecycleRequest {
  concurrencyToken: string | null;
}

export interface PrinterResponse {
  id: string;
  branchId: string;
  stationId: string | null;
  name: string;
  profile: string;
  connectionKind: string;
  status: string;
  concurrencyToken: string;
}

export interface PrintJobResponse {
  id: string;
  branchId: string;
  printerId: string;
  documentType: string;
  sourceType: string;
  sourceId: string;
  status: string;
  attempts: number | string;
  maxAttempts: number | string;
  lastErrorCode: string | null;
  leaseExpiresAt: string | null;
  createdAt: string;
  updatedAt: string;
  documentPayload: string;
}

export interface PrintRouteResponse {
  id: string;
  branchId: string;
  stationId: string | null;
  documentType: string;
  printerId: string;
}

export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance?: string;
  code: string;
  traceId: string;
  correlationId?: string;
}

export interface ProductAddonResponse {
  id: string;
  name: string;
  price: number | string;
  status: string;
}

export interface ProductDiscoveryItem {
  id: string;
  name: string;
  priceFrom: number | string | null;
  priceTo: number | string | null;
  reason: string | null;
}

export interface ProductDiscoveryRequest {
  query: string | null;
}

export interface ProductDiscoveryResult {
  source: string;
  items: (ProductDiscoveryItem)[];
}

export type ProductKind = number;

export interface ProductLifecycleRequest {
  concurrencyToken: string;
}

export interface ProductListItemResponse {
  id: string;
  name: string;
  kind: string;
  caffeine: boolean;
  categoryId: string;
  defaultSizePrice: number | string | null;
  status: string;
}

export interface ProductResponse {
  id: string;
  categoryId: string;
  name: string;
  description: string | null;
  ingredients: string | null;
  kind: string;
  caffeine: boolean;
  preparationMinutes: number | string | null;
  sortOrder: number | string;
  status: string;
  sizes: (ProductSizeResponse)[];
  addons: (ProductAddonResponse)[];
  tags: (ProductTagResponse)[];
  createdAt: string;
  updatedAt: string;
  concurrencyToken: string;
}

export type ProductRoutingState = "Assigned" | "Unassigned" | "StationInactive" | "BranchInactive";

export interface ProductSizeResponse {
  id: string;
  name: string;
  price: number | string;
  isDefault: boolean;
  status: string;
}

export interface ProductStationAssignmentItem {
  id: string;
  stationId: string;
}

export interface ProductStationAssignmentResponse {
  productId: string;
  branchId: string;
  assignment: unknown | null | ProductStationAssignmentItem;
  routingState: ProductRoutingState;
  concurrencyToken: string;
}

export type ProductStatus = number;

export interface ProductTagInput {
  id?: string | null;
  tag?: string;
}

export interface ProductTagResponse {
  id: string;
  tag: string;
  status: string;
}

export interface PromoBannerLifecycleRequest {
  concurrencyToken: string;
}

export interface PromoBannerResponse {
  id: string;
  title: string;
  text: string;
  imageMediaKey: string;
  startsAt: string | null;
  endsAt: string | null;
  sortOrder: number | string;
  status: string;
  concurrencyToken: string;
}

export interface ReceiptDetail {
  receiptNumber: string;
  issuedAt: string;
  totalAmount: number | string;
  paidAmount: number | string;
  remainingAmount: number | string;
  groups: (ReceiptLineGroup)[];
  payments: (ReceiptPaymentView)[];
}

export interface ReceiptLineGroup {
  guestDisplayName: string;
  totalAmount: number | string;
  lines: (ReceiptLineView)[];
}

export interface ReceiptLineView {
  productName: string;
  sizeName: string;
  addons: string | null;
  quantity: number | string;
  unitPrice: number | string;
  lineTotal: number | string;
  wifiCode?: string | null;
}

export interface ReceiptPaymentView {
  method: string;
  amount: number | string;
  confirmedAt: string;
}

export interface ReceiveStockRequest {
  itemId: string;
  receivedQuantity: number | string;
  receivedDate: string;
  expiryDate: string | null;
}

export interface RecordStockMovementRequest {
  itemId: string;
  batchId: string | null;
  type: string;
  quantity: number | string;
  reason: string | null;
}

export interface RefreshAdminTokenCommand {
  refreshToken: string;
}

export interface RefreshTenantTokenCommand {
  refreshToken: string;
}

export interface RefundRequestAttachmentView {
  id: string;
  contentType: string;
  sizeBytes: number | string;
  createdAt: string;
}

export interface RefundRequestDetail {
  id: string;
  billId: string;
  paymentId: string;
  orderId: string | null;
  branchId: string;
  publicReference: string;
  status: string;
  reason: string;
  details: string | null;
  claimedAmount: number | string;
  guestDisplayName: string | null;
  assignedUserId: string | null;
  resolutionNote: string | null;
  decidedByUserId: string | null;
  decidedAt: string | null;
  createdAt: string;
  updatedAt: string;
  events: (RefundRequestEventView)[];
  attachments: (RefundRequestAttachmentView)[];
}

export interface RefundRequestEventView {
  id: string;
  kind: string;
  fromStatus: string | null;
  toStatus: string | null;
  actorKind: string;
  actorUserId: string | null;
  note: string | null;
  occurredAt: string;
}

export interface RefundRequestListItem {
  id: string;
  billId: string;
  paymentId: string;
  branchId: string;
  publicReference: string;
  status: string;
  reason: string;
  claimedAmount: number | string;
  guestDisplayName: string | null;
  assignedUserId: string | null;
  createdAt: string;
  updatedAt: string;
}

export type RefundRequestStatus = number;

export interface RegisterOwnerCommand {
  ownerEmail: string;
  ownerFullName: string;
  ownerPhone: string | null;
  cafeName: string;
  password: string;
  slug: string;
  planVersionId: string;
}

export interface RegisterPrinterRequest {
  name: string | null;
  stationId: string | null;
  profile: string | null;
  connectionKind: string | null;
}

export interface RejectionResponse {
  requestId: string;
  state: string;
}

export interface RejectOnboardingRequestCommand {
  requestId: string;
  reason: string | null;
  idempotencyKey?: string | null;
}

export interface RejectOrderRequest {
  reason: string;
}

export interface RejectPaymentRequest {
  reason: string | null;
}

export interface RejectPaymentResult {
  paymentId: string;
  status: string;
  billPaidAmount: number | string;
  billRemainingAmount: number | string;
}

export interface ReorderPromoBannersRequest {
  orderedIds: (string)[];
}

export interface ReplaceStaffPermissionsRequest {
  permissionCodes: (string)[] | null;
}

export interface ReplaceStaffRolesRequest {
  roleIds: (string)[] | null;
}

export interface ResetStaffPasswordRequest {
  newPassword: string;
}

export interface SeedAccountSummary {
  email: string;
  role: string;
}

export interface SeedBranchSummary {
  name: string;
  tables: (SeedTableSummary)[];
}

export interface SeedCafeSummary {
  slug: string;
  name: string;
  accounts: (SeedAccountSummary)[];
  branches: (SeedBranchSummary)[];
  wifiQrPath: string | null;
  wifiQrUrl: string | null;
  wifiVoucherExamples: (string)[];
  guestOrderReference: string | null;
  guestBillReference: string | null;
}

export interface SeedRunResponse {
  summary: SeedSummary;
  demoPassword: string;
  secrets: (SeedSecret)[];
}

export interface SeedSecret {
  kind: string;
  cafeSlug: string;
  name: string;
  value: string;
}

export interface SeedStepReport {
  name: string;
  status: SeedStepStatus;
  reason: string | null;
}

export type SeedStepStatus = number;

export interface SeedSummary {
  startedAt: string;
  completedAt: string;
  steps: (SeedStepReport)[];
  cafes: (SeedCafeSummary)[];
}

export interface SeedTableSummary {
  number: number | string;
  qrPath: string;
  qrUrl: string;
}

export interface SetBranchProductAvailabilityRequest {
  available: boolean;
  reason?: string;
}

export interface SetBranchWifiNetworkRequest {
  ssid: string | null;
  security: string | null;
  password: string | null;
}

export interface SetNextPlanRequest {
  planVersionId: string;
}

export interface SetPrintRouteRequest {
  stationId: string | null;
  documentType: string | null;
  printerId: string;
}

export interface SetProductStationAssignmentRequest {
  stationId: string | null;
  concurrencyToken: string;
}

export interface SetStaffStationsRequest {
  stationIds: (string)[] | null;
}

export type SortDirection = number;

export interface StaffResponse {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string | null;
  branchId: string;
  branchName: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  concurrencyToken: string;
}

export interface StationLifecycleRequest {
  concurrencyToken: string;
}

export interface StationResponse {
  id: string;
  branchId: string;
  name: string;
  status: string;
  sortOrder: number | string;
  createdAt: string;
  updatedAt: string;
  concurrencyToken: string;
}

export type StationStatus = number;

export interface StockLevelResponse {
  itemId: string;
  branchId: string;
  remainingQuantity: number | string;
  nearestExpiryDate: string | null;
}

export interface StockMovementResponse {
  id: string;
  itemId: string;
  branchId: string;
  batchId: string;
  type: string;
  quantity: number | string;
  reason: string | null;
  createdAt: string;
  createdByUserId: string | null;
}

export type StockMovementType = number;

export interface SubmitAssistedOrderRequest {
  tableId: string;
  serviceType: string | null;
  guestDisplayName: string | null;
  expectedTotal: number | string | null;
  lines: (SubmitGuestOrderLineRequest)[] | null;
}

export interface SubmitGuestOrderLineRequest {
  productId: string;
  sizeId: string;
  addonIds: (string)[] | null;
  quantity: number | string;
  expectedUnitPrice: number | string;
  expectedAddonPrices: (number | string)[] | null;
  wifiPackageId?: string | null;
}

export interface SubmitGuestOrderRequest {
  code: string | null;
  serviceType: string | null;
  guestDisplayName: string | null;
  expectedTotal: number | string | null;
  lines: (SubmitGuestOrderLineRequest)[] | null;
}

export interface SubmitGuestRefundRequestResult {
  publicReference: string;
  status: string;
}

export interface SubmitPaymentProofResult {
  paymentId: string;
  status: string;
  claimedAmount: number | string;
}

export interface SubmitWifiOrderRequest {
  packageId: string;
  guestDisplayName: string | null;
}

export interface SubscriptionHistoryItem {
  id: string;
  fromStatus: string | null;
  toStatus: string;
  planVersionId: string | null;
  periodNumber: number | string | null;
  actorReference: string | null;
  reason: string | null;
  occurredAt: string;
}

export interface SubscriptionOverviewResponse {
  subscriptionId: string;
  tenantId: string | null;
  tenantStatus: string;
  status: string;
  planVersionId: string | null;
  planCode: string | null;
  planName: string | null;
  planVersionNumber: number | string | null;
  price: number | string | null;
  currencyCode: string | null;
  periodNumber: number | string | null;
  periodStatus: string | null;
  startsAt: string | null;
  endsAt: string | null;
}

export interface SubscriptionRenewalResponse {
  id: string;
  subscriptionId: string;
  status: string;
  planVersionId: string;
  proposedPrice: number | string;
  proposedCurrencyCode: string;
  requestedAt: string;
  expiresAt: string;
  decidedAt: string | null;
  decidedBy: string | null;
  periodId: string | null;
}

export interface TableBulkResult {
  count: number | string;
  fromNumber: number | string;
  toNumber: number | string;
}

export interface TableQrLinkResponse {
  tableId: string;
  number: number | string;
  label: string | null;
  path: string;
  url: string;
  concurrencyToken: string;
}

export interface TableResponse {
  id: string;
  branchId: string;
  number: number | string;
  label: string | null;
  status: string;
  qrCode: string | null;
  createdAt: string;
  updatedAt: string;
  concurrencyToken: string;
}

export interface TenantMeResponse {
  userId: string;
  email: string;
  fullName: string;
  userKind: string;
  roles: (string)[];
  tenantSlug: string;
  branchId?: string | null;
  effectivePermissions?: (string)[];
}

export type TenantMigrationStage = number;

export interface TenantRolePreset {
  name: string;
  permissionCodes: (string)[];
}

export interface TenantRoleResponse {
  id: string;
  name: string;
  permissionCodes: (string)[];
  concurrencyToken: string;
}

export interface TenantSchemaUpgradeResponse {
  runId: string;
  tenantId: string;
  status: string;
  targetMigrationId: string;
  requestedBy: string | null;
  createdAt: string;
  createdBy: string | null;
}

export interface TenantTokenResponse {
  accessToken: string;
  accessTokenExpiresAt: string;
  refreshToken: string;
  refreshTokenExpiresAt: string;
}

export interface UpdateAttendanceSettingsRequest {
  mode: string;
  concurrencyToken: string;
}

export interface UpdateBranchRequest {
  name: string;
  address: string | null;
  contactPhone: string | null;
  openingHoursSummary: string | null;
  concurrencyToken: string;
}

export interface UpdateCafeProfileRequest {
  cafeName: string;
  logoMediaReference: string | null;
  primaryColor: string | null;
  secondaryColor: string | null;
  accentColor: string | null;
  contactPhone: string | null;
  contactEmail: string | null;
  contactAddress: string | null;
  timezone: string;
  concurrencyToken: string;
}

export interface UpdateInventoryItemRequest {
  name: string | null;
  unit: string | null;
  lowStockThreshold: number | string;
  tracksExpiry: boolean;
  nearExpiryDays: number | string;
  concurrencyToken: string;
}

export interface UpdateMenuCategoryRequest {
  name: string;
  sortOrder: number | string;
  concurrencyToken: string;
}

export interface UpdateMenuImportDraftItemRequest {
  categoryName: string | null;
  parentCategoryName: string | null;
  productName: string | null;
  sizeName: string | null;
  price: number | string | null;
}

export interface UpdatePaymentSettingsRequest {
  onlineEnabled: boolean;
  methodLabel: string | null;
  paymentLink: string | null;
  paymentAddress: string | null;
  displayName: string | null;
  concurrencyToken: string;
}

export interface UpdatePrinterRequest {
  name: string | null;
  stationId: string | null;
  profile: string | null;
  connectionKind: string | null;
  concurrencyToken: string | null;
}

export interface UpdateProductRequest {
  categoryId: string;
  name: string;
  description: string | null;
  ingredients: string | null;
  kind: string;
  caffeine: boolean;
  preparationMinutes: number | string | null;
  sortOrder: number | string;
  sizes: (CreateProductSizeRequest)[];
  addons: (CreateProductAddonRequest)[];
  tags: (ProductTagInput)[];
  concurrencyToken: string;
}

export interface UpdatePromoBannerRequest {
  title: string;
  text: string;
  startsAt: string | null;
  endsAt: string | null;
  concurrencyToken: string;
}

export interface UpdateStaffRequest {
  fullName: string;
  phoneNumber: string | null;
  branchId: string;
  concurrencyToken: string;
}

export interface UpdateStationRequest {
  name: string;
  sortOrder: number | string;
  concurrencyToken: string;
}

export interface UpdateTableRequest {
  label: string | null;
  concurrencyToken: string;
}

export interface UpdateTenantRoleRequest {
  name: string | null;
  permissionCodes: (string)[] | null;
  concurrencyToken: string | null;
}

export interface UpdateWifiPackageRequest {
  name: string | null;
  durationMinutes: number | string;
  speedMbps: number | string | null;
  dataMode: string | null;
  quotaMb: number | string | null;
  price: number | string;
  sortOrder: number | string;
  concurrencyToken: string | null;
}

export interface UpdateWifiSettingsRequest {
  policy: string | null;
  concurrencyToken: string | null;
}

export interface ValidationProblemDetails {
  type?: string | null;
  title?: string | null;
  status?: number | string | null;
  detail?: string | null;
  instance?: string | null;
  errors?: Record<string, (string)[]>;
}

export interface VoidWifiVoucherRequest {
  code: string | null;
}

export interface WifiNetworkResponse {
  branchId: string;
  ssid: string;
  security: string;
  password: string | null;
}

export interface WifiPackageLifecycleRequest {
  concurrencyToken: string | null;
}

export interface WifiPackageListItem {
  id: string;
  name: string;
  durationMinutes: number | string;
  speedMbps: number | string | null;
  dataMode: string;
  quotaMb: number | string | null;
  price: number | string;
  sortOrder: number | string;
  status: string;
}

export interface WifiPackageResponse {
  id: string;
  name: string;
  durationMinutes: number | string;
  speedMbps: number | string | null;
  dataMode: string;
  quotaMb: number | string | null;
  price: number | string;
  sortOrder: number | string;
  status: string;
  concurrencyToken: string;
}

export type WifiPackageStatus = number;

export type WifiPolicy = number;

export interface WifiQrLinkResponse {
  branchId: string;
  path: string;
  url: string;
}

export interface WifiSettingsResponse {
  policy: WifiPolicy;
  concurrencyToken: string;
  networks: (WifiNetworkResponse)[];
}

export interface WifiVoucherImportResult {
  added: number | string;
  duplicate: number | string;
  invalid: number | string;
}

export interface WifiVoucherSummary {
  available: number | string;
  assigned: number | string;
  void: number | string;
  total: number | string;
}
