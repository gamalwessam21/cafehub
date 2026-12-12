import type { ReactNode } from "react";
import { Label } from "@/shared/components/ui/label";
import { cn } from "@/shared/utils/cn";

export function Field({ label, htmlFor, error, hint, children, className, required }: { label: string; htmlFor?: string; error?: string | null; hint?: string; children: ReactNode; className?: string; required?: boolean }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={htmlFor} className="text-sm font-semibold text-ink">
        {label}
        {required && <span className="ms-0.5 text-secondary">*</span>}
      </Label>
      {children}
      {error ? (
        <p className="row-in text-xs font-medium text-destructive" role="alert">{error}</p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}
