// İşletmedeki hatların depo / bakım sahaları.
// Kurallar (diğer veri dosyalarıyla aynı):
// - Her depo kaydı kaynak bağlantısıyla eklenir; kaynağı olmayan bilgi yazılmaz.
// - Konumlar (nokta ya da saha sınırı) Hasan'dan alınır.
// - Koordinatlar [boylam, enlem] sırasıyla yazılır (GeoJSON ile aynı).

export interface DepotSource {
  label: string;
  url: string;
}

export interface LineDepot {
  id: string;
  /** Deponun kullanıldığı hat kodları (ör. ['M1A', 'M1B']). Ortak depolarda birden fazla hat yazılır. */
  lineCodes: string[];
  name: string;
  /** Depo sahasının işaret noktası [boylam, enlem]. */
  position: [number, number];
  /** İsteğe bağlı: depo sahasının sınırı [[boylam, enlem], ...]. Varsa harita alanı çizer. */
  outline?: [number, number][];
  /** Kısa not (ör. "Bakım atölyesi ve kumanda merkezi aynı sahada"). */
  note?: string;
  sources: DepotSource[];
}

export const LINE_DEPOTS: LineDepot[] = [];

export const getDepotsForLine = (lineCode: string): LineDepot[] => {
  const code = lineCode.trim().toUpperCase();
  return LINE_DEPOTS.filter((d) => d.lineCodes.some((c) => c.toUpperCase() === code));
};
