/** Opens a printable QR sheet in a new window (browser print dialog). */
export function printQrSheet(items: { title: string; subtitle: string; svg: string }[], heading: string) {
  const w = window.open("", "_blank", "width=820,height=900");
  if (!w) return false;
  const cards = items.map((i) => `<div class="card">${i.svg}<h2>${i.title}</h2><p>${i.subtitle}</p></div>`).join("");
  w.document.write(`<!doctype html><html><head><title>${heading}</title><style>
    body{font-family:Sora,system-ui,sans-serif;margin:24px;color:#2a1308}
    .grid{display:grid;grid-template-columns:repeat(2,1fr);gap:24px}
    .card{border:2px dashed #c9a27e;border-radius:20px;padding:24px;text-align:center;break-inside:avoid}
    .card svg{width:200px;height:200px} h2{margin:12px 0 4px;font-size:22px} p{margin:0;font-size:13px;color:#7a5a44}
    h1{font-size:18px}
  </style></head><body><h1>${heading}</h1><div class="grid">${cards}</div><script>setTimeout(()=>print(),300)</script></body></html>`);
  w.document.close();
  return true;
}
