import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";

import { CommodityCard } from "@/components/CommodityCard";
import { CommodityDetail } from "@/components/CommodityDetail";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { rupiah, selisihWaktu, type Category, type Commodity } from "@/lib/harga";
import { Search, TrendingDown, TrendingUp, Calculator } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Cek Harga Komoditas — Harga Pasar di Kabupaten Probolinggo" },
      {
        name: "description",
        content:
          "Lihat rentang harga minimum–maksimum bahan pangan dan kebutuhan harian di pasar Kabupaten Probolinggo, plus kalkulator dua arah: berdasarkan harga ke volume barang, atau sebaliknya.",
      },
      { property: "og:title", content: "Cek Harga Komoditas — Harga Pasar di Kabupaten Probolinggo" },
      {
        property: "og:description",
        content:
          "Rentang harga 150+ subkomuditas pangan pasar Kabupaten Probolinggo dengan kalkulator harga ↔ volume barang.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

async function ambilData() {
  const [cats, items] = await Promise.all([
    supabase.from("categories").select("*").order("sort_order"),
    supabase.from("commodities").select("*").order("no"),
  ]);
  if (cats.error) throw cats.error;
  if (items.error) throw items.error;
  return {
    categories: (cats.data ?? []) as Category[],
    commodities: (items.data ?? []) as Commodity[],
  };
}

function Index() {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["harga-komoditas"],
    queryFn: ambilData,
  });

  const [kategoriAktif, setKategoriAktif] = useState<string | null>(null);
  const [cari, setCari] = useState("");
  const [urut, setUrut] = useState<"nama" | "murah" | "mahal">("nama");
  const [dipilih, setDipilih] = useState<Commodity | null>(null);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 600);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const channel = supabase
      .channel("harga-komoditas-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "commodities" }, () => {
        refetch();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [refetch]);

  const categories = data?.categories ?? [];
  const commodities = data?.commodities ?? [];

  const namaKategori = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories],
  );

  const jumlahPerKategori = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of commodities) {
      if (!item.category_id) continue;
      map.set(item.category_id, (map.get(item.category_id) ?? 0) + 1);
    }
    return map;
  }, [commodities]);

  const hasil = useMemo(() => {
    const q = cari.trim().toLowerCase();
    const tersaring = commodities.filter((item) => {
      const cocokKategori = !kategoriAktif || item.category_id === kategoriAktif;
      const cocokCari = !q || item.name.toLowerCase().includes(q);
      return cocokKategori && cocokCari;
    });
    if (urut === "nama") return [...tersaring].sort((a, b) => a.name.localeCompare(b.name, "id"));
    if (urut === "murah") return [...tersaring].sort((a, b) => a.price_min - b.price_min);
    if (urut === "mahal") return [...tersaring].sort((a, b) => b.price_max - a.price_max);
    return tersaring;
  }, [commodities, kategoriAktif, cari, urut]);

  const terakhirDiperbarui = useMemo(() => {
    if (!commodities.length) return null;
    return commodities.reduce(
      (acc, item) => (item.updated_at > acc ? item.updated_at : acc),
      commodities[0]!.updated_at,
    );
  }, [commodities]);

  const termurah = useMemo(
    () =>
      hasil.length
        ? hasil.reduce((a, b) => (a.price_min <= b.price_min ? a : b))
        : null,
    [hasil],
  );
  const termahal = useMemo(
    () =>
      hasil.length
        ? hasil.reduce((a, b) => (a.price_max >= b.price_max ? a : b))
        : null,
    [hasil],
  );

  return (
    <div className="min-h-screen">
      <header className="header-gradient border-b-4 border-pumpkin">
        <div className="mx-auto max-w-7xl px-3 pt-6 pb-5 sm:px-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mt-1.5 max-w-xl text-sm text-primary-foreground/80">
                Badan Pusat Statstik Kabupaten Probolinggo
              </p>
              <h1 className="font-display mt-2 text-3xl leading-[1.05] font-extrabold text-primary-foreground sm:text-4xl">
                Cek Harga Sub-Komuditas
              </h1>
            </div>

            <dl className="grid grid-cols-3 gap-2 text-primary-foreground">
              <div className="rounded-md bg-card/15 px-2.5 py-1.5 backdrop-blur">
                <dt className="text-[10px] tracking-wider uppercase opacity-75">Komuditas</dt>
                <dd className="price-num text-lg font-bold">{categories.length}</dd>
              </div>
              <div className="rounded-md bg-card/15 px-2.5 py-1.5 backdrop-blur">
                <dt className="text-[10px] tracking-wider uppercase opacity-75">Sub-Komuditas</dt>
                <dd className="price-num text-lg font-bold">{commodities.length}</dd>
              </div>
              <div className="rounded-md bg-card/15 px-2.5 py-1.5 backdrop-blur">
                <dt className="text-[10px] tracking-wider uppercase opacity-75">Diperbarui</dt>
                <dd className="price-num text-[13px] leading-6 font-semibold">
                  {terakhirDiperbarui ? selisihWaktu(terakhirDiperbarui) : "—"}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Input
                value={cari}
                onChange={(e) => setCari(e.target.value)}
                placeholder="Ketik sub-komuditas yang ingin kamu cari..."
                className="h-11 border-transparent bg-card pl-9 text-sm shadow-sm"
                aria-label="Cari komoditas"
              />
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                strokeWidth={2}
              />
            </div>
            <div className="flex items-center gap-2">
              {kategoriAktif === null && (
                <div
                  role="group"
                  aria-label="Urutkan komoditas"
                  className="flex overflow-hidden rounded-md bg-card text-xs font-semibold shadow-sm"
                >
                  {(
                    [
                      ["nama", "A–Z"],
                      ["murah", "Termurah"],
                      ["mahal", "Termahal"],
                    ] as const
                  ).map(([nilai, label]) => (
                    <button
                      key={nilai}
                      type="button"
                      onClick={() => setUrut(nilai)}
                      className={`px-2.5 py-2 whitespace-nowrap transition-colors duration-150 active:scale-95 ${
                        urut === nilai
                          ? "bg-primary text-primary-foreground"
                          : "text-secondary-foreground hover:bg-secondary"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
              <p className="price-num text-xs font-medium text-primary-foreground/80">
                {hasil.length} tampil
              </p>
            </div>
          </div>
        </div>

        <nav
          aria-label="Filter kategori"
          className="border-t border-primary-foreground/15 bg-primary-foreground/5 backdrop-blur"
        >
          <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-3 py-2.5 sm:flex-wrap sm:px-5">
            <button
              type="button"
              onClick={() => setKategoriAktif(null)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-all duration-200 active:scale-95 ${
                kategoriAktif === null
                  ? "bg-card text-secondary-foreground shadow-md ring-2 ring-card/60"
                  : "bg-primary-foreground/10 text-primary-foreground/85 hover:bg-primary-foreground/25 hover:text-primary-foreground"
              }`}
            >
              Semua
              <span className="price-num ml-1.5 rounded-full bg-secondary px-1.5 py-0.5 text-[10px] text-secondary-foreground">
                {commodities.length}
              </span>
            </button>
            {categories.map((c) => {
              const aktif = kategoriAktif === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setKategoriAktif(aktif ? null : c.id)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-all duration-200 active:scale-95 ${
                    aktif
                      ? "bg-card text-secondary-foreground shadow-md ring-2 ring-card/60"
                      : "bg-primary-foreground/10 text-primary-foreground/85 hover:bg-primary-foreground/25 hover:text-primary-foreground"
                  }`}
                >
                  {c.name}
                  <span
                    className={`price-num ml-1.5 rounded-full px-1.5 py-0.5 text-[10px] ${
                      aktif
                        ? "bg-secondary text-secondary-foreground"
                        : "bg-primary-foreground/15 text-primary-foreground/80"
                    }`}
                  >
                    {jumlahPerKategori.get(c.id) ?? 0}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-3 py-4 sm:px-5">

        {isLoading ? (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 15 }).map((_, i) => (
              <div key={i} className="card-market overflow-hidden rounded-lg">
                <Skeleton className="h-24 w-full rounded-none" />
                <div className="space-y-2 p-2.5">
                  <Skeleton className="h-3.5 w-4/5" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-1.5 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : hasil.length === 0 ? (
          <div className="card-market mx-auto mt-8 max-w-md rounded-lg px-6 py-10 text-center">
            <div className="text-4xl">🧺</div>
            <h2 className="font-display mt-2 text-lg font-bold">Komoditas tidak ditemukan</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Coba kata kunci lain atau pilih kategori berbeda — misalnya “beras”, “cabai”, atau
              “telur”.
            </p>
            <button
              type="button"
              onClick={() => {
                setCari("");
                setKategoriAktif(null);
              }}
              className="mt-4 rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Reset pencarian
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {hasil.map((item, i) => (
              <CommodityCard
                key={item.id}
                item={item}
                index={i}
                kategori={item.category_id ? namaKategori.get(item.category_id) : undefined}
                onOpen={setDipilih}
              />
            ))}
          </div>
        )}
      </main>

      <footer className="mt-6 border-t border-border bg-card">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-4 text-xs text-muted-foreground sm:px-5">
          <p>
            Data harga merupakan rentang pasar, diperbarui lewat spreadsheet dan
            tersinkron otomatis ke database website ini.
          </p>
          <p className="price-num">
            @BPS Kabupaten Probolinggo
          </p>
        </div>
      </footer>

      <button
        type="button"
        aria-label="Kembali ke atas"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className={`fixed right-4 bottom-4 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-primary text-lg text-primary-foreground shadow-lg transition-all duration-300 hover:scale-110 hover:bg-primary/90 active:scale-95 ${
          showTop ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
        }`}
      >
        ↑
      </button>

      <CommodityDetail
        item={dipilih}
        kategori={dipilih?.category_id ? namaKategori.get(dipilih.category_id) : undefined}
        onClose={() => setDipilih(null)}
      />
    </div>
  );
}
