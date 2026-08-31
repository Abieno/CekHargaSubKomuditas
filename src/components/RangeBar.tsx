import { rupiah } from "@/lib/harga";

type Props = {
  min: number;
  max: number;
  unit: string;
  size?: "sm" | "lg";
};

/** Ciri khas halaman: rentang harga sebagai bar gradien, bukan cuma teks. */
export function RangeBar({ min, max, unit, size = "sm" }: Props) {
  const lebar = max > min ? Math.min(100, Math.max(18, ((max - min) / max) * 100 + 22)) : 18;

  return (
    <div className="w-full">
      <div
        className={`flex items-baseline justify-between gap-2 price-num ${
          size === "lg" ? "text-xl" : "text-[15px]"
        } font-semibold leading-tight`}
      >
        <span className="text-primary">{rupiah(min)}</span>
        <span className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
          s.d.
        </span>
        <span className="text-chili">{rupiah(max)}</span>
      </div>
      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className="range-bar h-full rounded-full transition-[width] duration-500"
          style={{ width: `${lebar}%` }}
        />
      </div>
      <div className="mt-1 text-[11px] font-medium text-muted-foreground">per {unit}</div>
    </div>
  );
}
