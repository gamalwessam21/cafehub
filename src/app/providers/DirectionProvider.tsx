import { DirectionProvider as RadixDirectionProvider } from "@radix-ui/react-direction";
import type { ReactNode } from "react";

import { Toaster } from "@/shared/components/ui/sonner";
import { TooltipProvider } from "@/shared/components/ui/tooltip";
import { useI18n } from "@/i18n";

/** Synchronizes Radix UI direction, tooltips, and toast placement with the active locale. */
export function DirectionProvider({ children }: { children: ReactNode }) {
  const { dir } = useI18n();

  return (
    <RadixDirectionProvider dir={dir}>
      <TooltipProvider delayDuration={200}>
        {children}
        <Toaster position={dir === "rtl" ? "top-left" : "top-right"} closeButton />
      </TooltipProvider>
    </RadixDirectionProvider>
  );
}
