import { MayorDay, MayorSource, MayorTerm, mayorDayToIndex } from './mayorsData';

// Türkiye hükümetleri (45. hükümetten bugüne): belediye başkanı kartındaki "Ülkede iktidar" bölümü için.
// Tarihler ve partiler aşağıdaki listelerden doğrulandı.

export const GOVERNMENT_SOURCES: MayorSource[] = [
  { label: 'Hükümetler listesi', url: 'https://www.wikiwand.com/en/articles/List_of_Governments_of_Turkey' },
  { label: 'Koalisyonlar', url: 'https://en.wikipedia.org/wiki/Coalition_governments_in_Turkey' },
];

const PARTY_NAMES: Record<string, string> = {
  ANAP: 'Anavatan Partisi',
  DYP: 'Doğru Yol Partisi',
  SHP: 'Sosyaldemokrat Halkçı Parti',
  CHP: 'Cumhuriyet Halk Partisi',
  RP: 'Refah Partisi',
  DSP: 'Demokratik Sol Parti',
  DTP: 'Demokrat Türkiye Partisi',
  MHP: 'Milliyetçi Hareket Partisi',
  'AK Parti': 'Adalet ve Kalkınma Partisi',
};

interface Government {
  no: number;
  head: string;
  start: MayorDay;
  parties: string[];
  minority?: boolean;
}

const g = (no: number, head: string, [y, m, d]: [number, number, number], parties: string[], minority = false): Government => ({
  no,
  head,
  start: { year: y, month: m, day: d },
  parties,
  minority,
});

// Her hükümet bir sonrakinin başlangıcına kadar sürer
const GOVERNMENTS: Government[] = [
  g(45, 'Turgut Özal', [1983, 12, 13], ['ANAP']),
  g(46, 'Turgut Özal', [1987, 12, 21], ['ANAP']),
  g(47, 'Yıldırım Akbulut', [1989, 11, 9], ['ANAP']),
  g(48, 'Mesut Yılmaz', [1991, 6, 23], ['ANAP']),
  g(49, 'Süleyman Demirel', [1991, 11, 20], ['DYP', 'SHP']),
  g(50, 'Tansu Çiller', [1993, 6, 25], ['DYP', 'SHP']),
  g(51, 'Tansu Çiller', [1995, 10, 5], ['DYP'], true),
  g(52, 'Tansu Çiller', [1995, 10, 30], ['DYP', 'CHP']),
  g(53, 'Mesut Yılmaz', [1996, 3, 6], ['ANAP', 'DYP']),
  g(54, 'Necmettin Erbakan', [1996, 6, 28], ['RP', 'DYP']),
  g(55, 'Mesut Yılmaz', [1997, 6, 30], ['ANAP', 'DSP', 'DTP']),
  g(56, 'Bülent Ecevit', [1999, 1, 11], ['DSP'], true),
  g(57, 'Bülent Ecevit', [1999, 5, 28], ['DSP', 'MHP', 'ANAP']),
  g(58, 'Abdullah Gül', [2002, 11, 18], ['AK Parti']),
  g(59, 'Recep Tayyip Erdoğan', [2003, 3, 14], ['AK Parti']),
  g(62, 'Ahmet Davutoğlu', [2014, 8, 29], ['AK Parti']),
  g(65, 'Binali Yıldırım', [2016, 5, 24], ['AK Parti']),
  g(66, 'Recep Tayyip Erdoğan', [2018, 7, 9], ['AK Parti']),
];

export interface RulingPeriod {
  /** "DYP – SHP" */
  parties: string;
  /** "Doğru Yol Partisi, Sosyaldemokrat Halkçı Parti" */
  partyNames: string;
  type: 'Tek parti' | 'Koalisyon' | 'Azınlık hükümeti';
  heads: string[];
  /** Başkanın görev süresiyle kesişen aralık */
  start: MayorDay;
  end?: MayorDay;
}

/** Başkanın görev süresindeki iktidarlar; art arda aynı partilerden oluşan hükümetler birleştirilir */
export function getRulingPeriods(term: MayorTerm): RulingPeriod[] {
  const termStart = mayorDayToIndex(term.start);
  const termEnd = term.end ? mayorDayToIndex(term.end) : Infinity;
  const periods: RulingPeriod[] = [];
  GOVERNMENTS.forEach((gov, i) => {
    const next = GOVERNMENTS[i + 1]?.start;
    const from = mayorDayToIndex(gov.start);
    const to = next ? mayorDayToIndex(next) : Infinity;
    if (to <= termStart || from >= termEnd) return;
    const start = from < termStart ? term.start : gov.start;
    const end = to > termEnd || !next ? term.end : next;
    const parties = gov.parties.join(' – ');
    const type = gov.minority ? 'Azınlık hükümeti' : gov.parties.length > 1 ? 'Koalisyon' : 'Tek parti';
    const last = periods[periods.length - 1];
    if (last && last.parties === parties && last.type === type) {
      last.end = end;
      if (!last.heads.includes(gov.head)) last.heads.push(gov.head);
      return;
    }
    periods.push({ parties, partyNames: gov.parties.map((p) => PARTY_NAMES[p]).join(', '), type, heads: [gov.head], start, end });
  });
  return periods;
}
