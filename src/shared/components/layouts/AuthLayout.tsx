import type { ReactNode } from "react";
import { Boxes, QrCode, ReceiptText, TrendingUp } from "lucide-react";
import { Logo } from "@/shared/components/brand/Logo";
import { LanguageSwitch } from "@/shared/components/brand/LanguageSwitch";
import { LP } from "@/assets/lp";
import { useI18n } from "@/i18n";

export function AuthLayout({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  const { t, dir } = useI18n();
  const rtl = dir === "rtl";
  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
      <div className="flex min-h-screen flex-col">
        <header className="flex h-[72px] items-center justify-between px-5 sm:px-10">
          <Logo />
          <LanguageSwitch />
        </header>
        <main className="page-enter flex flex-1 items-start justify-center px-5 pb-16 pt-4 sm:px-10 lg:items-center">
          <div className="w-full max-w-xl">{children}</div>
        </main>
      </div>
      <aside className="relative hidden bg-hero lg:block">
        {/* Stays in view while long forms scroll. One café-management picture (POS tablet, QR stand, printer, card reader) for every auth page and both languages:
            it has no reading direction, so only the edge-cut leaves swap to their RTL copy. */}
        <div className="sticky top-0 flex h-screen flex-col overflow-hidden">
          <img src={rtl ? LP.heroLeaves1Rtl : LP.heroLeaves1} alt="" className="auth-enter absolute end-0 top-0 w-[58%] opacity-80" />
          {/* Backdrop that fills the panel: a dotted field fading out from the centre, a warm glow and two thin rings behind the kit. */}
          <div aria-hidden className="auth-dots auth-enter pointer-events-none absolute inset-0" />
          <div className="relative flex min-h-0 flex-1 flex-col items-center justify-center gap-5 px-[7%] pt-[8%]">
            {/* Sized from the picture's own 9:8 shape so the floating chips keep their place at any panel size. */}
            <div className="auth-enter auth-enter-rise relative aspect-[9/8] w-[min(100%,60vh)]" style={{ animationDelay: "160ms" }}>
              <span aria-hidden className="absolute left-1/2 top-1/2 aspect-square w-[118%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-sand/45 blur-3xl" />
              <span aria-hidden className="absolute left-1/2 top-1/2 aspect-square w-[112%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary/10" />
              <span aria-hidden className="absolute left-1/2 top-1/2 aspect-square w-[142%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-primary/10" />
              {/* Soft ground shadow so the kit reads as standing in the panel, not pasted on it. */}
              <span aria-hidden className="absolute inset-x-[12%] bottom-[-3%] h-[14%] rounded-[50%] bg-primary/25 blur-2xl" />
              <img src={LP.authVisual} alt="" className="float-slower relative size-full object-contain" />
              {/* Chips sit on the picture's empty corners (physical left/right: the picture itself never flips). */}
              <div dir={dir} className="auth-enter auth-enter-rise absolute left-[-8%] top-[12%]" style={{ animationDelay: "520ms" }}>
                <div className="float-slow flex items-center gap-2.5 rounded-2xl bg-card/95 px-3.5 py-2.5 shadow-pop backdrop-blur">
                  <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-sand text-primary"><QrCode className="size-4" /></span>
                  <span className="text-start leading-tight">
                    <span className="block text-xs font-bold text-ink">{t("New QR order", "طلب جديد بالـQR")}</span>
                    <span className="block text-[11px] text-muted-foreground">{t("Table 4 · 3 items", "ترابيزة 4 · 3 أصناف")}</span>
                  </span>
                </div>
              </div>
              <div dir={dir} className="auth-enter auth-enter-rise absolute bottom-[4%] left-[-6%]" style={{ animationDelay: "640ms" }}>
                <div className="float-slower flex items-center gap-2.5 rounded-2xl bg-card/95 px-3.5 py-2.5 shadow-pop backdrop-blur">
                  <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-success/15 text-success"><TrendingUp className="size-4" /></span>
                  <span className="text-start leading-tight">
                    <span className="block text-[11px] text-muted-foreground">{t("Today's sales", "مبيعات النهارده")}</span>
                    <span dir="ltr" className="num block text-sm font-bold text-ink">+12%</span>
                  </span>
                </div>
              </div>
            </div>
            <ul className="auth-enter auth-enter-rise relative flex flex-wrap justify-center gap-2" style={{ animationDelay: "420ms" }}>
              {[
                [QrCode, t("QR ordering", "طلب بالـQR")],
                [ReceiptText, t("Bills & payments", "فواتير ودفع")],
                [Boxes, t("Stock & reports", "مخزون وتقارير")],
              ].map(([Icon, label]) => {
                const I = Icon as typeof QrCode;
                return (
                  <li key={label as string} className="flex items-center gap-1.5 rounded-full border border-primary/10 bg-card/70 px-3 py-1.5 text-xs font-semibold text-ink backdrop-blur">
                    <I className="size-3.5 text-secondary" />{label as string}
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="auth-enter auth-enter-rise relative mx-10 mb-10 mt-5 rounded-2xl bg-card/90 p-6 shadow-pop backdrop-blur" style={{ animationDelay: "320ms" }}>
            {aside ?? (
              <>
                <p className="font-script text-3xl text-secondary">{t("Welcome to CafeHub", "أهلًا بك في CafeHub")}</p>
                <p className="mt-2 text-sm text-muted-foreground">{t("Register → choose a plan → pay → our team reviews → your café workspace is prepared automatically.", "سجّل ← اختر باقة ← ادفع ← يراجع فريقنا ← تُجهز مساحة مقهاك تلقائيًا.")}</p>
              </>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}

export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="mb-8 flex items-center gap-2" aria-label="Progress">
      {steps.map((s, i) => (
        <li key={s} className="flex flex-1 items-center gap-2">
          <span className={`num grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold transition-colors duration-300 ${i < current ? "bg-success text-primary-foreground" : i === current ? "bg-primary text-primary-foreground shadow-glow" : "bg-muted text-muted-foreground"}`} aria-current={i === current ? "step" : undefined}>
            {i < current ? "✓" : i + 1}
          </span>
          <span className={`hidden truncate text-xs font-semibold sm:block ${i === current ? "text-ink" : "text-muted-foreground"}`}>{s}</span>
          {i < steps.length - 1 && <span className={`h-0.5 flex-1 rounded-full transition-colors duration-500 ${i < current ? "bg-success" : "bg-border"}`} />}
        </li>
      ))}
    </ol>
  );
}
