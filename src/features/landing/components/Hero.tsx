import { useEffect, useRef, type CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, LogIn, PlayCircle } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { useI18n } from "@/i18n";
import { LP } from "@/assets/lp";
import { getActiveDataSourceMode } from "@/backend/config/data-source.config";

/** Step in the hero entrance sequence (see `.hero-seq` / `.hero-vis` in styles.css). */
const seq = (n: number) => ({ "--seq": n }) as CSSProperties;
/** The text steps finish starting by this point; the visuals follow it. */
const TEXT_SEQUENCE_MS = 620;

/**
 * Direction-aware hero. Positions use logical insets (start/end) so the composition mirrors with the
 * reading direction. The decorative leaves, splash and stone bleed off one edge of the frame, so Arabic uses
 * copies cut on the opposite edge, and the laptop uses a right-facing copy whose screen stays readable (see assets.ts).
 *
 * Height: the hero fills exactly the first screen under the 72px navbar (100svh). On desktop the devices are
 * anchored to the bottom in width units, so the composition keeps its shape whatever the screen height is.
 * Below desktop width the devices live in a fixed-ratio rig that shrinks with the space left under the text.
 */
export function Hero() {
  const { t, dir } = useI18n();
  const rtl = dir === "rtl";
  const img = {
    splash: rtl ? LP.heroSplashRtl : LP.heroSplash,
    leaves1: rtl ? LP.heroLeaves1Rtl : LP.heroLeaves1,
    leaves2: rtl ? LP.heroLeaves2Rtl : LP.heroLeaves2,
    podium: rtl ? LP.heroPodiumRtl : LP.heroPodium,
    laptop: rtl ? LP.heroLaptopRtl : LP.heroLaptop,
  };
  const stage = useRef<HTMLDivElement>(null);
  const badge = useRef<HTMLSpanElement>(null);

  // The visuals join the sequence only once the device pictures are loaded, so nothing pops in half-way.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let cancelled = false;
    const start = () => {
      if (cancelled || el.hasAttribute("data-ready")) return;
      const clock = badge.current?.getAnimations?.()[0]?.currentTime;
      const elapsed = typeof clock === "number" ? clock : 0;
      // Delays count from first paint, so "start now" means a delay equal to the time already elapsed.
      el.style.setProperty("--vis-base", `${Math.round(Math.max(TEXT_SEQUENCE_MS, elapsed))}ms`);
      el.setAttribute("data-ready", "true");
    };
    const pending = Array.from(el.querySelectorAll<HTMLImageElement>("img[data-device]"))
      .filter((i) => !i.complete)
      .map((i) => new Promise<void>((done) => {
        i.addEventListener("load", () => done(), { once: true });
        i.addEventListener("error", () => done(), { once: true });
      }));
    void Promise.all(pending).then(start);
    const fallback = window.setTimeout(start, 2500);
    return () => { cancelled = true; window.clearTimeout(fallback); };
  }, []);

  return (
    <section id="home" className="w-full pt-[72px]">
      <div
        ref={stage}
        className="hero-stage @container relative mx-auto flex min-h-[calc(100svh-72px)] w-full flex-col overflow-hidden bg-hero lg:block lg:h-[calc(100svh-72px)] lg:max-h-[62vw] lg:min-h-[50vw]"
      >
        <div className="relative z-40 my-auto px-5 py-6 text-center sm:px-10 sm:py-10 lg:absolute lg:start-[6.5%] lg:top-1/2 lg:my-0 lg:w-[38%] lg:-translate-y-1/2 lg:p-0 lg:text-start">
          <span ref={badge} style={seq(0)} className="hero-seq inline-block rounded-lg bg-sand px-4 py-2 text-xs font-bold uppercase tracking-wider text-primary shadow-sm lg:px-[1.4cqw] lg:py-[0.65cqw] lg:text-[1.05cqw]">
            {t("Built for cafe owners", "معمول مخصوص لأصحاب الكافيهات")}
          </span>
          <h1 style={seq(1)} className="hero-seq mt-5 text-[7.3vw] font-bold leading-[1.15] text-ink sm:text-[2.75rem] lg:mt-[1.6cqw] lg:text-[3.1cqw] rtl:text-[2.05rem] rtl:leading-[1.3] rtl:sm:text-[2.75rem] rtl:lg:text-[3.7cqw]">
            {t("More Profit", "مكسب أكتر")}
            <br />
            {t("Less Waste, Less Theft", "هدر أقل، سرقة أقل")}
            <span className="mt-1 block font-script text-[8.2vw] font-semibold leading-[1.2] text-primary sm:text-[3.3rem] lg:text-[3.6cqw] rtl:text-[2.45rem] rtl:font-bold rtl:leading-[1.4] rtl:sm:text-[3.4rem] rtl:lg:text-[4.5cqw]">
              {t("And Full Control of Your Cafe.", "وسيطرة كاملة على كافيهك.")}
            </span>
          </h1>
          <p style={seq(2)} className="hero-seq mx-auto mt-5 max-w-md text-base leading-relaxed text-ink/80 sm:text-lg lg:mx-0 lg:mt-[1.3cqw] lg:max-w-[33cqw] lg:text-[1.3cqw]">
            {t(
              "QR table ordering, paid WiFi, bills and stock — one connected system so you can focus on what you love.",
              "الطلب من الترابيزة بالـQR، والواي فاي المدفوع، والفواتير، والمخزن — كله في سيستم واحد، وانت فاضي للي بتحبه.",
            )}
          </p>
          {/* Primary CTA first in reading order (right in Arabic, left in English). */}
          <div style={seq(3)} className="hero-seq mt-7 flex flex-wrap items-center justify-center gap-3 lg:mt-[2.2cqw] lg:justify-start">
            <Button asChild variant="hero" size="lg">
              <a href="#features">
                {t("Explore CafeHub", "اعرف CafeHub أكتر")}
                <ArrowRight className="flip-rtl" />
              </a>
            </Button>
            {getActiveDataSourceMode() === "api" ? (
              <Button asChild variant="ghost" size="lg" className="text-primary">
                <Link to="/login">
                  <LogIn className="flip-rtl" />
                  {t("Sign in", "تسجيل الدخول")}
                </Link>
              </Button>
            ) : (
              <Button asChild variant="ghost" size="lg" className="text-primary">
                <Link to="/demo">
                  <PlayCircle />
                  {t("Open live demo", "جرّب النسخة التجريبية")}
                </Link>
              </Button>
            )}
          </div>
        </div>

        {/* Below desktop width this box takes the space left under the centred text (between 36% and 63.6% of the width). */}
        <div className="relative max-h-[63.6vw] min-h-[36vw] w-full flex-1 lg:absolute lg:inset-0 lg:max-h-none lg:min-h-0">
          <img src={img.splash} alt="" style={seq(3)} className="hero-vis hero-vis-fade absolute start-0 top-0 z-0 hidden w-[24%] lg:block" />
          <img src={img.leaves1} alt="" style={seq(0)} className="hero-vis hero-vis-fade absolute end-0 top-0 z-0 w-[52%] lg:w-[46%]" />
          <img src={img.podium} alt="" style={seq(0)} className="hero-vis hero-vis-fade absolute bottom-0 end-0 z-10 w-full lg:w-[65%]" />
          {/* Sits behind the laptop so it never covers the dashboard screen. */}
          <img src={img.leaves2} alt="" style={seq(3)} className="hero-vis hero-vis-fade absolute bottom-[22cqw] end-0 z-[15] hidden w-[13%] lg:block" />

          {/* Device rig: fixed ratio and centred below desktop width, the whole stage on desktop.
              The phone stands beside the laptop screen, just behind the corner of its base, so the two sit
              close together without one covering the other. */}
          <div className="absolute bottom-0 left-1/2 z-20 aspect-[1100/700] h-full -translate-x-1/2 lg:inset-0 lg:aspect-auto lg:h-auto lg:translate-x-0">
            <img
              data-device
              src={img.laptop}
              alt={t("CafeHub owner dashboard on a laptop", "شاشة صاحب الكافيه في CafeHub على لابتوب")}
              style={seq(1)}
              className="hero-vis absolute bottom-[7%] end-[-1%] z-20 w-[84%] drop-shadow-2xl lg:bottom-[4.5cqw] lg:end-[-0.5%] lg:w-[57%] rtl:w-[89%] rtl:lg:end-[-1%] rtl:lg:w-[61.5%]"
            />
            <img
              data-device
              src={LP.heroPhone}
              alt={t("CafeHub guest ordering on a phone", "الطلب من الموبايل بـCafeHub")}
              style={seq(2)}
              className="hero-vis absolute bottom-[28%] start-[19.5%] z-[18] w-[18%] drop-shadow-xl lg:bottom-[13.6cqw] lg:start-[44.6%] lg:w-[12.5%] rtl:bottom-[27%] rtl:start-[20%] rtl:lg:bottom-[13.2cqw] rtl:lg:start-[44%]"
            />
            <div style={seq(3)} className="hero-vis absolute start-[1%] top-0 z-30 w-[14%] lg:bottom-[39cqw] lg:start-[46.5%] lg:top-auto lg:w-[10%]">
              <img src={LP.heroMuffin} alt="" className="float-slow w-full" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
