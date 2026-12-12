<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules (CafeHub prototype)

- Frontend-only prototype: all data lives in one persisted zustand store (`src/lib/demo/store.ts`, seeded by `seed.ts`); screens mutate data only through `demo.*` actions so every role sees the same state. Why: guest, staff, owner and admin views must stay connected without a backend.
- Every tunable prototype value (plans, prices, delays, reasons, OCR sample, WiFi rules) lives in `src/lib/demo/config.ts`. Why: these are TBD business assumptions, not approved decisions.
- Derived numbers (bill totals/settlement mode, stock on hand, KPIs, insights) are computed in `src/lib/demo/selectors.ts`, never stored. Why: avoids drift between screens.
- App areas (`/owner`, `/staff`, `/admin`, `/t/*`, `/demo`, onboarding) use `ssr: false`; only the landing page is server-rendered. Why: localStorage-backed state would otherwise hydration-mismatch.
- UI copy is bilingual inline via `t(en, ar)` / `L(localized)` from `src/lib/i18n`; Arabic is the default, language persists in the `cafehub_lang` cookie, and layouts use logical (start/end) utilities for RTL. Why: one source of copy per string, true RTL.
- Do not export helpers from route files; shared hooks/utilities go in `src/components/*` or `src/lib/*`. Why: route files are code-split.
- Business rules are covered by `src/lib/demo/rules.test.ts`; extend it when changing ordering, billing, WiFi, inventory or onboarding rules.
- tsconfig has `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` and `noPropertyAccessFromIndexSignature` disabled. Why: prototype-scale record lookups would need pervasive non-null noise.
- RTL never CSS-mirrors images (the hero laptop instead has a pre-rendered right-facing `heroLaptopRtl` copy with a readable screen, used in Arabic); only directional icons (arrows/chevrons) use `flip-rtl`. Edge-bleeding landing decor uses `*-rtl` asset variants or the `decor-mirror-rtl` utility (pure leaves/splashes only); cups, bags and product shots keep physical left/right positions. Why: mirrored photos and product shots look wrong in Arabic.
- Owner and Admin share one card language: `Section` (optional `collapseId` remembers folding), `StatCard`, `PageHeader`, and chart colours from `--chart-*` tokens. Why: both dashboards must read as one product.
- Dashboard comparisons use `previousRange` (same window shifted back) and are hidden when demo history does not cover the whole previous window. Hybrid is a bill settlement mode; money is always attributed to underlying Cash/Online payment records. Why: avoid misleading deltas and double counting.
- UI preferences (date range, folded sections) persist per device via `usePersistentState` (`cafehub_ui:*` localStorage keys), separate from demo data. Why: resetting demo data must not wipe view preferences, and vice versa.
- Motion is CSS-only and one-shot: landing blocks use `Reveal`, dashboard cards use `Section` (`useSeenOnce`), the hero uses `.hero-seq`/`.hero-vis` step delays, routes cross-fade via `defaultViewTransition` (path changes only). Animate only opacity/transform and keep the reduced-motion overrides in `styles.css`. Why: scroll-triggered once, no layout shift, no animation library.
- The landing hero is sized to `100svh` minus the navbar; desktop device positions are container-width (`cqw`) offsets from the bottom, not % of height. Why: the composition must keep its shape at any screen height.
