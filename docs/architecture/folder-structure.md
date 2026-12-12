# CafeHub Folder Structure (After Phase 2)

This document reflects the **actual** current directory structure after Phase 2 (Subphases 2.1–2.4).

```text
src/
├── app/
│   ├── components/
│   │   ├── NotificationsBell.tsx   # Demo notifications popover for workspace headers
│   │   └── RoleGate.tsx            # Workspace role guard
│   ├── config/
│   │   └── app.config.ts           # Typed DataSourceMode ("demo" | "api" | "hybrid"), defaults to "demo"
│   └── providers/
│       ├── AppProviders.tsx        # Root composition: QueryProvider -> I18nProvider -> DirectionProvider + DemoSwitcher
│       ├── DirectionProvider.tsx   # Radix DirectionProvider + TooltipProvider + Toaster
│       └── QueryProvider.tsx       # Request-scoped QueryClientProvider
│
├── features/
│   ├── landing/
│   │   ├── components/             # 11 landing sections (Navbar, Hero, TrustBar, Features, OurStory, AppShowcase, Testimonials, Pricing, Faq, Footer, SectionHeading)
│   │   └── pages/
│   │       └── LandingPage.tsx     # Public landing page (rendered by src/routes/index.tsx)
│   ├── authentication/
│   │   └── pages/
│   │       ├── LoginPage.tsx       # Demo sign-in page (rendered by src/routes/login.tsx, ssr: false)
│   │       └── ForgotPasswordPage.tsx # Password reset request page (rendered by src/routes/forgot-password.tsx)
│   ├── onboarding/
│   │   └── pages/
│   │       ├── GetStartedPage.tsx  # 4-step café registration & checkout (src/routes/get-started.tsx, ssr: false)
│   │       └── OnboardingRequestPage.tsx # Registration status tracker (src/routes/onboarding.$requestId.tsx, ssr: false)
│   ├── demo/
│   │   ├── components/
│   │   │   ├── DemoSwitcher.tsx    # Floating demo role/account switcher + ROLE_META/roleHome
│   │   │   └── ProvisioningRunner.tsx # Background demo provisioning simulation
│   │   └── pages/
│   │       └── DemoPage.tsx        # Live demo hub & guided journeys (src/routes/demo.tsx, ssr: false)
│   ├── admin/
│   │   ├── components/
│   │   │   └── AdminLayout.tsx     # Super Admin shell + RoleGate(["super_admin"])
│   │   └── pages/                  # 9 Admin pages (Dashboard, Audit, Provisioning, Requests, RequestDetails, Settings, Subscriptions, Tenants, TenantDetails)
│   ├── owner/
│   │   ├── components/             # OwnerLayout, BranchFilter, InsightCard, ProductEditor, RangeTabs
│   │   ├── hooks/
│   │   │   └── scope.ts            # useOwnerScope, useRange
│   │   ├── utils/                  # csv.ts, printQr.ts
│   │   └── pages/                  # 16 Owner pages (Dashboard, Branches, Insights, Inventory, Menu, MenuImport, Notifications, Orders, Payments, Profile, Reports, Settings, Staff, Subscription, Tables, Wifi)
│   ├── staff/
│   │   ├── components/
│   │   │   └── StaffLayout.tsx     # Staff workspace shell + RoleGate(["captain", "barista"])
│   │   ├── hooks/                  # scope.ts (useStaffScope), useNewOrderAlert.ts
│   │   └── pages/                  # 5 Staff pages (StaffDashboardPage, StaffAttendancePage, StaffBillsPage, StaffKitchenPage, StaffNewOrderPage)
│   └── guest/
│       ├── components/             # GuestFrame.tsx, GuestLayout.tsx (mobile-first guest QR layout & table guard)
│       └── pages/                  # GuestMenuPage.tsx, GuestOrderPage.tsx (/t/$tableId/*)
│
├── shared/
│   ├── components/
│   │   ├── ui/                     # 46 Radix/shadcn primitives + 9 composed reusable widgets (Charts, ConfirmDialog, EmptyState, Field, Pager, QrCard, SearchInput, StatCard, StatusBadge)
│   │   ├── layouts/                # AppShell, AuthLayout, PageHeader
│   │   └── brand/                  # CountUp, DemoTag, LanguageSwitch, Logo, Reveal
│   ├── hooks/
│   │   ├── use-hydrated.ts         # SSR/hydration safe mount check
│   │   ├── use-mobile.tsx          # Viewport breakpoint hook
│   │   ├── use-persistent-state.ts # localStorage-backed UI preference hook (cafehub_ui:*)
│   │   └── use-seen-once.ts        # One-shot IntersectionObserver reveal hook
│   └── utils/
│       ├── cn.ts                   # clsx + tailwind-merge helper
│       └── table-url.ts            # Shared table QR URL builder (${origin}/t/${id}?v=${qrToken})
│
├── assets/
│   ├── lp/index.ts                 # Shared LP asset manifest (moved from components/landing/assets.ts)
│   └── menu/                       # Menu item photos
│
├── state/
│   └── demo/                       # Shared Zustand Demo System ("cafehub-demo", seed, selectors, config, rules.test.ts)
├── i18n/
│   └── index.tsx                   # Bilingual AR/EN + RTL/LTR cookie provider (cafehub_lang)
├── routes/                         # TanStack Router file-based routes (46 .tsx files incl. __root.tsx) + README.md
├── components/                     # Cross-role Demo-domain components pending Subphase 2.4 (menu/Customizer.tsx, orders/{BillPanel,OrderDetail,OrderFeed,Receipt}.tsx)
├── lib/
│   ├── error-capture.ts
│   ├── error-page.ts
│   └── lovable-error-reporting.ts
├── assets/                         # Landing (lp/) and menu (menu/) static assets
├── test/                           # Test setup and routing tests
├── router.tsx                      # Per-request QueryClient + TanStack Router factory
├── routeTree.gen.ts                # Auto-generated by TanStack Router (never edit manually)
├── server.ts                       # Nitro SSR entry wrapper
├── start.ts                        # TanStack Start CSRF & error middleware
└── styles.css                      # Tailwind v4 design tokens, RTL utilities, motion keyframes
```
