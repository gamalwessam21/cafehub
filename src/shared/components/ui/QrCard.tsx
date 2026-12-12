import { QRCodeSVG } from "qrcode.react";
import { cn } from "@/shared/utils/cn";

export function QrCode({ value, size = 160, className }: { value: string; size?: number; className?: string }) {
  return (
    <div className={cn("inline-flex rounded-2xl bg-card p-3 shadow-card ring-1 ring-border", className)}>
      <QRCodeSVG value={value} size={size} fgColor="#2A1308" bgColor="transparent" level="M" />
    </div>
  );
}
