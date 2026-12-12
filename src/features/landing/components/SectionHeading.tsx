import type { ReactNode } from "react";
import { Reveal } from "@/shared/components/brand/Reveal";
import { cn } from "@/shared/utils/cn";

export function SectionHeading({ eyebrow, title, sub, className }: { eyebrow?: string; title: ReactNode; sub?: ReactNode; className?: string }) {
  return (
    <Reveal className={cn("mx-auto max-w-2xl text-center", className)}>
      {eyebrow && <p className="mb-3 text-sm font-bold uppercase tracking-[0.14em] text-secondary">{eyebrow}</p>}
      <h2 className="text-balance text-3xl font-bold leading-tight text-ink sm:text-4xl lg:text-[2.6rem]">{title}</h2>
      {sub && <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">{sub}</p>}
    </Reveal>
  );
}
