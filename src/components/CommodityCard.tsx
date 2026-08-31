import { RangeBar } from "@/components/RangeBar";
import { ikonKomoditas, sebaran, type Commodity } from "@/lib/harga";

type Props = {
  item: Commodity;
  kategori?: string | undefined;
  index: number;
  onOpen: (item: Commodity) => void;
};

export function CommodityCard({ item, kategori, index, onOpen }: Props) {
  const spread = sebaran(item.price_min, item.price_max);

  return (
    <button
      type="button"
      onClick={() => onOpen(item)}
      style={{ animationDelay: `${Math.min(index, 18) * 28}ms` }}
      className="animate-rise card-market card-market-hover group flex h-full flex-col overflow-hidden rounded-lg text-left transition-transform duration-150 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:scale-[0.98]"
    >
      <div className="relative h-24 shrink-0 overflow-hidden bg-secondary">
        {item.image_url ? (
          <img
            src={item.image_url}
            alt={item.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="header-gradient flex h-full w-full items-center justify-center opacity-90 transition-transform duration-500 group-hover:scale-110">
            <span className="text-4xl drop-shadow-sm transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-125">
              {ikonKomoditas(item.name, kategori)}
            </span>
          </div>
        )}
        {kategori ? (
          <span className="absolute top-1.5 left-1.5 rounded-full bg-card/90 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-secondary-foreground uppercase backdrop-blur">
            {kategori}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-2 px-2.5 py-2">
        <h3 className="font-display line-clamp-2 h-9 text-[13px] leading-snug font-semibold">
          {item.name}
        </h3>
        <div className="mt-auto">
          <RangeBar min={item.price_min} max={item.price_max} unit={item.unit} size="sm" />
        </div>
        <p className="flex items-center gap-1 text-[11px] font-semibold text-primary opacity-0 transition-opacity duration-200 group-hover:opacity-100">
          Buka kalkulator <span aria-hidden>→</span>
        </p>
      </div>
    </button>
  );
}
