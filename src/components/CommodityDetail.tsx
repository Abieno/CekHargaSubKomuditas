import { useMemo, useState } from "react";

import { CountUp } from "@/components/CountUp";
import { RangeBar } from "@/components/RangeBar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Slider } from "@/components/ui/slider";
import { useIsMobile } from "@/hooks/use-mobile";
import { ikonKomoditas, jumlah, rupiah, selisihWaktu, type Commodity } from "@/lib/harga";

type Props = {
  item: Commodity | null;
  kategori?: string | undefined;
  onClose: () => void;
};

type Mode = "uang" | "barang";

export function CommodityDetail({ item, kategori, onClose }: Props) {
  const isMobile = useIsMobile();
  const [mode, setMode] = useState<Mode>("uang");
  const [uang, setUang] = useState(50000);
  const [banyak, setBanyak] = useState(5);

  const hasil = useMemo(() => {
    if (!item) return null;
    if (mode === "uang") {
      return {
        bawah: item.price_max > 0 ? uang / item.price_max : 0,
        atas: item.price_min > 0 ? uang / item.price_min : 0,
      };
    }
    return { bawah: banyak * item.price_min, atas: banyak * item.price_max };
  }, [item, mode, uang, banyak]);

  return (
    <Sheet open={!!item} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side={isMobile ? "bottom" : "right"}
        className="flex max-h-[92vh] flex-col gap-0 overflow-y-auto p-0 sm:max-w-md"
      >
        {item && hasil ? (
          <>
            <SheetHeader className="header-gradient gap-2 px-4 pt-5 pb-4 text-left">
              <div className="flex items-center gap-3">
              <div className="group h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-primary-foreground/20 bg-secondary">
                {item.image_url ? (
                  <img
                    src={item.image_url}
                    alt={item.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                ) : (
                  <div className="header-gradient flex h-full w-full items-center justify-center opacity-90">
                    <span className="text-2xl drop-shadow-sm">
                      {ikonKomoditas(item.name, kategori)}
                    </span>
                  </div>
                )}
              </div>
              <div className="min-w-0">
                {kategori ? (
                  <span className="text-[10px] font-semibold tracking-widest text-primary-foreground/75 uppercase">
                    {kategori}
                  </span>
                ) : null}
                <SheetTitle className="font-display text-lg leading-tight text-primary-foreground">
                  {item.name}
                </SheetTitle>
                <p className="price-num text-[11px] text-primary-foreground/75">
                  Satuan ( {item.unit} )
                </p>
              </div>
            </div>
            </SheetHeader>

            <div className="border-b border-border bg-card px-4 py-3">
              <RangeBar
                min={item.price_min}
                max={item.price_max}
                unit={item.unit}
                size="lg"
              />
            </div>

            <div className="flex flex-col gap-3 px-4 py-4">
              <div className="grid grid-cols-2 gap-1 rounded-md bg-secondary p-1">
                {(
                  [
                    ["uang", "Berdasarkan Harga"],
                    ["barang", `Berdasarkan Volume`],
                  ] as Array<[Mode, string]>
                ).map(([value, label]) => (
                  <Button
                    key={value}
                    size="sm"
                    variant={mode === value ? "default" : "ghost"}
                    onClick={() => setMode(value)}
                    className="h-8 text-xs font-semibold"
                  >
                    {label}
                  </Button>
                ))}
              </div>

              {mode === "uang" ? (
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-muted-foreground" htmlFor="uang">
                    Jumlah uang (Rp)
                  </label>
                  <Input
                    id="uang"
                    inputMode="numeric"
                    className="price-num h-11 text-lg font-semibold"
                    value={uang === 0 ? "" : uang.toLocaleString("id-ID")}
                    onChange={(e) => {
                      const angka = Number(e.target.value.replace(/[^\d]/g, ""));
                      setUang(Number.isFinite(angka) ? Math.min(angka, 100_000_000) : 0);
                    }}
                  />
                  <Slider
                    value={[Math.min(uang, 500000)]}
                    min={0}
                    max={500000}
                    step={5000}
                    onValueChange={(v) => setUang(v[0] ?? 0)}
                  />
                </div>
              ) : (
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-muted-foreground" htmlFor="banyak">
                    Banyaknya ({item.unit})
                  </label>
                  <Input
                    id="banyak"
                    inputMode="decimal"
                    className="price-num h-11 text-lg font-semibold"
                    value={banyak === 0 ? "" : String(banyak).replace(".", ",")}
                    onChange={(e) => {
                      const angka = Number(e.target.value.replace(",", ".").replace(/[^\d.]/g, ""));
                      setBanyak(Number.isFinite(angka) ? Math.min(angka, 100000) : 0);
                    }}
                  />
                  <Slider
                    value={[Math.min(banyak, 50)]}
                    min={0}
                    max={50}
                    step={0.5}
                    onValueChange={(v) => setBanyak(v[0] ?? 0)}
                  />
                </div>
              )}

              <div className="rounded-lg border border-border bg-card p-3">
                <p className="text-[11px] font-semibold tracking-widest text-muted-foreground uppercase">
                  {mode === "uang" ? "Perkiraan volume" : "Perkiraan total harga"}
                </p>
                <div className="price-num mt-1 flex items-baseline gap-2 text-2xl font-bold">
                  <CountUp
                    value={hasil.bawah}
                    format={mode === "uang" ? jumlah : rupiah}
                    className="text-primary"
                  />
                  <span className="text-sm text-muted-foreground">–</span>
                  <CountUp
                    value={hasil.atas}
                    format={mode === "uang" ? jumlah : rupiah}
                    className="text-chili"
                  />
                  {mode === "uang" ? (
                    <span className="text-sm font-semibold text-muted-foreground">{item.unit}</span>
                  ) : null}
                </div>
                <p className="mt-2 border-t border-border pt-2 text-xs leading-relaxed text-muted-foreground">
                  {mode === "uang"
                    ? `Dengan ${rupiah(uang)} kamu bisa dapat sekitar ${jumlah(hasil.bawah)} – ${jumlah(hasil.atas)} ${item.unit} ${item.name.toLowerCase()}.`
                    : `${jumlah(banyak)} ${item.unit} ${item.name.toLowerCase()} sekitar ${rupiah(hasil.bawah)} – ${rupiah(hasil.atas)}.`}
                </p>
              </div>

              <dl className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-md border border-border bg-card px-2.5 py-2">
                  <dt className="text-muted-foreground">Harga terendah</dt>
                  <dd className="price-num text-sm font-bold text-primary">
                    {rupiah(item.price_min)}
                  </dd>
                </div>
                <div className="rounded-md border border-border bg-card px-2.5 py-2">
                  <dt className="text-muted-foreground">Harga tertinggi</dt>
                  <dd className="price-num text-sm font-bold text-chili">
                    {rupiah(item.price_max)}
                  </dd>
                </div>
              </dl>
            </div>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
