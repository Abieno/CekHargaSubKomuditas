import { useEffect, useRef, useState } from "react";

type Props = {
  value: number;
  format: (n: number) => string;
  className?: string;
};

/** Angka yang berubah mulus (count-up), bukan tiba-tiba melompat. */
export function CountUp({ value, format, className }: Props) {
  const [display, setDisplay] = useState(value);
  const from = useRef(value);
  const raf = useRef<number | null>(null);

  useEffect(() => {
    const start = performance.now();
    const awal = from.current;
    const durasi = 420;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durasi);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = awal + (value - awal) * eased;
      setDisplay(next);
      if (t < 1) {
        raf.current = requestAnimationFrame(tick);
      } else {
        from.current = value;
      }
    };

    raf.current = requestAnimationFrame(tick);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
      from.current = display;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return <span className={className}>{format(Number.isFinite(display) ? display : 0)}</span>;
}
