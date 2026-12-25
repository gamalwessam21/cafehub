export function tableUrl(tb: { id: string; qrToken: string }, cafeSlug?: string | null) {
  const origin = typeof window !== "undefined" ? window.location.origin : "https://cafehub.app";
  const params = new URLSearchParams({ v: tb.qrToken });
  if (cafeSlug && cafeSlug.trim().length > 0) {
    params.set("cafe", cafeSlug.trim());
  }
  return `${origin}/t/${tb.id}?${params.toString()}`;
}
