# CafeHub — Endpoint Coverage After Remediation

- **Source Contract:** Live OpenAPI 3.1.1 (`https://cafehub-backend.runasp.net/openapi/v1.json`)
- **Totals:** **175** paths · **210** operations · **279** schemas
- **Typed Service Functions:** **210 / 210** (**0 unmapped**)

## Summary Comparison (Baseline `62e3182` → Post-Remediation)

| Metric | Baseline (`62e3182`) | After Remediation | Delta |
|---|---:|---:|---:|
| Connected to UI | 48 / 210 (22.9%) | **60 / 210 (28.6%)** | **+12** |
| — via TanStack Query hook | — | 57 | — |
| — via direct service call | — | 3 | — |
| Hook defined, unused in UI | 14 / 210 (6.7%) | **9 / 210 (4.3%)** | **-5** |
| Service only (no hook / no UI) | 148 / 210 (70.5%) | **141 / 210 (67.1%)** | **-7** |
| Unmapped | 0 | **0** | 0 |

> **Note:** `AdminAuth` (3 ops) and `TenantAuth` (3 ops) show as service-only in this static AST check because auth flows invoke the auth client/session layer directly outside `src/features/`.

## UI-Wired Operations (60)

| Method | Path | Tag | Service Function | Hook / Binding |
|---|---|---|---|---|
| `GET` | `/api/v1/admin/me` | Admin | `getAdminMe` | `useAdminMeQuery` |
| `GET` | `/api/v1/admin/notifications` | AdminNotifications | `getAdminNotifications` | `useAdminNotificationsQuery` |
| `GET` | `/api/v1/admin/onboarding-requests` | AdminOnboardingRequests | `getAdminOnboardingRequests` | `useAdminOnboardingRequestsQuery` |
| `GET` | `/api/v1/admin/onboarding-requests/{id}` | AdminOnboardingRequests | `getAdminOnboardingRequestsById` | `useAdminOnboardingRequestDetailQuery` |
| `POST` | `/api/v1/admin/onboarding-requests/{id}/approve` | AdminOnboardingRequests | `postAdminOnboardingRequestsByIdApprove` | `useApproveOnboardingMutation` |
| `POST` | `/api/v1/admin/onboarding-requests/{id}/reject` | AdminOnboardingRequests | `postAdminOnboardingRequestsByIdReject` | `useRejectOnboardingMutation` |
| `GET` | `/api/v1/admin/plans` | AdminPlans | `getAdminPlans` | `useAdminPlansQuery` |
| `GET` | `/api/v1/admin/tenants/{tenantId}/subscription` | AdminTenantSubscription | `getAdminTenantsByTenantIdSubscription` | `useAdminTenantSubscriptionQuery` |
| `GET` | `/api/v1/admin/tenants/{tenantId}/subscription/history` | AdminTenantSubscription | `getAdminTenantsByTenantIdSubscriptionHistory` | `useAdminTenantSubscriptionHistoryQuery` |
| `POST` | `/api/v1/onboarding/requests` | OnboardingRequests | `postOnboardingRequests` | `direct` |
| `POST` | `/api/v1/onboarding/requests/{id}/payments` | OnboardingRequests | `postOnboardingRequestsByIdPayments` | `direct` |
| `GET` | `/api/v1/onboarding/requests/{id}/status` | OnboardingRequests | `getOnboardingRequestsByIdStatus` | `useOnboardingStatusQuery` |
| `POST` | `/t/{slug}/api/v1/attendance/scan` | TenantAttendance | `postAttendanceScan` | `useAttendanceScanMutation` |
| `GET` | `/t/{slug}/api/v1/attendance` | TenantAttendance | `getAttendance` | `useTenantAttendanceQuery` |
| `GET` | `/t/{slug}/api/v1/bills` | TenantBills | `getBills` | `useTenantBillsQuery` |
| `POST` | `/t/{slug}/api/v1/bills/{billId}/payments/cash` | TenantBills | `postBillsByBillIdPaymentsCash` | `useRecordCashPaymentMutation` |
| `GET` | `/t/{slug}/api/v1/branches` | TenantBranches | `getBranches` | `useTenantBranchesQuery` |
| `POST` | `/t/{slug}/api/v1/branches` | TenantBranches | `postBranches` | `useCreateBranchMutation` |
| `POST` | `/t/{slug}/api/v1/branches/{branchId}/inventory/movements` | TenantBranchInventory | `postBranchesByBranchIdInventoryMovements` | `useRecordStockMovementMutation` |
| `GET` | `/t/{slug}/api/v1/cafe-profile` | TenantCafeProfile | `getCafeProfile` | `useTenantCafeProfileQuery` |
| `GET` | `/t/{slug}/api/v1/dashboard` | TenantDashboard | `getDashboard` | `useTenantDashboardQuery` |
| `GET` | `/t/{slug}/api/v1/dashboard/leakage` | TenantDashboard | `getDashboardLeakage` | `useTenantDashboardLeakageQuery` |
| `POST` | `/t/{slug}/api/v1/guest/orders` | TenantGuestOrders | `postGuestOrders` | `useGuestCreateOrderMutation` |
| `GET` | `/t/{slug}/api/v1/guest/orders/{publicReference}` | TenantGuestOrders | `getGuestOrdersByPublicReference` | `useGuestOrderDetailQuery` |
| `GET` | `/t/{slug}/api/v1/guest/qr/{code}` | TenantGuestQr | `getGuestQrByCode` | `useGuestQrContextQuery` |
| `GET` | `/t/{slug}/api/v1/guest/qr/{code}/menu` | TenantGuestQr | `getGuestQrByCodeMenu` | `useGuestQrMenuQuery` |
| `GET` | `/t/{slug}/api/v1/guest/receipts/{billReference}` | TenantGuestReceipts | `getGuestReceiptsByBillReference` | `useGuestReceiptQuery` |
| `GET` | `/t/{slug}/api/v1/insights` | TenantInsights | `getInsights` | `useTenantInsightsQuery` |
| `GET` | `/t/{slug}/api/v1/inventory` | TenantInventory | `getInventory` | `useTenantInventoryQuery` |
| `POST` | `/t/{slug}/api/v1/inventory` | TenantInventory | `postInventory` | `useCreateInventoryItemMutation` |
| `PUT` | `/t/{slug}/api/v1/inventory/{id}` | TenantInventory | `putInventoryById` | `useUpdateInventoryItemMutation` |
| `POST` | `/t/{slug}/api/v1/inventory/branches/{branchId}/batches` | TenantInventory | `postInventoryBranchesByBranchIdBatches` | `useReceiveInventoryBatchMutation` |
| `GET` | `/t/{slug}/api/v1/inventory/stock` | TenantInventory | `getInventoryStock` | `useTenantInventoryStockQuery` |
| `GET` | `/t/{slug}/api/v1/inventory/alerts` | TenantInventory | `getInventoryAlerts` | `useTenantInventoryAlertsQuery` |
| `GET` | `/t/{slug}/api/v1/inventory/movements` | TenantInventory | `getInventoryMovements` | `useTenantInventoryMovementsQuery` |
| `GET` | `/t/{slug}/api/v1/me` | TenantMe | `getMe` | `useTenantMeQuery` |
| `GET` | `/t/{slug}/api/v1/menu/categories` | TenantMenuCategories | `getMenuCategories` | `useTenantCategoriesQuery` |
| `POST` | `/t/{slug}/api/v1/menu/categories` | TenantMenuCategories | `postMenuCategories` | `useCreateCategoryMutation` |
| `GET` | `/t/{slug}/api/v1/menu/imports` | TenantMenuImports | `getMenuImports` | `useTenantMenuImportsQuery` |
| `GET` | `/t/{slug}/api/v1/orders` | TenantOrders | `getOrders` | `useTenantOrdersQuery` |
| `POST` | `/t/{slug}/api/v1/orders/{orderId}/accept` | TenantOrders | `postOrdersByOrderIdAccept` | `useAcceptOrderMutation` |
| `POST` | `/t/{slug}/api/v1/orders/{orderId}/reject` | TenantOrders | `postOrdersByOrderIdReject` | `useRejectOrderMutation` |
| `POST` | `/t/{slug}/api/v1/orders/assisted` | TenantOrders | `postOrdersAssisted` | `useCreateAssistedOrderMutation` |
| `GET` | `/t/{slug}/api/v1/payments` | TenantPayments | `getPayments` | `useTenantPaymentsQuery` |
| `POST` | `/t/{slug}/api/v1/payments/{paymentId}/confirm` | TenantPayments | `postPaymentsByPaymentIdConfirm` | `useConfirmPaymentMutation` |
| `POST` | `/t/{slug}/api/v1/payments/{paymentId}/reject` | TenantPayments | `postPaymentsByPaymentIdReject` | `useRejectPaymentMutation` |
| `GET` | `/t/{slug}/api/v1/menu/products` | TenantProducts | `getMenuProducts` | `useTenantProductsQuery` |
| `POST` | `/t/{slug}/api/v1/menu/products` | TenantProducts | `postMenuProducts` | `useCreateProductMutation` |
| `GET` | `/t/{slug}/api/v1/menu/products/{id}` | TenantProducts | `getMenuProductsById` | `direct` |
| `PUT` | `/t/{slug}/api/v1/menu/products/{id}` | TenantProducts | `putMenuProductsById` | `useUpdateProductMutation` |
| `POST` | `/t/{slug}/api/v1/menu/products/{id}/deactivate` | TenantProducts | `postMenuProductsByIdDeactivate` | `useDeactivateProductMutation` |
| `POST` | `/t/{slug}/api/v1/menu/products/{id}/reactivate` | TenantProducts | `postMenuProductsByIdReactivate` | `useReactivateProductMutation` |
| `GET` | `/t/{slug}/api/v1/staff` | TenantStaff | `getStaff` | `useTenantStaffQuery` |
| `POST` | `/t/{slug}/api/v1/staff` | TenantStaff | `postStaff` | `useCreateStaffMutation` |
| `POST` | `/t/{slug}/api/v1/staff/{staffId}/deactivate` | TenantStaff | `postStaffByStaffIdDeactivate` | `useDeactivateStaffMutation` |
| `POST` | `/t/{slug}/api/v1/staff/{staffId}/reactivate` | TenantStaff | `postStaffByStaffIdReactivate` | `useReactivateStaffMutation` |
| `GET` | `/t/{slug}/api/v1/subscription` | TenantSubscription | `getSubscription` | `useTenantSubscriptionQuery` |
| `GET` | `/t/{slug}/api/v1/subscription/history` | TenantSubscription | `getSubscriptionHistory` | `useTenantSubscriptionHistoryQuery` |
| `GET` | `/t/{slug}/api/v1/branches/{branchId}/tables` | TenantTables | `getBranchesByBranchIdTables` | `useTenantTablesQuery` |
| `GET` | `/t/{slug}/api/v1/wifi/packages` | TenantWifiPackages | `getWifiPackages` | `useTenantWifiPackagesQuery` |

