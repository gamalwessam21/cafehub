export function tableUrl(tb: { id: string; qrToken: string }) {
  const origin = typeof window !== "undefined" ? window.location.origin : "https://cafehub.app";
  return `${origin}/t/${tb.id}?v=${tb.qrToken}`;
}
