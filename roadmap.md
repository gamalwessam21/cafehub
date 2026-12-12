# CafeHub prototype roadmap

- [x] Polish landing page (design system, reveals, responsive, Arabic/English)
- [x] App foundation: shared demo data, demo account switcher, language, role-aware navigation
- [x] Café onboarding (register → pay → admin approval → provisioning → owner sign-in)
- [x] Super Admin console
- [x] Owner portal: dashboard, orders & bills, menu (+ photo import), tables & QR, branches, WiFi, staff & attendance, inventory, reports, insights, profile
- [x] Staff workspace: live orders, assisted order, bills, station tickets, attendance
- [x] Guest QR ordering: menu, customization, basket, WiFi, order tracking, cash/online payment, receipt
- [x] Demo hub with guided journeys A–K and reset
- [x] Business-rule tests

## Correction pass (UI/UX recovery brief)
- [x] Fix Arabic hero composition (no image flipping, direction-aware floating cards, CTA order)
- [x] Global RTL/LTR audit: only directional icons mirrored; sidebars, tables, charts, dialogs
- [x] Unify dashboard visual system (owner + admin share tokens, cards, spacing, header, sidebar)
- [x] Owner dashboard: header controls (branch, date range + custom, refresh), KPIs w/ comparison + tooltips, revenue w/ previous period, orders analytics (status, QR vs captain, over time, recent), best sellers w/ images, peak hours, payment split from payment records, WiFi attach, leakage indicators, inventory alerts, AI insights, activity, collapsible sections
- [x] Owner portal navigation grouped; add missing modules (notifications, settings, subscription, stock movement history, receipts/print status)
- [x] Super Admin: overview KPIs, payment history, status visuals, filters
- [x] Motion system consistency + reduced motion
- [x] Responsive audit 1440/1280/1024/768/390/360
- [x] Verify with Playwright (AR/EN hero, dashboards, filters)

## Migration
- [x] Original 26 landing pictures restored from the live site (replaced the recreated ones)
- [x] Hero / sign-in device spacing, Arabic–English image review, small-screen overflow fixes
- [x] Hero fits the first screen, larger devices, softer Arabic laptop angle; auth pages use a café-opening picture; scroll-once animations, hero entrance sequence, page transitions