## Remaining Hook-Only Operations (9)

| Method | Path | Tag | Hook(s) |
|---|---|---|---|
| `POST` | `/t/{slug}/api/v1/bills/{billId}/close` | TenantBills | `useCloseBillMutation` |
| `PUT` | `/t/{slug}/api/v1/branches/{branchId}` | TenantBranches | `useUpdateBranchMutation` |
| `POST` | `/t/{slug}/api/v1/guest-mutes` | TenantGuestMutes | `useCreateGuestMuteMutation` |
| `POST` | `/t/{slug}/api/v1/guest-mutes/{muteId}/lift` | TenantGuestMutes | `useLiftGuestMuteMutation` |
| `GET` | `/t/{slug}/api/v1/guest/qr/{code}/banners` | TenantGuestQr | `useGuestQrBannersQuery` |
| `GET` | `/t/{slug}/api/v1/guest/wifi/{code}` | TenantGuestWifi | `useGuestWifiQuery` |
| `POST` | `/t/{slug}/api/v1/menu/imports` | TenantMenuImports | `useUploadMenuImportMutation` |
| `POST` | `/t/{slug}/api/v1/refund-requests/{refundRequestId}/status` | TenantRefundRequests | `useChangeRefundStatusMutation` |
| `PUT` | `/t/{slug}/api/v1/staff/{staffId}` | TenantStaff | `useUpdateStaffMutation` |

