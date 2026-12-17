# CafeHub Photography & Image Slots Audit

## Existing Bundled Menu Photographs (`src/assets/menu/`)
All 12 existing menu product photographs are cohesive, warm cream-toned studio-quality JPEGs bundled directly by Vite (no broken external URLs, no layout shift inside fixed aspect/square containers):

| File | Size (bytes) | Primary Usage |
|---|---:|---|
| `cappuccino.jpg` | 73,148 | Guest Menu, Customizer, Owner Menu/Dashboard, Staff New Order |
| `cheesecake.jpg` | 85,924 | Guest Menu, Customizer, Owner Menu/Dashboard, Staff New Order |
| `club-sandwich.jpg` | 89,189 | Guest Menu, Customizer, Owner Menu/Dashboard, Staff New Order |
| `croissant.jpg` | 81,788 | Guest Menu, Customizer, Owner Menu/Dashboard, Staff New Order |
| `espresso.jpg` | 55,853 | Guest Menu, Customizer, Owner Menu/Dashboard, Staff New Order |
| `hibiscus.jpg` | 104,496 | Guest Menu, Customizer, Owner Menu/Dashboard, Staff New Order |
| `iced-latte.jpg` | 61,710 | Guest Menu, Customizer, Owner Menu/Dashboard, Staff New Order |
| `matcha.jpg` | 64,299 | Guest Menu, Customizer, Owner Menu/Dashboard, Staff New Order |
| `mint-lemonade.jpg` | 83,732 | Guest Menu, Customizer, Owner Menu/Dashboard, Staff New Order |
| `molten-cake.jpg` | 85,862 | Guest Menu, Customizer, Owner Menu/Dashboard, Staff New Order |
| `turkish-coffee.jpg` | 94,876 | Guest Menu, Customizer, Owner Menu/Dashboard, Staff New Order |
| `v60.jpg` | 82,674 | Guest Menu, Customizer, Owner Menu/Dashboard, Staff New Order |

## Landing Page Assets (`src/assets/lp/*.asset.json`)
- Landing page visuals (`heroLaptop`, `heroLaptopRtl`, `heroPhone`, `heroMuffin`, `heroPodium`, `heroSplash`, `heroLeaves*`, `appPhones`, `appCup`, `appSoda`, `appLeave`, `authVisual`, `pricingCoffeeBag`, `pricingIcedCoffee`) are **transparent layered cut-outs + RTL variants** hosted via Lovable's `/__l5e/assets-v1/...` asset manifests.
- Per **Strict Design Preservation**, none of these layered cut-outs were replaced with rectangular stock photography, as doing so would break the landing page's composition, aspect ratios, and RTL mirroring rules.

## Enhancements Applied (Zero Layout Change)
Added localized `alt={L(p.name)}`, `decoding="async"`, and graceful `onError` hide fallback to product `<img>` tags in:
- `src/features/guest/pages/GuestMenuPage.tsx`
- `src/components/menu/Customizer.tsx`
- `src/features/owner/pages/OwnerMenuPage.tsx`
- `src/features/staff/pages/StaffNewOrderPage.tsx`
- `src/features/owner/pages/OwnerDashboardPage.tsx`

No external stock image URLs or unverified third-party assets were introduced, and no layout, spacing, color, typography, or component geometry was altered.
