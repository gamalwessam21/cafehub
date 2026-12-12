# CafeHub API Coverage Matrix

- **Total Swagger Operations**: 210
- **Contract Coverage (swagger.types.ts)**: 279 / 279 schemas (100%)
- **Service Implementation Coverage**: 210 / 210 (100%)
- **UI-Connected (Integrated)**: 37 / 210 (17.6%)
- **Service only (awaiting dedicated UI hook/screen wiring)**: 173 / 210 (82.4%)

| # | Tag | Method | Path | Scope | Auth | Service Module | Status |
|---:|---|---|---|---|---|---|---|
| 1 | AdminAuth | POST | `/api/v1/admin/auth/login` | Public | None | `src/backend/modules/admin-auth.service.ts` | Integrated |
| 2 | AdminAuth | POST | `/api/v1/admin/auth/refresh` | Public | None | `src/backend/modules/admin-auth.service.ts` | Integrated |
| 3 | AdminAuth | POST | `/api/v1/admin/auth/logout` | Global | Bearer JWT | `src/backend/modules/admin-auth.service.ts` | Integrated |
| 4 | Admin | GET | `/api/v1/admin/me` | Global | Bearer JWT | `src/backend/modules/admin.service.ts` | Integrated |
| 5 | AdminDevSeed | POST | `/api/v1/admin/dev/seed` | Global | Bearer JWT | `src/backend/modules/admin.service.ts` | Service only |
| 6 | AdminDevSeed | GET | `/api/v1/admin/dev/seed/summary` | Global | Bearer JWT | `src/backend/modules/admin.service.ts` | Service only |
| 7 | AdminNotifications | GET | `/api/v1/admin/notifications` | Global | Bearer JWT | `src/backend/modules/admin.service.ts` | Integrated |
| 8 | AdminOnboardingRequests | GET | `/api/v1/admin/onboarding-requests` | Global | Bearer JWT | `src/backend/modules/admin.service.ts` | Integrated |
| 9 | AdminOnboardingRequests | GET | `/api/v1/admin/onboarding-requests/{id}` | Global | Bearer JWT | `src/backend/modules/admin.service.ts` | Integrated |
| 10 | AdminOnboardingRequests | POST | `/api/v1/admin/onboarding-requests/{id}/approve` | Global | Bearer JWT | `src/backend/modules/admin.service.ts` | Integrated |
| 11 | AdminOnboardingRequests | POST | `/api/v1/admin/onboarding-requests/{id}/reject` | Global | Bearer JWT | `src/backend/modules/admin.service.ts` | Integrated |
| 12 | AdminPlans | GET | `/api/v1/admin/plans` | Global | Bearer JWT | `src/backend/modules/admin.service.ts` | Integrated |
| 13 | AdminPlans | POST | `/api/v1/admin/plans` | Global | Bearer JWT | `src/backend/modules/admin.service.ts` | Service only |
| 14 | AdminPlans | POST | `/api/v1/admin/plans/{planId}/versions` | Global | Bearer JWT | `src/backend/modules/admin.service.ts` | Service only |
| 15 | AdminPlans | GET | `/api/v1/admin/plans/{planId}` | Global | Bearer JWT | `src/backend/modules/admin.service.ts` | Service only |
| 16 | AdminSchemaUpgrades | POST | `/api/v1/admin/tenants/{tenantId}/schema-upgrades` | Global | Bearer JWT | `src/backend/modules/admin.service.ts` | Service only |
| 17 | AdminTenantSubscription | GET | `/api/v1/admin/tenants/{tenantId}/subscription` | Global | Bearer JWT | `src/backend/modules/admin.service.ts` | Service only |
| 18 | AdminTenantSubscription | GET | `/api/v1/admin/tenants/{tenantId}/subscription/history` | Global | Bearer JWT | `src/backend/modules/admin.service.ts` | Service only |
| 19 | OnboardingRequests | POST | `/api/v1/onboarding/requests` | Public | None | `src/backend/modules/onboarding.service.ts` | Integrated |
| 20 | OnboardingRequests | POST | `/api/v1/onboarding/requests/{id}/payments` | Public | None | `src/backend/modules/onboarding.service.ts` | Integrated |
| 21 | OnboardingRequests | GET | `/api/v1/onboarding/requests/{id}/status` | Public | None | `src/backend/modules/onboarding.service.ts` | Integrated |
| 22 | TenantAttendanceConnector | POST | `/t/{slug}/api/v1/connector/attendance/events` | Tenant | Bearer JWT | `src/backend/modules/attendance.service.ts` | Service only |
| 23 | TenantAttendance | GET | `/t/{slug}/api/v1/attendance/settings` | Tenant | Bearer JWT | `src/backend/modules/attendance.service.ts` | Service only |
| 24 | TenantAttendance | PUT | `/t/{slug}/api/v1/attendance/settings` | Tenant | Bearer JWT | `src/backend/modules/attendance.service.ts` | Service only |
| 25 | TenantAttendance | POST | `/t/{slug}/api/v1/attendance/branches/{branchId}/qr` | Tenant | Bearer JWT | `src/backend/modules/attendance.service.ts` | Service only |
| 26 | TenantAttendance | POST | `/t/{slug}/api/v1/attendance/scan` | Tenant | Bearer JWT | `src/backend/modules/attendance.service.ts` | Service only |
| 27 | TenantAttendance | GET | `/t/{slug}/api/v1/attendance` | Tenant | Bearer JWT | `src/backend/modules/attendance.service.ts` | Integrated |
| 28 | TenantAttendance | GET | `/t/{slug}/api/v1/attendance/unmatched` | Tenant | Bearer JWT | `src/backend/modules/attendance.service.ts` | Service only |
| 29 | TenantAttendance | POST | `/t/{slug}/api/v1/attendance/unmatched/reprocess` | Tenant | Bearer JWT | `src/backend/modules/attendance.service.ts` | Service only |
| 30 | TenantAttendanceDevices | GET | `/t/{slug}/api/v1/attendance/devices` | Tenant | Bearer JWT | `src/backend/modules/attendance.service.ts` | Service only |
| 31 | TenantAttendanceDevices | POST | `/t/{slug}/api/v1/attendance/devices` | Tenant | Bearer JWT | `src/backend/modules/attendance.service.ts` | Service only |
| 32 | TenantAttendanceDevices | POST | `/t/{slug}/api/v1/attendance/devices/{deviceId}/revoke` | Tenant | Bearer JWT | `src/backend/modules/attendance.service.ts` | Service only |
| 33 | TenantAttendanceDevices | PUT | `/t/{slug}/api/v1/attendance/devices/codes` | Tenant | Bearer JWT | `src/backend/modules/attendance.service.ts` | Service only |
| 34 | TenantAttendanceDevices | DELETE | `/t/{slug}/api/v1/attendance/devices/codes/{staffId}` | Tenant | Bearer JWT | `src/backend/modules/attendance.service.ts` | Service only |
| 35 | TenantAuth | POST | `/t/{slug}/api/v1/auth/login` | Public | None | `src/backend/modules/tenant-auth.service.ts` | Integrated |
| 36 | TenantAuth | POST | `/t/{slug}/api/v1/auth/refresh` | Public | None | `src/backend/modules/tenant-auth.service.ts` | Integrated |
| 37 | TenantAuth | POST | `/t/{slug}/api/v1/auth/logout` | Tenant | Bearer JWT | `src/backend/modules/tenant-auth.service.ts` | Integrated |
| 38 | TenantBills | GET | `/t/{slug}/api/v1/bills` | Tenant | Bearer JWT | `src/backend/modules/orders.service.ts` | Integrated |
| 39 | TenantBills | GET | `/t/{slug}/api/v1/bills/{billId}` | Tenant | Bearer JWT | `src/backend/modules/orders.service.ts` | Service only |
| 40 | TenantBills | POST | `/t/{slug}/api/v1/bills/{billId}/payments/cash` | Tenant | Bearer JWT | `src/backend/modules/orders.service.ts` | Service only |
| 41 | TenantBills | GET | `/t/{slug}/api/v1/bills/{billId}/receipt` | Tenant | Bearer JWT | `src/backend/modules/orders.service.ts` | Service only |
| 42 | TenantBills | POST | `/t/{slug}/api/v1/bills/{billId}/close` | Tenant | Bearer JWT | `src/backend/modules/orders.service.ts` | Service only |
| 43 | TenantBranches | GET | `/t/{slug}/api/v1/branches` | Tenant | Bearer JWT | `src/backend/modules/branches.service.ts` | Integrated |
| 44 | TenantBranches | POST | `/t/{slug}/api/v1/branches` | Tenant | Bearer JWT | `src/backend/modules/branches.service.ts` | Service only |
| 45 | TenantBranches | GET | `/t/{slug}/api/v1/branches/{branchId}` | Tenant | Bearer JWT | `src/backend/modules/branches.service.ts` | Service only |
| 46 | TenantBranches | PUT | `/t/{slug}/api/v1/branches/{branchId}` | Tenant | Bearer JWT | `src/backend/modules/branches.service.ts` | Service only |
| 47 | TenantBranches | POST | `/t/{slug}/api/v1/branches/{branchId}/suspend` | Tenant | Bearer JWT | `src/backend/modules/branches.service.ts` | Service only |
| 48 | TenantBranches | POST | `/t/{slug}/api/v1/branches/{branchId}/reactivate` | Tenant | Bearer JWT | `src/backend/modules/branches.service.ts` | Service only |
| 49 | TenantBranches | POST | `/t/{slug}/api/v1/branches/{branchId}/retire` | Tenant | Bearer JWT | `src/backend/modules/branches.service.ts` | Service only |
| 50 | TenantBranchInventory | POST | `/t/{slug}/api/v1/branches/{branchId}/inventory/movements` | Tenant | Bearer JWT | `src/backend/modules/branches.service.ts` | Service only |
| 51 | TenantBranchProductAvailability | PUT | `/t/{slug}/api/v1/branches/{branchId}/menu/availability/products/{productId}` | Tenant | Bearer JWT | `src/backend/modules/branches.service.ts` | Service only |
| 52 | TenantBranchProductAvailability | GET | `/t/{slug}/api/v1/branches/{branchId}/menu/availability/products` | Tenant | Bearer JWT | `src/backend/modules/branches.service.ts` | Service only |
| 53 | TenantBranchWifi | GET | `/t/{slug}/api/v1/branches/{branchId}/wifi/qr` | Tenant | Bearer JWT | `src/backend/modules/branches.service.ts` | Service only |
| 54 | TenantBranchWifi | POST | `/t/{slug}/api/v1/branches/{branchId}/wifi/qr/regenerate` | Tenant | Bearer JWT | `src/backend/modules/branches.service.ts` | Service only |
| 55 | TenantBranchWifi | PUT | `/t/{slug}/api/v1/branches/{branchId}/wifi/network` | Tenant | Bearer JWT | `src/backend/modules/branches.service.ts` | Service only |
| 56 | TenantCafeProfile | GET | `/t/{slug}/api/v1/cafe-profile` | Tenant | Bearer JWT | `src/backend/modules/tenant-profile.service.ts` | Integrated |
| 57 | TenantCafeProfile | PUT | `/t/{slug}/api/v1/cafe-profile` | Tenant | Bearer JWT | `src/backend/modules/tenant-profile.service.ts` | Service only |
| 58 | TenantCafeProfile | PUT | `/t/{slug}/api/v1/cafe-profile/logo` | Tenant | Bearer JWT | `src/backend/modules/tenant-profile.service.ts` | Service only |
| 59 | TenantDashboard | GET | `/t/{slug}/api/v1/dashboard` | Tenant | Bearer JWT | `src/backend/modules/tenant-profile.service.ts` | Integrated |
| 60 | TenantDashboard | GET | `/t/{slug}/api/v1/dashboard/leakage` | Tenant | Bearer JWT | `src/backend/modules/tenant-profile.service.ts` | Service only |
| 61 | TenantDashboard | GET | `/t/{slug}/api/v1/dashboard/{metric}` | Tenant | Bearer JWT | `src/backend/modules/tenant-profile.service.ts` | Service only |
| 62 | TenantGuestBills | GET | `/t/{slug}/api/v1/guest/bills/{billReference}/payments` | Public | None | `src/backend/modules/guest.service.ts` | Service only |
| 63 | TenantGuestBills | POST | `/t/{slug}/api/v1/guest/bills/{billReference}/refund-requests` | Public | None | `src/backend/modules/guest.service.ts` | Service only |
| 64 | TenantGuestBills | POST | `/t/{slug}/api/v1/guest/bills/{billReference}/payment-proofs` | Public | None | `src/backend/modules/guest.service.ts` | Service only |
| 65 | TenantGuestMedia | GET | `/t/{slug}/api/v1/guest/media/{key}` | Public | None | `src/backend/modules/guest.service.ts` | Service only |
| 66 | TenantGuestMutes | GET | `/t/{slug}/api/v1/guest-mutes` | Public | None | `src/backend/modules/guest.service.ts` | Service only |
| 67 | TenantGuestMutes | POST | `/t/{slug}/api/v1/guest-mutes` | Public | None | `src/backend/modules/guest.service.ts` | Service only |
| 68 | TenantGuestMutes | POST | `/t/{slug}/api/v1/guest-mutes/{muteId}/lift` | Public | None | `src/backend/modules/guest.service.ts` | Service only |
| 69 | TenantGuestMutes | GET | `/t/{slug}/api/v1/guest-mutes/summary` | Public | None | `src/backend/modules/guest.service.ts` | Service only |
| 70 | TenantGuestOrders | POST | `/t/{slug}/api/v1/guest/orders` | Public | None | `src/backend/modules/guest.service.ts` | Service only |
| 71 | TenantGuestOrders | GET | `/t/{slug}/api/v1/guest/orders/{publicReference}` | Public | None | `src/backend/modules/guest.service.ts` | Integrated |
| 72 | TenantGuestQr | GET | `/t/{slug}/api/v1/guest/qr/{code}` | Public | None | `src/backend/modules/guest.service.ts` | Integrated |
| 73 | TenantGuestQr | GET | `/t/{slug}/api/v1/guest/qr/{code}/menu` | Public | None | `src/backend/modules/guest.service.ts` | Integrated |
| 74 | TenantGuestQr | GET | `/t/{slug}/api/v1/guest/qr/{code}/banners` | Public | None | `src/backend/modules/guest.service.ts` | Service only |
| 75 | TenantGuestQr | POST | `/t/{slug}/api/v1/guest/qr/{code}/discovery` | Public | None | `src/backend/modules/guest.service.ts` | Service only |
| 76 | TenantGuestQr | GET | `/t/{slug}/api/v1/guest/qr/{code}/payment-options` | Public | None | `src/backend/modules/guest.service.ts` | Service only |
| 77 | TenantGuestReceipts | GET | `/t/{slug}/api/v1/guest/receipts/{billReference}` | Public | None | `src/backend/modules/guest.service.ts` | Service only |
| 78 | TenantGuestRefundRequests | GET | `/t/{slug}/api/v1/guest/refund-requests/{publicReference}` | Public | None | `src/backend/modules/guest.service.ts` | Service only |
| 79 | TenantGuestWifi | POST | `/t/{slug}/api/v1/guest/wifi/{code}/orders` | Public | None | `src/backend/modules/guest.service.ts` | Service only |
| 80 | TenantGuestWifi | GET | `/t/{slug}/api/v1/guest/wifi/{code}` | Public | None | `src/backend/modules/guest.service.ts` | Service only |
| 81 | TenantInsights | GET | `/t/{slug}/api/v1/insights` | Tenant | Bearer JWT | `src/backend/modules/tenant-profile.service.ts` | Integrated |
| 82 | TenantInventory | GET | `/t/{slug}/api/v1/inventory` | Tenant | Bearer JWT | `src/backend/modules/inventory.service.ts` | Integrated |
| 83 | TenantInventory | POST | `/t/{slug}/api/v1/inventory` | Tenant | Bearer JWT | `src/backend/modules/inventory.service.ts` | Service only |
| 84 | TenantInventory | GET | `/t/{slug}/api/v1/inventory/{id}` | Tenant | Bearer JWT | `src/backend/modules/inventory.service.ts` | Service only |
| 85 | TenantInventory | PUT | `/t/{slug}/api/v1/inventory/{id}` | Tenant | Bearer JWT | `src/backend/modules/inventory.service.ts` | Service only |
| 86 | TenantInventory | POST | `/t/{slug}/api/v1/inventory/{id}/deactivate` | Tenant | Bearer JWT | `src/backend/modules/inventory.service.ts` | Service only |
| 87 | TenantInventory | POST | `/t/{slug}/api/v1/inventory/{id}/reactivate` | Tenant | Bearer JWT | `src/backend/modules/inventory.service.ts` | Service only |
| 88 | TenantInventory | GET | `/t/{slug}/api/v1/inventory/branches/{branchId}/batches` | Tenant | Bearer JWT | `src/backend/modules/inventory.service.ts` | Service only |
| 89 | TenantInventory | POST | `/t/{slug}/api/v1/inventory/branches/{branchId}/batches` | Tenant | Bearer JWT | `src/backend/modules/inventory.service.ts` | Service only |
| 90 | TenantInventory | GET | `/t/{slug}/api/v1/inventory/stock` | Tenant | Bearer JWT | `src/backend/modules/inventory.service.ts` | Service only |
| 91 | TenantInventory | GET | `/t/{slug}/api/v1/inventory/alerts` | Tenant | Bearer JWT | `src/backend/modules/inventory.service.ts` | Service only |
| 92 | TenantInventory | GET | `/t/{slug}/api/v1/inventory/movements` | Tenant | Bearer JWT | `src/backend/modules/inventory.service.ts` | Service only |
| 93 | TenantMe | GET | `/t/{slug}/api/v1/me` | Tenant | Bearer JWT | `src/backend/modules/tenant-auth.service.ts` | Integrated |
| 94 | TenantMe | POST | `/t/{slug}/api/v1/me/password` | Tenant | Bearer JWT | `src/backend/modules/tenant-auth.service.ts` | Service only |
| 95 | TenantMenuCategories | GET | `/t/{slug}/api/v1/menu/categories` | Tenant | Bearer JWT | `src/backend/modules/menu.service.ts` | Integrated |
| 96 | TenantMenuCategories | POST | `/t/{slug}/api/v1/menu/categories` | Tenant | Bearer JWT | `src/backend/modules/menu.service.ts` | Service only |
| 97 | TenantMenuCategories | GET | `/t/{slug}/api/v1/menu/categories/{id}` | Tenant | Bearer JWT | `src/backend/modules/menu.service.ts` | Service only |
| 98 | TenantMenuCategories | PUT | `/t/{slug}/api/v1/menu/categories/{id}` | Tenant | Bearer JWT | `src/backend/modules/menu.service.ts` | Service only |
| 99 | TenantMenuCategories | POST | `/t/{slug}/api/v1/menu/categories/{id}/deactivate` | Tenant | Bearer JWT | `src/backend/modules/menu.service.ts` | Service only |
| 100 | TenantMenuCategories | POST | `/t/{slug}/api/v1/menu/categories/{id}/reactivate` | Tenant | Bearer JWT | `src/backend/modules/menu.service.ts` | Service only |
| 101 | TenantMenuImports | GET | `/t/{slug}/api/v1/menu/imports` | Tenant | Bearer JWT | `src/backend/modules/menu.service.ts` | Integrated |
| 102 | TenantMenuImports | POST | `/t/{slug}/api/v1/menu/imports` | Tenant | Bearer JWT | `src/backend/modules/menu.service.ts` | Service only |
| 103 | TenantMenuImports | GET | `/t/{slug}/api/v1/menu/imports/{id}` | Tenant | Bearer JWT | `src/backend/modules/menu.service.ts` | Service only |
| 104 | TenantMenuImports | POST | `/t/{slug}/api/v1/menu/imports/{id}/extract` | Tenant | Bearer JWT | `src/backend/modules/menu.service.ts` | Service only |
| 105 | TenantMenuImports | GET | `/t/{slug}/api/v1/menu/imports/{id}/items` | Tenant | Bearer JWT | `src/backend/modules/menu.service.ts` | Service only |
| 106 | TenantMenuImports | PUT | `/t/{slug}/api/v1/menu/imports/{id}/items/{itemId}` | Tenant | Bearer JWT | `src/backend/modules/menu.service.ts` | Service only |
| 107 | TenantMenuImports | DELETE | `/t/{slug}/api/v1/menu/imports/{id}/items/{itemId}` | Tenant | Bearer JWT | `src/backend/modules/menu.service.ts` | Service only |
| 108 | TenantMenuImports | POST | `/t/{slug}/api/v1/menu/imports/{id}/discard` | Tenant | Bearer JWT | `src/backend/modules/menu.service.ts` | Service only |
| 109 | TenantMenuImports | POST | `/t/{slug}/api/v1/menu/imports/{id}/apply` | Tenant | Bearer JWT | `src/backend/modules/menu.service.ts` | Service only |
| 110 | TenantOrders | GET | `/t/{slug}/api/v1/orders` | Tenant | Bearer JWT | `src/backend/modules/orders.service.ts` | Integrated |
| 111 | TenantOrders | GET | `/t/{slug}/api/v1/orders/{orderId}` | Tenant | Bearer JWT | `src/backend/modules/orders.service.ts` | Service only |
| 112 | TenantOrders | POST | `/t/{slug}/api/v1/orders/{orderId}/accept` | Tenant | Bearer JWT | `src/backend/modules/orders.service.ts` | Integrated |
| 113 | TenantOrders | POST | `/t/{slug}/api/v1/orders/{orderId}/reject` | Tenant | Bearer JWT | `src/backend/modules/orders.service.ts` | Service only |
| 114 | TenantOrders | POST | `/t/{slug}/api/v1/orders/assisted` | Tenant | Bearer JWT | `src/backend/modules/orders.service.ts` | Service only |
| 115 | TenantOrders | GET | `/t/{slug}/api/v1/orders/missed-summary` | Tenant | Bearer JWT | `src/backend/modules/orders.service.ts` | Service only |
| 116 | TenantPayments | GET | `/t/{slug}/api/v1/payments` | Tenant | Bearer JWT | `src/backend/modules/orders.service.ts` | Integrated |
| 117 | TenantPayments | GET | `/t/{slug}/api/v1/payments/{paymentId}/proof` | Tenant | Bearer JWT | `src/backend/modules/orders.service.ts` | Service only |
| 118 | TenantPayments | POST | `/t/{slug}/api/v1/payments/{paymentId}/confirm` | Tenant | Bearer JWT | `src/backend/modules/orders.service.ts` | Service only |
| 119 | TenantPayments | POST | `/t/{slug}/api/v1/payments/{paymentId}/reject` | Tenant | Bearer JWT | `src/backend/modules/orders.service.ts` | Service only |
| 120 | TenantPaymentSettings | GET | `/t/{slug}/api/v1/payment-settings` | Tenant | Bearer JWT | `src/backend/modules/orders.service.ts` | Service only |
| 121 | TenantPaymentSettings | PUT | `/t/{slug}/api/v1/payment-settings` | Tenant | Bearer JWT | `src/backend/modules/orders.service.ts` | Service only |
| 122 | TenantPermissions | GET | `/t/{slug}/api/v1/permissions` | Tenant | Bearer JWT | `src/backend/modules/staff.service.ts` | Service only |
| 123 | TenantPermissions | GET | `/t/{slug}/api/v1/role-presets` | Tenant | Bearer JWT | `src/backend/modules/staff.service.ts` | Service only |
| 124 | TenantPrintConnector | POST | `/t/{slug}/api/v1/connector/print/claim` | Tenant | Bearer JWT | `src/backend/modules/printing.service.ts` | Service only |
| 125 | TenantPrintConnector | POST | `/t/{slug}/api/v1/connector/print/jobs/{jobId}/succeeded` | Tenant | Bearer JWT | `src/backend/modules/printing.service.ts` | Service only |
| 126 | TenantPrintConnector | POST | `/t/{slug}/api/v1/connector/print/jobs/{jobId}/failed` | Tenant | Bearer JWT | `src/backend/modules/printing.service.ts` | Service only |
| 127 | TenantPrintConnectors | GET | `/t/{slug}/api/v1/branches/{branchId}/print-connectors` | Tenant | Bearer JWT | `src/backend/modules/printing.service.ts` | Service only |
| 128 | TenantPrintConnectors | POST | `/t/{slug}/api/v1/branches/{branchId}/print-connectors` | Tenant | Bearer JWT | `src/backend/modules/printing.service.ts` | Service only |
| 129 | TenantPrintConnectors | POST | `/t/{slug}/api/v1/branches/{branchId}/print-connectors/{connectorId}/revoke` | Tenant | Bearer JWT | `src/backend/modules/printing.service.ts` | Service only |
| 130 | TenantPrinters | GET | `/t/{slug}/api/v1/branches/{branchId}/printers` | Tenant | Bearer JWT | `src/backend/modules/printing.service.ts` | Service only |
| 131 | TenantPrinters | POST | `/t/{slug}/api/v1/branches/{branchId}/printers` | Tenant | Bearer JWT | `src/backend/modules/printing.service.ts` | Service only |
| 132 | TenantPrinters | PUT | `/t/{slug}/api/v1/branches/{branchId}/printers/{printerId}` | Tenant | Bearer JWT | `src/backend/modules/printing.service.ts` | Service only |
| 133 | TenantPrinters | POST | `/t/{slug}/api/v1/branches/{branchId}/printers/{printerId}/deactivate` | Tenant | Bearer JWT | `src/backend/modules/printing.service.ts` | Service only |
| 134 | TenantPrinters | POST | `/t/{slug}/api/v1/branches/{branchId}/printers/{printerId}/reactivate` | Tenant | Bearer JWT | `src/backend/modules/printing.service.ts` | Service only |
| 135 | TenantPrintJobs | GET | `/t/{slug}/api/v1/branches/{branchId}/print-jobs` | Tenant | Bearer JWT | `src/backend/modules/printing.service.ts` | Service only |
| 136 | TenantPrintJobs | POST | `/t/{slug}/api/v1/branches/{branchId}/print-jobs/{jobId}/cancel` | Tenant | Bearer JWT | `src/backend/modules/printing.service.ts` | Service only |
| 137 | TenantPrintJobs | POST | `/t/{slug}/api/v1/branches/{branchId}/print-jobs/{jobId}/requeue` | Tenant | Bearer JWT | `src/backend/modules/printing.service.ts` | Service only |
| 138 | TenantPrintRoutes | GET | `/t/{slug}/api/v1/branches/{branchId}/print-routes` | Tenant | Bearer JWT | `src/backend/modules/printing.service.ts` | Service only |
| 139 | TenantPrintRoutes | PUT | `/t/{slug}/api/v1/branches/{branchId}/print-routes` | Tenant | Bearer JWT | `src/backend/modules/printing.service.ts` | Service only |
| 140 | TenantProducts | GET | `/t/{slug}/api/v1/menu/products` | Tenant | Bearer JWT | `src/backend/modules/menu.service.ts` | Integrated |
| 141 | TenantProducts | POST | `/t/{slug}/api/v1/menu/products` | Tenant | Bearer JWT | `src/backend/modules/menu.service.ts` | Service only |
| 142 | TenantProducts | GET | `/t/{slug}/api/v1/menu/products/{id}` | Tenant | Bearer JWT | `src/backend/modules/menu.service.ts` | Service only |
| 143 | TenantProducts | PUT | `/t/{slug}/api/v1/menu/products/{id}` | Tenant | Bearer JWT | `src/backend/modules/menu.service.ts` | Service only |
| 144 | TenantProducts | POST | `/t/{slug}/api/v1/menu/products/{id}/deactivate` | Tenant | Bearer JWT | `src/backend/modules/menu.service.ts` | Service only |
| 145 | TenantProducts | POST | `/t/{slug}/api/v1/menu/products/{id}/reactivate` | Tenant | Bearer JWT | `src/backend/modules/menu.service.ts` | Service only |
| 146 | TenantProductStationAssignments | GET | `/t/{slug}/api/v1/branches/{branchId}/menu/products/{productId}/station-assignment` | Tenant | Bearer JWT | `src/backend/modules/menu.service.ts` | Service only |
| 147 | TenantProductStationAssignments | PUT | `/t/{slug}/api/v1/branches/{branchId}/menu/products/{productId}/station-assignment` | Tenant | Bearer JWT | `src/backend/modules/menu.service.ts` | Service only |
| 148 | TenantPromoBanners | GET | `/t/{slug}/api/v1/promotions/banners` | Tenant | Bearer JWT | `src/backend/modules/menu.service.ts` | Service only |
| 149 | TenantPromoBanners | POST | `/t/{slug}/api/v1/promotions/banners` | Tenant | Bearer JWT | `src/backend/modules/menu.service.ts` | Service only |
| 150 | TenantPromoBanners | GET | `/t/{slug}/api/v1/promotions/banners/{id}` | Tenant | Bearer JWT | `src/backend/modules/menu.service.ts` | Service only |
| 151 | TenantPromoBanners | PUT | `/t/{slug}/api/v1/promotions/banners/{id}` | Tenant | Bearer JWT | `src/backend/modules/menu.service.ts` | Service only |
| 152 | TenantPromoBanners | PUT | `/t/{slug}/api/v1/promotions/banners/order` | Tenant | Bearer JWT | `src/backend/modules/menu.service.ts` | Service only |
| 153 | TenantPromoBanners | POST | `/t/{slug}/api/v1/promotions/banners/{id}/deactivate` | Tenant | Bearer JWT | `src/backend/modules/menu.service.ts` | Service only |
| 154 | TenantPromoBanners | POST | `/t/{slug}/api/v1/promotions/banners/{id}/reactivate` | Tenant | Bearer JWT | `src/backend/modules/menu.service.ts` | Service only |
| 155 | TenantReceipts | GET | `/t/{slug}/api/v1/receipts/{receiptId}` | Tenant | Bearer JWT | `src/backend/modules/orders.service.ts` | Service only |
| 156 | TenantRefundRequests | GET | `/t/{slug}/api/v1/refund-requests` | Tenant | Bearer JWT | `src/backend/modules/orders.service.ts` | Service only |
| 157 | TenantRefundRequests | GET | `/t/{slug}/api/v1/refund-requests/{refundRequestId}` | Tenant | Bearer JWT | `src/backend/modules/orders.service.ts` | Service only |
| 158 | TenantRefundRequests | POST | `/t/{slug}/api/v1/refund-requests/{refundRequestId}/assign` | Tenant | Bearer JWT | `src/backend/modules/orders.service.ts` | Service only |
| 159 | TenantRefundRequests | POST | `/t/{slug}/api/v1/refund-requests/{refundRequestId}/status` | Tenant | Bearer JWT | `src/backend/modules/orders.service.ts` | Service only |
| 160 | TenantRefundRequests | GET | `/t/{slug}/api/v1/refund-requests/{refundRequestId}/attachments/{attachmentId}` | Tenant | Bearer JWT | `src/backend/modules/orders.service.ts` | Service only |
| 161 | TenantRoles | GET | `/t/{slug}/api/v1/roles` | Tenant | Bearer JWT | `src/backend/modules/staff.service.ts` | Service only |
| 162 | TenantRoles | POST | `/t/{slug}/api/v1/roles` | Tenant | Bearer JWT | `src/backend/modules/staff.service.ts` | Service only |
| 163 | TenantRoles | GET | `/t/{slug}/api/v1/roles/{roleId}` | Tenant | Bearer JWT | `src/backend/modules/staff.service.ts` | Service only |
| 164 | TenantRoles | PUT | `/t/{slug}/api/v1/roles/{roleId}` | Tenant | Bearer JWT | `src/backend/modules/staff.service.ts` | Service only |
| 165 | TenantRoles | DELETE | `/t/{slug}/api/v1/roles/{roleId}` | Tenant | Bearer JWT | `src/backend/modules/staff.service.ts` | Service only |
| 166 | TenantStaff | GET | `/t/{slug}/api/v1/staff` | Tenant | Bearer JWT | `src/backend/modules/staff.service.ts` | Integrated |
| 167 | TenantStaff | POST | `/t/{slug}/api/v1/staff` | Tenant | Bearer JWT | `src/backend/modules/staff.service.ts` | Service only |
| 168 | TenantStaff | GET | `/t/{slug}/api/v1/staff/{staffId}` | Tenant | Bearer JWT | `src/backend/modules/staff.service.ts` | Service only |
| 169 | TenantStaff | PUT | `/t/{slug}/api/v1/staff/{staffId}` | Tenant | Bearer JWT | `src/backend/modules/staff.service.ts` | Service only |
| 170 | TenantStaff | POST | `/t/{slug}/api/v1/staff/{staffId}/deactivate` | Tenant | Bearer JWT | `src/backend/modules/staff.service.ts` | Service only |
| 171 | TenantStaff | POST | `/t/{slug}/api/v1/staff/{staffId}/reactivate` | Tenant | Bearer JWT | `src/backend/modules/staff.service.ts` | Service only |
| 172 | TenantStaff | POST | `/t/{slug}/api/v1/staff/{staffId}/reset-password` | Tenant | Bearer JWT | `src/backend/modules/staff.service.ts` | Service only |
| 173 | TenantStaff | PUT | `/t/{slug}/api/v1/staff/{staffId}/roles` | Tenant | Bearer JWT | `src/backend/modules/staff.service.ts` | Service only |
| 174 | TenantStaff | PUT | `/t/{slug}/api/v1/staff/{staffId}/permissions` | Tenant | Bearer JWT | `src/backend/modules/staff.service.ts` | Service only |
| 175 | TenantStaff | GET | `/t/{slug}/api/v1/staff/{staffId}/effective-permissions` | Tenant | Bearer JWT | `src/backend/modules/staff.service.ts` | Service only |
| 176 | TenantStaff | PUT | `/t/{slug}/api/v1/staff/{staffId}/stations` | Tenant | Bearer JWT | `src/backend/modules/staff.service.ts` | Service only |
| 177 | TenantStations | GET | `/t/{slug}/api/v1/branches/{branchId}/stations` | Tenant | Bearer JWT | `src/backend/modules/printing.service.ts` | Service only |
| 178 | TenantStations | POST | `/t/{slug}/api/v1/branches/{branchId}/stations` | Tenant | Bearer JWT | `src/backend/modules/printing.service.ts` | Service only |
| 179 | TenantStations | GET | `/t/{slug}/api/v1/branches/{branchId}/stations/{stationId}` | Tenant | Bearer JWT | `src/backend/modules/printing.service.ts` | Service only |
| 180 | TenantStations | PUT | `/t/{slug}/api/v1/branches/{branchId}/stations/{stationId}` | Tenant | Bearer JWT | `src/backend/modules/printing.service.ts` | Service only |
| 181 | TenantStations | POST | `/t/{slug}/api/v1/branches/{branchId}/stations/{stationId}/deactivate` | Tenant | Bearer JWT | `src/backend/modules/printing.service.ts` | Service only |
| 182 | TenantStations | POST | `/t/{slug}/api/v1/branches/{branchId}/stations/{stationId}/reactivate` | Tenant | Bearer JWT | `src/backend/modules/printing.service.ts` | Service only |
| 183 | TenantSubscription | GET | `/t/{slug}/api/v1/subscription` | Tenant | Bearer JWT | `src/backend/modules/tenant-profile.service.ts` | Integrated |
| 184 | TenantSubscription | GET | `/t/{slug}/api/v1/subscription/history` | Tenant | Bearer JWT | `src/backend/modules/tenant-profile.service.ts` | Service only |
| 185 | TenantSubscription | POST | `/t/{slug}/api/v1/subscription/renewal/{renewalId}/approve` | Tenant | Bearer JWT | `src/backend/modules/tenant-profile.service.ts` | Service only |
| 186 | TenantSubscription | POST | `/t/{slug}/api/v1/subscription/renewal/{renewalId}/decline` | Tenant | Bearer JWT | `src/backend/modules/tenant-profile.service.ts` | Service only |
| 187 | TenantSubscription | PUT | `/t/{slug}/api/v1/subscription/next-plan` | Tenant | Bearer JWT | `src/backend/modules/tenant-profile.service.ts` | Service only |
| 188 | TenantTables | GET | `/t/{slug}/api/v1/branches/{branchId}/tables` | Tenant | Bearer JWT | `src/backend/modules/tables.service.ts` | Integrated |
| 189 | TenantTables | POST | `/t/{slug}/api/v1/branches/{branchId}/tables` | Tenant | Bearer JWT | `src/backend/modules/tables.service.ts` | Service only |
| 190 | TenantTables | POST | `/t/{slug}/api/v1/branches/{branchId}/tables/bulk-add` | Tenant | Bearer JWT | `src/backend/modules/tables.service.ts` | Service only |
| 191 | TenantTables | POST | `/t/{slug}/api/v1/branches/{branchId}/tables/bulk-deactivate-highest` | Tenant | Bearer JWT | `src/backend/modules/tables.service.ts` | Service only |
| 192 | TenantTables | GET | `/t/{slug}/api/v1/branches/{branchId}/tables/{tableId}` | Tenant | Bearer JWT | `src/backend/modules/tables.service.ts` | Service only |
| 193 | TenantTables | PUT | `/t/{slug}/api/v1/branches/{branchId}/tables/{tableId}` | Tenant | Bearer JWT | `src/backend/modules/tables.service.ts` | Service only |
| 194 | TenantTables | POST | `/t/{slug}/api/v1/branches/{branchId}/tables/{tableId}/deactivate` | Tenant | Bearer JWT | `src/backend/modules/tables.service.ts` | Service only |
| 195 | TenantTables | POST | `/t/{slug}/api/v1/branches/{branchId}/tables/{tableId}/reactivate` | Tenant | Bearer JWT | `src/backend/modules/tables.service.ts` | Service only |
| 196 | TenantTables | GET | `/t/{slug}/api/v1/branches/{branchId}/tables/{tableId}/qr` | Tenant | Bearer JWT | `src/backend/modules/tables.service.ts` | Service only |
| 197 | TenantTables | GET | `/t/{slug}/api/v1/branches/{branchId}/tables/qr-sheet` | Tenant | Bearer JWT | `src/backend/modules/tables.service.ts` | Service only |
| 198 | TenantTables | POST | `/t/{slug}/api/v1/branches/{branchId}/tables/{tableId}/qr/regenerate` | Tenant | Bearer JWT | `src/backend/modules/tables.service.ts` | Service only |
| 199 | TenantWifi | GET | `/t/{slug}/api/v1/wifi/settings` | Tenant | Bearer JWT | `src/backend/modules/wifi.service.ts` | Service only |
| 200 | TenantWifi | PUT | `/t/{slug}/api/v1/wifi/settings` | Tenant | Bearer JWT | `src/backend/modules/wifi.service.ts` | Service only |
| 201 | TenantWifi | GET | `/t/{slug}/api/v1/wifi/issued` | Tenant | Bearer JWT | `src/backend/modules/wifi.service.ts` | Service only |
| 202 | TenantWifiPackages | GET | `/t/{slug}/api/v1/wifi/packages` | Tenant | Bearer JWT | `src/backend/modules/wifi.service.ts` | Integrated |
| 203 | TenantWifiPackages | POST | `/t/{slug}/api/v1/wifi/packages` | Tenant | Bearer JWT | `src/backend/modules/wifi.service.ts` | Service only |
| 204 | TenantWifiPackages | GET | `/t/{slug}/api/v1/wifi/packages/{packageId}` | Tenant | Bearer JWT | `src/backend/modules/wifi.service.ts` | Service only |
| 205 | TenantWifiPackages | PUT | `/t/{slug}/api/v1/wifi/packages/{packageId}` | Tenant | Bearer JWT | `src/backend/modules/wifi.service.ts` | Service only |
| 206 | TenantWifiPackages | POST | `/t/{slug}/api/v1/wifi/packages/{packageId}/deactivate` | Tenant | Bearer JWT | `src/backend/modules/wifi.service.ts` | Service only |
| 207 | TenantWifiPackages | POST | `/t/{slug}/api/v1/wifi/packages/{packageId}/reactivate` | Tenant | Bearer JWT | `src/backend/modules/wifi.service.ts` | Service only |
| 208 | TenantWifiVouchers | POST | `/t/{slug}/api/v1/wifi/packages/{packageId}/vouchers/import` | Tenant | Bearer JWT | `src/backend/modules/wifi.service.ts` | Service only |
| 209 | TenantWifiVouchers | GET | `/t/{slug}/api/v1/wifi/packages/{packageId}/vouchers/summary` | Tenant | Bearer JWT | `src/backend/modules/wifi.service.ts` | Service only |
| 210 | TenantWifiVouchers | POST | `/t/{slug}/api/v1/wifi/packages/{packageId}/vouchers/void` | Tenant | Bearer JWT | `src/backend/modules/wifi.service.ts` | Service only |