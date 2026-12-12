import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";
import { cn } from "@/shared/utils/cn";

/** Small pause after a block scrolls into view, before it starts to appear. */
const BASE_DELAY = 90;

type Variant = "up" | "soft" | "fade" | "scale";

/** Scroll-triggered entrance. Hidden only when JS is available; respects reduced motion via CSS. */
export function Reveal({
  as: Tag = "div", children, className, delay = 0, variant = "up", style, ...rest
}: { as?: ElementType; children?: ReactNode; className?: string; delay?: number; variant?: Variant; style?: CSSProperties } & Record<string, unknown>) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const done = () => el.setAttribute("data-reveal-done", "true");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            el.setAttribute("data-revealed", "true");
            window.setTimeout(done, 950 + BASE_DELAY + delay);
            io.disconnect();
          }
        }
      },
      // threshold 0 + a bottom inset: fires once the top edge is a little inside the screen, whatever the element height.
      { rootMargin: "0px 0px -10% 0px", threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [delay]);
  return (
    <Tag
      ref={ref}
      className={cn("reveal", variant !== "fade" && `reveal-${variant}`, className)}
      style={{ ...style, ["--reveal-delay" as string]: `${BASE_DELAY + delay}ms` }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
