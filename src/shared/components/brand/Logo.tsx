import { Link } from "@tanstack/react-router";
import { cn } from "@/shared/utils/cn";

export function CupMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden>
      <path d="M7 8h18l-2.2 19.2a2 2 0 0 1-2 1.8h-9.6a2 2 0 0 1-2-1.8L7 8Z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M5.5 8h21" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M8.5 4.5h15l1.5 3.5H7l1.5-3.5Z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M8.6 14h14.8" stroke="currentColor" strokeWidth="2.2" />
      <path d="M9.4 21h13.2" stroke="currentColor" strokeWidth="2.2" />
    </svg>
  );
}

export function Logo({ className, tone = "dark", to = "/" }: { className?: string; tone?: "dark" | "light"; to?: string }) {
  return (
    <Link
      to={to}
      className={cn(
        "inline-flex items-center gap-2.5 font-display text-xl font-bold tracking-tight",
        tone === "dark" ? "text-ink" : "text-on-dark",
        className,
      )}
      aria-label="CafeHub"
    >
      <CupMark className={cn("size-8", tone === "dark" ? "text-secondary" : "text-sand")} />
      <span dir="ltr">CAFE HUB</span>
    </Link>
  );
}
