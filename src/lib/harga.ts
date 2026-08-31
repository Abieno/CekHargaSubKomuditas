export type Category = {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
};

export type Commodity = {
  id: string;
  no: number | null;
  category_id: string | null;
  name: string;
  unit: string;
  price_min: number;
  price_max: number;
  image_url: string | null;
  updated_at: string;
};

export const rupiah = (value: number) =>
  "Rp " +
  Math.round(value).toLocaleString("id-ID", {
    maximumFractionDigits: 0,
  });

export const jumlah = (value: number) =>
  value.toLocaleString("id-ID", {
    minimumFractionDigits: value < 10 ? 1 : 0,
    maximumFractionDigits: value < 10 ? 2 : 1,
  });

export function selisihWaktu(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const menit = Math.floor(diff / 60000);
  if (menit < 1) return "baru saja";
  if (menit < 60) return `${menit} menit lalu`;
  const jam = Math.floor(menit / 60);
  if (jam < 24) return `${jam} jam lalu`;
  const hari = Math.floor(jam / 24);
  return `${hari} hari lalu`;
}

/** Selisih harga min-max dalam persen, untuk indikator sebaran harga. */
export function sebaran(min: number, max: number) {
  if (!min) return 0;
  return Math.round(((max - min) / min) * 100);
}

const KATA_KUNCI: Array<[RegExp, string]> = [
  [/padi|beras|jagung|tepung/i, "🌾"],
  [/umbi|ketela|singkong|kentang|talas|sagu|gaplek/i, "🥔"],
  [/ikan|udang|cumi|kerang|lobster|kepiting|belut|teri|tuna|lele|nila/i, "🐟"],
  [/daging|ayam|sapi|kambing|babi|kerbau|bebek/i, "🥩"],
  [/telur/i, "🥚"],
  [/susu|keju|yoghurt/i, "🥛"],
  [/cabai|cabe/i, "🌶️"],
  [/bawang/i, "🧄"],
  [/sayur|bayam|kangkung|kol|sawi|buncis|wortel|terong|timun|labu|jamur|daun/i, "🥬"],
  [/kacang|tahu|tempe|oncom|kedelai/i, "🫘"],
  [/jeruk|mangga|apel|pisang|pepaya|semangka|melon|anggur|buah|salak|durian|nanas/i, "🍊"],
  [/minyak|kelapa/i, "🥥"],
  [/gula|teh|kopi/i, "☕"],
  [/garam|merica|lada|jahe|kunyit|bumbu|kecap|saus|sambal|terasi|kemiri|ketumbar|asam/i, "🧂"],
  [/mi |mi$|kerupuk|bayi/i, "🍜"],
  [/roti|kue|biskuit/i, "🥐"],
  [/nasi|soto|sate|gado|bubur|siomai|lontong|gorengan|es krim/i, "🍛"],
  [/air|minuman|sari buah/i, "🥤"],
  [/rokok|tembakau/i, "🚬"],
];

export function ikonKomoditas(name: string, kategori?: string) {
  for (const [re, icon] of KATA_KUNCI) {
    if (re.test(name)) return icon;
  }
  if (kategori) {
    for (const [re, icon] of KATA_KUNCI) {
      if (re.test(kategori)) return icon;
    }
  }
  return "🛒";
}
