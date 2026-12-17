import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Menu, X } from "lucide-react";
import { Logo } from "@/shared/components/brand/Logo";
import { LanguageSwitch } from "@/shared/components/brand/LanguageSwitch";
import { Button } from "@/shared/components/ui/button";
import { useI18n } from "@/i18n";
import { cn } from "@/shared/utils/cn";
import { getActiveDataSourceMode } from "@/backend/config/data-source.config";

const SECTIONS = ["home", "our-story", "features", "pricing", "faq"] as const;

export function Navbar() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("home");
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  // Close the mobile menu on outside tap, Escape, or when the screen grows to desktop.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => { if (headerRef.current && !headerRef.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const mq = window.matchMedia("(min-width: 1024px)");
    const onMq = () => { if (mq.matches) setOpen(false); };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    return () => { document.removeEventListener("pointerdown", onDown); document.removeEventListener("keydown", onKey); mq.removeEventListener("change", onMq); };
  }, [open]);

  const labels: Record<(typeof SECTIONS)[number], string> = {
    home: t("Home", "الرئيسية"),
    "our-story": t("Our Story", "قصتنا"),
    features: t("Features", "المميزات"),
    pricing: t("Pricing", "الأسعار"),
    faq: t("FAQ", "أسئلة بتتكرر"),
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (vis) setActive(vis.target.id);
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: [0, 0.25, 0.5] },
    );
    SECTIONS.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => { window.removeEventListener("scroll", onScroll); io.disconnect(); };
  }, []);

  return (
    <header ref={headerRef} className={cn("fixed inset-x-0 top-0 z-50 bg-card/95 backdrop-blur transition-shadow duration-300", scrolled ? "shadow-card" : "shadow-sm")}>
      <nav aria-label={t("Main", "الرئيسية")} className="container-page flex h-[72px] items-center justify-between gap-4">
        <Logo />
        <ul className="hidden items-center gap-8 text-[15px] text-ink lg:flex">
          {SECTIONS.map((id) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className={cn(
                  "relative py-2 transition-colors hover:text-secondary after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-center after:rounded-full after:bg-secondary after:transition-transform after:duration-300",
                  active === id ? "font-semibold after:scale-x-100" : "after:scale-x-0",
                )}
                aria-current={active === id ? "true" : undefined}
              >
                {labels[id]}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-1.5">
          <LanguageSwitch className="hidden sm:inline-flex" />
          {getActiveDataSourceMode() === "api" && (
            <Button asChild variant="ghost" size="lg" className="hidden lg:inline-flex">
              <Link to="/login">{t("Sign in", "تسجيل الدخول")}</Link>
            </Button>
          )}
          <Button asChild variant="hero" size="lg" className="hidden lg:inline-flex">
            <Link to="/get-started">
              {t("Get Started", "ابدأ دلوقتي")}
              <ArrowRight className="flip-rtl" />
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-11 rounded-xl border border-border/70 text-ink lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t("Close menu", "اقفل القائمة") : t("Open menu", "افتح القائمة")}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-6" aria-hidden /> : <Menu className="size-6" aria-hidden />}
          </Button>
        </div>
      </nav>
      <div
        id="mobile-menu"
        className={cn(
          "grid max-h-[calc(100dvh-72px)] overflow-y-auto border-t border-border/60 bg-card transition-[grid-template-rows,opacity] duration-300 ease-[var(--ease-premium)] lg:hidden",
          open ? "grid-rows-[1fr] opacity-100 shadow-card" : "pointer-events-none grid-rows-[0fr] border-transparent opacity-0",
        )}
      >
        <div className="min-h-0 overflow-hidden" inert={!open}>
          <ul className="container-page flex flex-col gap-1 py-3 text-[15px]">
            {SECTIONS.map((id) => (
              <li key={id}>
                <a href={`#${id}`} onClick={() => setOpen(false)} className={cn("block rounded-xl px-3 py-3 hover:bg-accent", active === id && "bg-accent font-semibold text-secondary")}>
                  {labels[id]}
                </a>
              </li>
            ))}
            <li className="flex items-center gap-2 pt-2">
              {getActiveDataSourceMode() === "api" && (
                <Button asChild variant="outline" size="lg" className="flex-1" onClick={() => setOpen(false)}>
                  <Link to="/login">{t("Sign in", "تسجيل الدخول")}</Link>
                </Button>
              )}
              <Button asChild variant="hero" size="lg" className="flex-1">
                <Link to="/get-started">{t("Get Started", "ابدأ دلوقتي")}</Link>
              </Button>
              <LanguageSwitch className="sm:hidden" />
            </li>
          </ul>
        </div>
      </div>
    </header>
  );
}
