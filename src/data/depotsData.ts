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
  /** Depoya dair bilgilerin (ad, not vb.) kaynakları. Yalnızca konum verildiyse boş kalabilir. */
  sources?: DepotSource[];
}

export const LINE_DEPOTS: LineDepot[] = [
  // Konumlar Hasan'ın verdiği koordinatlardan (Aralık 2026); ad ve ek bilgiler kaynakla eklenecek.
  { id: 'm1', lineCodes: ['M1A', 'M1B'], name: 'M1 Depo Sahası', position: [28.886342, 41.039186] },
  { id: 'm2', lineCodes: ['M2'], name: 'M2 Depo Sahası', position: [28.995753, 41.100947] },
  { id: 'm3-m9', lineCodes: ['M3', 'M9'], name: 'M3–M9 Depo Sahası', position: [28.759756, 41.082558] },
  { id: 'm7', lineCodes: ['M7'], name: 'M7 Depo Sahası', position: [28.863503, 41.071103] },
  { id: 'm11', lineCodes: ['M11'], name: 'M11 Depo Sahası', position: [28.726231, 41.228294] },
  { id: 't1', lineCodes: ['T1'], name: 'T1 Depo Sahası', position: [28.893608, 41.002047] },
  { id: 't3', lineCodes: ['T3'], name: 'T3 Depo Sahası', position: [29.020272, 40.989208] },
  { id: 't4', lineCodes: ['T4'], name: 'T4 Depo Sahası', position: [28.843831, 41.122308] },
];

export const getDepotsForLine = (lineCode: string): LineDepot[] => {
  const code = lineCode.trim().toUpperCase();
  return LINE_DEPOTS.filter((d) => d.lineCodes.some((c) => c.toUpperCase() === code));
};
