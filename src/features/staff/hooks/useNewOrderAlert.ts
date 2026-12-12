import { useEffect, useRef, useState } from "react";

/** Plays a short chime and flags a highlight when the watched count increases. */
export function useNewOrderAlert(count: number, sound: boolean) {
  const prev = useRef(count);
  const [flash, setFlash] = useState(false);
  useEffect(() => {
    if (count > prev.current) {
      setFlash(true);
      const tm = setTimeout(() => setFlash(false), 2400);
      if (sound) {
        try {
          const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          const ctx = new Ctx();
          [880, 1320].forEach((f, i) => {
            const o = ctx.createOscillator(); const g = ctx.createGain();
            o.frequency.value = f; o.connect(g); g.connect(ctx.destination);
            const t0 = ctx.currentTime + i * 0.16;
            g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.18, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.15);
            o.start(t0); o.stop(t0 + 0.16);
          });
        } catch { /* audio blocked */ }
      }
      prev.current = count;
      return () => clearTimeout(tm);
    }
    prev.current = count;
    return undefined;
  }, [count, sound]);
  return flash;
}
