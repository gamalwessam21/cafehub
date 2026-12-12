let counter = 0;
export function uid(prefix: string) {
  counter = (counter + 1) % 1e6;
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}${counter.toString(36)}`;
}
export function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const DAY = 86_400_000;
export const iso = (ms: number) => new Date(ms).toISOString();
export const ymd = (d: Date | string | number) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
};
export function startOfDay(ms: number) {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}
const ALPH = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export function randomCode(len = 8, rnd: () => number = Math.random) {
  let s = "";
  for (let i = 0; i < len; i++) s += ALPH[Math.floor(rnd() * ALPH.length)];
  return s;
}
export const round2 = (n: number) => Math.round(n * 100) / 100;

/** Egyptian mobile: 01[0125]xxxxxxxx, optionally written with +20 / 20 instead of the leading 0. */
export const isEgyptMobile = (v: string) => /^(?:\+?20|0)1[0125]\d{8}$/.test(v.replace(/[\s-]/g, ""));
