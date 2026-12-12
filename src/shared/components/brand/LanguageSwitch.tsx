import { Languages } from "lucide-react";
import { useI18n } from "@/i18n";
import { cn } from "@/shared/utils/cn";

export function LanguageSwitch({ className, tone = "light" }: { className?: string; tone?: "light" | "dark" }) {
  const { lang, toggleLang } = useI18n();
  return (
    <button
      type="button"
      onClick={toggleLang}
      className={cn(
        "press inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold",
        tone === "light" ? "text-ink hover:bg-accent" : "text-on-dark hover:bg-sidebar-accent",
        className,
      )}
      aria-label={lang === "ar" ? "Switch to English" : "التبديل إلى العربية"}
    >
      <Languages className="size-4" aria-hidden />
      <span>{lang === "ar" ? "English" : "العربية"}</span>
    </button>
  );
}