## Coverage by OpenAPI Tag

| Tag | Total | UI Wired | Hook Only | Service Only |
|---|---:|---:|---:|---:|
| `Admin` | 1 | 1 | 0 | 0 |
| `AdminAuth` | 3 | 0 | 0 | 3 |
| `AdminDevSeed` | 2 | 0 | 0 | 2 |
| `AdminNotifications` | 1 | 1 | 0 | 0 |
| `AdminOnboardingRequests` | 4 | 4 | 0 | 0 |
| `AdminPlans` | 4 | 1 | 0 | 3 |
| `AdminSchemaUpgrades` | 1 | 0 | 0 | 1 |
| `AdminTenantSubscription` | 2 | 2 | 0 | 0 |
| `OnboardingRequests` | 3 | 3 | 0 | 0 |
| `TenantAttendance` | 7 | 2 | 0 | 5 |
| `TenantAttendanceConnector` | 1 | 0 | 0 | 1 |
| `TenantAttendanceDevices` | 5 | 0 | 0 | 5 |
| `TenantAuth` | 3 | 0 | 0 | 3 |
| `TenantBills` | 5 | 2 | 1 | 2 |
| `TenantBranches` | 7 | 2 | 1 | 4 |
| `TenantBranchInventory` | 1 | 1 | 0 | 0 |
| `TenantBranchProductAvailability` | 2 | 0 | 0 | 2 |
| `TenantBranchWifi` | 3 | 0 | 0 | 3 |
| `TenantCafeProfile` | 3 | 1 | 0 | 2 |
| `TenantDashboard` | 3 | 2 | 0 | 1 |
| `TenantGuestBills` | 3 | 0 | 0 | 3 |
| `TenantGuestMedia` | 1 | 0 | 0 | 1 |
| `TenantGuestMutes` | 4 | 0 | 2 | 2 |
| `TenantGuestOrders` | 2 | 2 | 0 | 0 |
| `TenantGuestQr` | 5 | 2 | 1 | 2 |
| `TenantGuestReceipts` | 1 | 1 | 0 | 0 |
| `TenantGuestRefundRequests` | 1 | 0 | 0 | 1 |
| `TenantGuestWifi` | 2 | 0 | 1 | 1 |
| `TenantInsights` | 1 | 1 | 0 | 0 |
| `TenantInventory` | 11 | 7 | 0 | 4 |
| `TenantMe` | 2 | 1 | 0 | 1 |
| `TenantMenuCategories` | 6 | 2 | 0 | 4 |
| `TenantMenuImports` | 9 | 1 | 1 | 7 |
| `TenantOrders` | 6 | 4 | 0 | 2 |
| `TenantPayments` | 4 | 3 | 0 | 1 |
| `TenantPaymentSettings` | 2 | 0 | 0 | 2 |
| `TenantPermissions` | 2 | 0 | 0 | 2 |
| `TenantPrintConnector` | 3 | 0 | 0 | 3 |
| `TenantPrintConnectors` | 3 | 0 | 0 | 3 |
| `TenantPrinters` | 5 | 0 | 0 | 5 |
| `TenantPrintJobs` | 3 | 0 | 0 | 3 |
| `TenantPrintRoutes` | 2 | 0 | 0 | 2 |
| `TenantProducts` | 6 | 6 | 0 | 0 |
| `TenantProductStationAssignments` | 2 | 0 | 0 | 2 |
| `TenantPromoBanners` | 7 | 0 | 0 | 7 |
| `TenantReceipts` | 1 | 0 | 0 | 1 |
| `TenantRefundRequests` | 5 | 0 | 1 | 4 |
| `TenantRoles` | 5 | 0 | 0 | 5 |
| `TenantStaff` | 11 | 4 | 1 | 6 |
| `TenantStations` | 6 | 0 | 0 | 6 |
| `TenantSubscription` | 5 | 2 | 0 | 3 |
| `TenantTables` | 11 | 1 | 0 | 10 |
| `TenantWifi` | 3 | 0 | 0 | 3 |
| `TenantWifiPackages` | 6 | 1 | 0 | 5 |
| `TenantWifiVouchers` | 3 | 0 | 0 | 3 |
