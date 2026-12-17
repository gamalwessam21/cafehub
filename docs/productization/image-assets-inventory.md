# CafeHub Image Assets Inventory (`project-images.zip`)

All 42 assets from `project-images.zip` were extracted into the repository and wired for Vite/Vercel bundling:

1. **Public (`public/favicon.ico`)**: Site favicon (`20,373` bytes).
2. **Landing & Auth (`src/assets/lp/`, 29 files)**: `app-cup.png`, `app-leave.png`, `app-phones.png`, `app-soda.png`, `cafe-management-kit.webp`, `faq-faq.png`, `features-featuresmuffin.png`, `features-qr-order.png`, `footer-footer-bg.png`, `hero-laptop-rtl-front.png`, `hero-laptop.png`, `hero-leaves-1-rtl.png`, `hero-leaves-1.png`, `hero-leaves-2-rtl.png`, `hero-leaves-2.png`, `hero-muffin.png`, `hero-phone-tight.png`, `hero-phone.png`, `hero-podium-rtl.png`, `hero-podium.png`, `hero-splash-rtl.png`, `hero-splash.png`, `images-auth-left-bg.png`, `logo-navlogo.png`, `pricing-coffee-bag.png`, `pricing-iced-coffee.png`, `pricing-leaves.png`, `qr-cup.png`, `qr-leave.png`.
   - `src/assets/lp/index.ts` now imports these local files directly instead of `.asset.json` `/__l5e/assets-v1/...` URLs.
   - `hero-phone.png` is preserved in `src/assets/lp/`; `LP.heroPhone` uses `hero-phone-tight.png` (trimmed margins) to preserve hero geometry.
3. **Menu Photography (`src/assets/menu/`, 12 files)**: `cappuccino.jpg`, `cheesecake.jpg`, `club-sandwich.jpg`, `croissant.jpg`, `espresso.jpg`, `hibiscus.jpg`, `iced-latte.jpg`, `matcha.jpg`, `mint-lemonade.jpg`, `molten-cake.jpg`, `turkish-coffee.jpg`, `v60.jpg` — bundled via `src/state/demo/images.ts` with `alt` text, `decoding="async"`, and `onError` fallbacks.
