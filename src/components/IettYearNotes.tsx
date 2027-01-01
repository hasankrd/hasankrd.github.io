import React, { createContext, useContext } from 'react';
import { deliveryDates } from '../data/tenderDates';
import { findVehicle, rowVehicle } from '../data/vehicleLookup';
import { ArrowUpRight, CalendarClock, FileText, Gavel, ImageOff, Info, Link2, LogIn, LogOut, Play, Target } from 'lucide-react';
import raw from '../data/iett.md?raw';

// Yıl sayfası doğrudan iett.md’den üretilir; dosya değişince sayfa da değişir.

type Block =
  | { kind: 'table'; head: string[]; rows: string[][] }
  | { kind: 'line'; text: string; details: string[] };
interface Section { title: string; sub: string; blocks: Block[] }

function parse(md: string): Map<number, Section[]> {
  const years = new Map<number, Section[]>();
  let sections: Section[] | null = null;
  let title = '';
  let cur: Section | null = null;
  const section = (sub = '') => {
    cur = { title, sub, blocks: [] };
    sections!.push(cur);
  };
  for (const line of md.split(/\r?\n/)) {
    const h = /^(#{3,6})\s+(.*)$/.exec(line);
    // Üçüncü düzey başlık (ör. Kaynaklar) yıl bölümlerini kapatır
    if (h && h[1].length === 3) {
      sections = null;
      cur = null;
      continue;
    }
    if (h) {
      const [, level, text] = h;
      if (level.length === 4) {
        // Şablon bloğundaki “#### YIL” gibi yıl olmayan başlıklar siteye girmez
        if (!/^\d{4}$/.test(text.trim())) { sections = null; cur = null; continue; }
        sections = [];
        years.set(Number(text), sections);
        title = '';
        cur = null;
      } else if (sections && level.length === 5) {
        title = text.trim();
        section();
      } else if (sections && level.length === 6) section(text.trim());
      continue;
    }
    if (!sections || !line.trim()) continue;
    if (!cur) section();
    const blocks = cur!.blocks;
    const last = blocks[blocks.length - 1];
    if (line.startsWith('|')) {
      const cells = line.split('|').slice(1, -1).map((c) => c.trim().replace(/\*\*/g, ''));
      if (cells.every((c) => /^:?-*:?$/.test(c)) && cells.some((c) => c.includes('-'))) continue;
      if (last?.kind === 'table') last.rows.push(cells);
      else blocks.push({ kind: 'table', head: cells, rows: [] });
    } else if (/^\s/.test(line) && last?.kind === 'line') last.details.push(line.trim());
    else if (!/^İhale [Dd]etay/.test(line)) blocks.push({ kind: 'line', text: line.trim(), details: [] });
  }
  return years;
}

const DATA = parse(raw);
/** iett.md sonundaki “### Kaynaklar” listesi; her yılın altında gösterilir */
const SOURCES = (raw.split(/^### Kaynaklar\s*$/m)[1] ?? '')
  .split(/\r?\n/)
  .map((l) => l.replace(/^-\s*/, '').trim())
  .filter(Boolean);
const FIRST = Math.min(...DATA.keys());
export const NOTE_YEARS = Array.from({ length: Math.max(...DATA.keys()) - FIRST + 1 }, (_, i) => FIRST + i);

/** Tablolarda geçen adlar; Gelen/Giden satırları da aynı kartı açsın diye */
const TABLE_NAMES = new Map<string, string>();
for (const sections of DATA.values()) {
  for (const b of sections.flatMap((s) => s.blocks)) {
    if (b.kind !== 'table' || b.head[0] !== 'Marka') continue;
    for (const r of b.rows) {
      const key = r[0] !== 'Toplam' && rowVehicle(r[0], r[1], r[b.head.indexOf('Emisyon')] ?? '');
      if (key) TABLE_NAMES.set(`${r[0]} ${r[1]}`.toLowerCase(), key);
    }
  }
}
const lineVehicle = (name: string) => findVehicle(name) ?? TABLE_NAMES.get(name.toLowerCase()) ?? null;
const OpenVehicle = createContext<(vehicle: string) => void>(() => {});
const NAME_LINK = 'text-left underline decoration-neutral-600 underline-offset-2 cursor-pointer hover:text-emerald-300';

const num = (s: string) => (/^\d+$/.test(s) ? Number(s) : null);
const fmt = (n: number) => n.toLocaleString('tr-TR');
const GROUP_RE = /^Toplam\b.*?(\d+)$/;

/** Yıl sütunu: başlığı seçili yıl olan sütun, yoksa son sütun */
const yearCol = (head: string[], year: number) => {
  const k = head.indexOf(String(year));
  return k >= 0 ? k : head.length - 1;
};
const totalOf = (year: number): number | null => {
  for (const s of DATA.get(year) ?? []) {
    for (const b of s.blocks) {
      if (b.kind !== 'table') continue;
      const row = b.rows.find((r) => r[0] === 'Toplam');
      const v = row && b.head.includes(String(year)) ? num(row[b.head.indexOf(String(year))]) : null;
      if (v !== null && v !== undefined) return v;
    }
  }
  return null;
};
/** Grafikler için: yılın kendi sütunu olan ilk filo tablosunun satırları */
export const fleetRowsOf = (year: number) => {
  for (const b of (DATA.get(year) ?? []).flatMap((s) => s.blocks)) {
    if (b.kind !== 'table' || b.head[0] !== 'Marka') continue;
    const col = b.head.indexOf(String(year)), emission = b.head.indexOf('Emisyon');
    if (col < 0) continue;
    // “Toplam 925” gibi hücreler grubun tamamıdır; grup bir kez, ilk satırında sayılır
    const groups = new Set<string>();
    const count = (r: string[]) => {
      const g = GROUP_RE.exec(r[col]);
      if (!g) return num(r[col]) ?? 0;
      const key = `${r[0]}|${r[col]}`;
      if (groups.has(key)) return 0;
      groups.add(key);
      return Number(g[1]);
    };
    const rows = b.rows
      .filter((r) => r[0] !== 'Toplam')
      .map((r) => ({ brand: r[0], model: r[1], emission: emission >= 0 ? r[emission] : '', count: count(r) }))
      .filter((r) => r.count > 0);
    // 2008 tablosu model yılına göre bölünmüş; aynı modeller birleştirilir
    const merged = new Map<string, (typeof rows)[number]>();
    for (const r of rows) {
      const key = `${r.brand}|${r.model}|${r.emission}`;
      const old = merged.get(key);
      if (old) old.count += r.count;
      else merged.set(key, r);
    }
    return [...merged.values()];
  }
  return [];
};
export const hasNotes = (year: number) => (DATA.get(year) ?? []).some((s) => s.blocks.length > 0);

const URL_RE = /(https?:\/\/[^\s,]+)/g;
const Rich: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(URL_RE).map((p, i) =>
      i % 2 ? (
        <a key={i} href={p} target="_blank" rel="noopener noreferrer" className="text-sky-300 hover:underline break-all">{p.replace(/^https?:\/\/(www\.)?/, '')}</a>
      ) : (
        <React.Fragment key={i}>{p}</React.Fragment>
      )
    )}
  </>
);

const FleetTable: React.FC<{ head: string[]; rows: string[][]; year: number }> = ({ head, rows, year }) => {
  const open = useContext(OpenVehicle);
  const brandCol = head.indexOf('Marka'), modelCol = head.indexOf('Model'), fuelCol = head.indexOf('Emisyon');
  let cur = yearCol(head, year);
  // Yılın sütunu henüz boşsa (rapor yayımlanmadı) bir önceki yıl vurgulanır
  if (rows.every((r) => num(r[cur]) === null) && rows.some((r) => num(r[cur - 1]) !== null)) cur -= 1;
  const prev = /^\d{4}$/.test(head[cur - 1] ?? '') ? cur - 1 : -1;
  const body = rows.filter((r) => r[0] !== 'Toplam');
  const total = rows.find((r) => r[0] === 'Toplam');
  const max = Math.max(1, ...body.map((r) => num(r[cur]) ?? 0));
  const hasDiff = prev >= 0 && body.some((r) => num(r[prev]) !== null) && body.some((r) => num(r[cur]) !== null);
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-[12px]">
        <thead className="text-neutral-500">
          <tr className="border-b border-neutral-800">
            {head.map((h, k) => (
              <th key={k} className={`py-1.5 pr-3 font-medium whitespace-nowrap ${k === cur || k === prev ? 'text-right' : 'text-left'}`}>{h}</th>
            ))}
            {hasDiff && <th className="py-1.5 text-right font-medium">Fark</th>}
          </tr>
        </thead>
        <tbody>
          {body.map((r, i) => {
            const diff = hasDiff && !GROUP_RE.test(r[cur]) && !GROUP_RE.test(r[prev]) ? (num(r[cur]) ?? 0) - (num(r[prev]) ?? 0) : 0;
            const vehicle = brandCol >= 0 && modelCol >= 0 ? rowVehicle(r[brandCol], r[modelCol], fuelCol >= 0 ? r[fuelCol] : '') : null;
            // Model hücresi boşsa bağlantı marka adında durur
            const linkCol = r[modelCol] && r[modelCol] !== '--' ? modelCol : brandCol;
            return (
              <tr key={i} onClick={vehicle ? () => open(vehicle) : undefined}
                className={`border-b border-neutral-800/60 hover:bg-neutral-800/50 ${vehicle ? 'cursor-pointer' : ''}`}>
                {r.map((c, k) => (
                  <td key={k} className={`py-1.5 pr-3 ${k === cur ? 'text-right font-mono font-semibold text-white min-w-16' : k === prev ? 'text-right font-mono text-neutral-500' : k === 0 ? 'text-neutral-300 whitespace-nowrap' : 'text-neutral-400'}`}
                    style={k === cur && num(c) !== null ? { background: `linear-gradient(to left, rgba(16,185,129,.22) ${(Number(c) / max) * 100}%, transparent 0)` } : undefined}>
                    {vehicle && k === linkCol
                      ? <button type="button" aria-haspopup="dialog" className={NAME_LINK}>{c}</button>
                      : c || '—'}
                  </td>
                ))}
                {hasDiff && (
                  <td className="py-1.5 text-right font-mono">
                    {diff !== 0 && <span className={`rounded px-1.5 py-0.5 text-[11px] ${diff > 0 ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'}`}>{diff > 0 ? '+' : '−'}{fmt(Math.abs(diff))}</span>}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
        {total && (
          <tfoot>
            <tr className="font-bold text-white">
              {total.map((c, k) => (
                <td key={k} className={`py-2 pr-3 ${k === cur || k === prev ? 'text-right font-mono' : ''}`}>{c}</td>
              ))}
              {hasDiff && <td />}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
};

const LinkRow: React.FC<{ text: string }> = ({ text }) => {
  const [, url, date, note] = /^(https?:\/\/[^\s,]+)(?:,\s*([\d.]+))?\s*(?:->|,)?\s*(.*)$/.exec(text)!;
  const video = /youtu/.test(url);
  const account = /\/\/(?:www\.)?x\.com\/([^/]+)/.exec(url)?.[1];
  const host = new URL(url).hostname.replace(/^www\./, '');
  return (
    <a href={url} target="_blank" rel="noopener noreferrer"
      className="group flex items-start gap-2.5 rounded-xl border border-neutral-800 bg-neutral-950/60 p-2.5 hover:border-sky-500/50 hover:bg-neutral-800/60 transition-colors">
      <span className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[11px] font-bold ${video ? 'bg-rose-500/15 text-rose-300' : 'bg-neutral-800 text-neutral-200'}`}>
        {video ? <Play className="w-3.5 h-3.5" /> : account ? '𝕏' : <Link2 className="w-3.5 h-3.5" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[12px] text-neutral-100">{note || 'Açıklama yok'}</span>
        <span className="block text-[10.5px] text-neutral-500">{video ? 'YouTube' : account ? `@${account}` : host}{date ? ` · ${date}` : ''}</span>
      </span>
      <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-neutral-600 group-hover:text-sky-300" />
    </a>
  );
};

const LOT_RE = /(\d+)\.\s*parti\s+(\d+)\s+adet(?:\s+araç)?\s+([\d.]+)\s+(takvim|tarihine)(?:\s+(?:gününe|günü)?\s*(?:kadar|içinde))?(?:\s*\(([^)]*teslim edildi)\))?/g;

const STEP_RE = /(her\s+)?(\d+)(?:\s*\([^)]*\))?\s+takvim günü(?:\s+içinde)?\s+en az\s+(\d+)\s+adet/gi;
/** “120 takvim günü içinde en az 50 adet, takip eden her 30 gün…” cümlesini parti listesine çevirir */
const steps = (d: string, total: number, duration: number) => {
  const lots: { n: number; day: number }[] = [];
  let day = 0, sum = 0;
  for (const [, every, gap, count] of d.matchAll(STEP_RE)) {
    do {
      day += Number(gap);
      lots.push({ n: Number(count), day });
      sum += Number(count);
    } while (every && Number(count) > 0 && sum < total && day < duration);
  }
  // Son parti ihale adedine tamamlanır; artan araç sözleşme süresini aşan yeni parti açmaz (en az adetler toplamı tutmayabilir)
  if (lots.length) lots[lots.length - 1].n += total - sum;
  return lots;
};

/** bare: yalnız teslimat takvimi (İhale Takip sayfası); tahmini tarihler de yalnız nottaki sözleşme tarihinden hesaplanır */
export const TenderCard: React.FC<{ text: string; details: string[]; bare?: boolean }> = ({ text, details, bare }) => {
  const ikn = /\d{4}\/\d+/.exec(text)?.[0];
  const parts = text.split(',').map((p) => p.trim());
  const firm = ikn ? parts[parts.length - 1] : null;
  const title = ikn ? text.slice(0, text.indexOf(ikn)).replace(/,\s*$/, '') : text;
  // “1.parti -> 21 Aralık'ta teslim edildi…” satırı o partiyi takvimde işaretler
  const done = new Map(details.flatMap((d) => {
    const m = /^(\d+)\.\s*parti\s*->\s*([^.]*teslim edildi)/.exec(d);
    return m ? [[m[1], m[2]] as const] : [];
  }));
  const plan = details.map((d, i) => {
        let lots: (string | undefined)[][] = [...d.matchAll(LOT_RE)].map((l) => { l[5] ??= done.get(l[1])!; return l; });
        const quantity = Number(/(\d+)\s*(?:adet|DİZEL)/i.exec(title)?.[1] ?? 0);
        const duration = Number(/Sözleşme.*?[\s,](\d+) gün(?!\S)/.exec(details.join('\n'))?.[1] ?? Infinity);
        // “parti” yazmayan eski ihaleler: takvim “en az … adet” cümlesinden çıkarılır
        const stepped = lots.length < 2 && quantity > 0 ? steps(d, quantity, duration) : [];
        if (stepped.length > 1) lots = stepped.map((l, k) => ['', String(k + 1), String(l.n), String(l.day), 'takvim', undefined]);
        if (lots.length < 2) return bare && !/parti|teslim|^Not:/i.test(d) ? null : <p key={i} className="mt-1.5 text-[12px] text-neutral-300"><Rich text={d} /></p>;
        const total = lots.reduce((s, l) => s + Number(l[2]), 0);
        const dates = deliveryDates(bare ? undefined : ikn, lots.filter((l) => l[4] === 'takvim').map((l) => Number(l[3])), details);
        return (
          <div key={i} className="mt-2.5">
            {stepped.length > 1 && <p className="mb-2 text-[12px] text-neutral-300"><Rich text={d} /></p>}
            <div className="text-[10.5px] text-neutral-500">Teslimat takvimi · {lots.length} parti · {fmt(total)} araç</div>
            <ol className="mt-1 grid grid-cols-3 sm:grid-cols-5 gap-1">
              {lots.map((l) => (
                <li key={l[1]} className={`rounded-lg border px-2 py-1.5 ${l[5] ? 'border-emerald-400 bg-emerald-500/25' : 'border-neutral-800 bg-neutral-900'}`}>
                  <div className="text-[10px] text-neutral-500">{l[1]}. parti</div>
                  <div className="text-sm font-bold text-emerald-300">{l[2]} <span className="text-[10px] font-normal text-neutral-500">adet</span></div>
                  <div className="text-[10px] font-mono text-neutral-400">{l[4] === 'takvim' ? `${l[3]}. güne kadar` : l[3]}</div>
                  {l[5] && <div className="mt-0.5 text-[10px] font-bold leading-tight text-emerald-200">{l[5]}</div>}
                  {!l[5] && l[4] === 'takvim' && dates && <div className="text-[10px] font-mono text-sky-300">≈ {dates.of(Number(l[3]))}</div>}
                </li>
              ))}
            </ol>
            {dates && lots.some((l) => l[4] === 'takvim') && <p className="mt-1 text-[10px] text-neutral-500">≈ tahmini son tarih: {dates.basis}.</p>}
          </div>
        );
      });
  if (bare) return <>{plan}</>;
  return (
    <article className="rounded-xl border border-neutral-800 bg-neutral-950/60 p-3">
      <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
        {firm && <span className="rounded-md bg-amber-500/15 px-1.5 py-0.5 font-bold text-amber-300">{firm}</span>}
        {ikn && <span className="font-mono text-neutral-500">İKN {ikn}</span>}
      </div>
      <h4 className="mt-1.5 text-[13px] font-semibold text-white">{title}</h4>
      {plan}
    </article>
  );
};

const TargetCard: React.FC<{ text: string; note: string[] }> = ({ text, note }) => {
  const m = /^(?:s\.(\d+),\s*)?(.*?)[,\s]+(\d+)\s*,\s*(\d+)\s*,\s*(%?[\d.]+)\s*$/.exec(text)!;
  const [, page, name, goal, done, rate] = m;
  const ratio = Math.min(100, (Number(done) / Number(goal)) * 100);
  return (
    <article className="rounded-xl border border-neutral-800 bg-neutral-950/60 p-3">
      <div className="text-[11.5px] font-semibold text-neutral-100">{name}</div>
      <div className="mt-2 flex items-baseline gap-1.5">
        <span className="text-xl font-bold text-white">{done}</span>
        <span className="text-[11px] text-neutral-500">gerçekleşen / {goal} hedef</span>
        <span className="ml-auto font-mono text-[11px] text-neutral-400">%{rate.replace('%', '')}</span>
      </div>
      <div className="mt-1 h-1.5 rounded-full bg-neutral-800"><div className="h-full rounded-full bg-emerald-400" style={{ width: `${ratio}%` }} /></div>
      {note.map((n, i) => <p key={i} className="mt-2 text-[11.5px] text-neutral-400"><Rich text={n} /></p>)}
      {page && <div className="mt-1.5 text-[10px] text-neutral-600">Faaliyet raporu s.{page}</div>}
    </article>
  );
};

const isTarget = (t: string) => /\d+\s*,\s*\d+\s*,\s*%?[\d.]+\s*$/.test(t);
const isTender = (t: string) => /\d{4}\/\d{4,}/.test(t) && !t.startsWith('http') && !t.includes('->');

/** İhale Takip sayfası için: notlardaki bütün ihale satırları, yılın bölümüne göre (yeniden eskiye) */
export const tendersByYear = () =>
  [...DATA]
    .map(([year, sections]) => ({
      year,
      tenders: sections
        .flatMap((s) => s.blocks)
        .flatMap((b) => (b.kind === 'line' && isTender(b.text) ? [{ text: b.text, details: b.details }] : [])),
    }))
    .filter((y) => y.tenders.length > 0)
    .sort((a, b) => b.year - a.year);

/** “2021 -> 3084” veya “2025 İBB FR -> 702 adet” biçimindeki yıl–sayı satırı */
const COUNT_RE = /^(\d{4})\s*([^->]*?)\s*->\s*(\d*)\s*(?:adet)?$/;
/** “**ÖHO**” gibi, altındaki sayıların adı olan satır */
const LABEL_RE = /^\*\*(.+)\*\*$/;

const CountCard: React.FC<{ label: string; lines: string[]; year: number }> = ({ label, lines, year }) => {
  const rows = lines.map((l) => COUNT_RE.exec(l)!).map(([, y, src, n]) => ({ y: Number(y), src, n: num(n) }));
  const max = Math.max(1, ...rows.map((r) => r.n ?? 0));
  const sorted = [...rows].sort((a, b) => a.y - b.y);
  const [a, b] = [sorted[0], sorted[sorted.length - 1]];
  const diff = sorted.length > 1 && a.n !== null && b.n !== null ? b.n - a.n : null;
  return (
    <div className="rounded-xl border border-neutral-800 bg-neutral-950/60 p-3">
      <div className="flex items-center gap-2">
        {label && <h4 className="text-[12px] font-semibold text-neutral-100">{label}</h4>}
        {!!diff && <span className={`ml-auto rounded px-1.5 py-0.5 font-mono text-[11px] ${diff > 0 ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'}`}>{diff > 0 ? '+' : '−'}{fmt(Math.abs(diff))}</span>}
      </div>
      {sorted.map((r) => (
        <div key={r.y} className="mt-1.5 flex items-center gap-2 text-[11.5px]">
          <span className={`shrink-0 font-mono ${r.y === year ? 'text-white font-bold' : 'text-neutral-500'}`}>{r.y}{r.src && ` · ${r.src}`}</span>
          <span className="h-1.5 min-w-0 flex-1 rounded-full bg-neutral-800">
            <span className={`block h-full rounded-full ${r.y === year ? 'bg-emerald-400' : 'bg-neutral-600'}`} style={{ width: `${((r.n ?? 0) / max) * 100}%` }} />
          </span>
          <span className="w-12 shrink-0 text-right font-mono font-semibold text-white">{r.n === null ? '—' : fmt(r.n)}</span>
        </div>
      ))}
    </div>
  );
};

type Item = { type: 'table' | 'link' | 'tender' | 'target' | 'image' | 'count' | 'label' | 'warn' | 'text'; block: Block; note: string[] };

/** Satır türüne göre grupla; hedef satırından sonraki açıklama hedef kartına girer */
function items(blocks: Block[]): Item[] {
  const out: Item[] = [];
  for (const block of blocks) {
    const last = out[out.length - 1];
    if (block.kind === 'table') out.push({ type: 'table', block, note: [] });
    else if (block.text.startsWith('http')) out.push({ type: 'link', block, note: [] });
    else if (block.text.startsWith('![[')) out.push({ type: 'image', block, note: [] });
    else if (COUNT_RE.test(block.text)) out.push({ type: 'count', block, note: [] });
    else if (LABEL_RE.test(block.text)) out.push({ type: 'label', block, note: [] });
    else if (block.text.startsWith('! ')) out.push({ type: 'warn', block, note: [] });
    else if (isTarget(block.text)) out.push({ type: 'target', block, note: [] });
    else if (isTender(block.text)) out.push({ type: 'tender', block, note: [] });
    else if (last?.type === 'target') last.note.push(block.text);
    else out.push({ type: 'text', block, note: [] });
  }
  return out;
}

const Body: React.FC<{ section: Section; year: number }> = ({ section, year }) => {
  const open = useContext(OpenVehicle);
  const move = section.sub === 'Gelen' || section.sub === 'Giden';
  const out: React.ReactNode[] = [];
  const list = items(section.blocks);
  for (let i = 0; i < list.length; i++) {
    const it = list[i];
    const b = it.block;
    if (b.kind === 'table') {
      out.push(<FleetTable key={i} head={b.head} rows={b.rows} year={year} />);
    } else if (it.type === 'count' || it.type === 'label') {
      // Ardışık sayı grupları (ÖHO, Otobüs AŞ) yan yana kartlar olur
      const groups: { label: string; lines: string[] }[] = [];
      let j = i;
      for (; j < list.length && (list[j].type === 'count' || list[j].type === 'label'); j++) {
        const text = (list[j].block as { text: string }).text;
        const name = LABEL_RE.exec(text)?.[1];
        if (name) groups.push({ label: name, lines: [] });
        else {
          if (!groups.length) groups.push({ label: '', lines: [] });
          groups[groups.length - 1].lines.push(text);
        }
      }
      out.push(<div key={i} className="grid sm:grid-cols-2 gap-2">{groups.map((g, k) => <CountCard key={k} label={g.label} lines={g.lines} year={year} />)}</div>);
      i = j - 1;
    } else if (it.type === 'warn') {
      out.push(<p key={i} className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-2.5 text-[12px] text-amber-200"><Rich text={b.text.slice(2)} /></p>);
    } else if (it.type === 'link') {
      const group = [b.text];
      while (list[i + 1]?.type === 'link') group.push((list[++i].block as { text: string }).text);
      out.push(<div key={i} className="grid sm:grid-cols-2 gap-2">{group.map((t, k) => <LinkRow key={k} text={t} />)}</div>);
    } else if (it.type === 'tender') out.push(<TenderCard key={i} text={b.text} details={b.details} />);
    else if (it.type === 'target') out.push(<TargetCard key={i} text={b.text} note={it.note} />);
    else if (it.type === 'image') {
      out.push(
        <p key={i} className="flex items-center gap-2 rounded-xl border border-dashed border-neutral-700 p-3 text-[11.5px] text-neutral-500">
          <ImageOff className="w-4 h-4" /> Görsel henüz siteye eklenmedi ({b.text.slice(3, -2)})
        </p>
      );
    } else {
      const m = move ? /^(\d+)(?:\s+adet)?\s+(.*?)\s*(?:->\s*(.*))?$/.exec(b.text) : null;
      const vehicle = m ? lineVehicle(m[2]) : null;
      out.push(
        m ? (
          <div key={i} className="flex items-baseline gap-3 rounded-lg border border-neutral-800 bg-neutral-950/60 px-3 py-2">
            <span className={`w-12 shrink-0 text-right font-mono text-sm font-bold ${section.sub === 'Gelen' ? 'text-emerald-300' : 'text-rose-300'}`}>
              {section.sub === 'Gelen' ? '+' : '−'}{m[1]}
            </span>
            <span className="min-w-0 text-[12px] text-neutral-100">
              {vehicle
                ? <button type="button" aria-haspopup="dialog" onClick={() => open(vehicle)} className={NAME_LINK}>{m[2]}</button>
                : m[2]}
              {m[3] && <span className="block text-[11px] text-neutral-500"><Rich text={m[3]} /></span>}
            </span>
          </div>
        ) : (
          <p key={i} className={`text-[12.5px] leading-relaxed ${b.text.startsWith('"') ? 'border-l-2 border-sky-500/60 pl-3 italic text-neutral-300' : 'text-neutral-300'}`}>
            <Rich text={b.text} />
          </p>
        )
      );
    }
  }
  return <div className="space-y-2">{out}</div>;
};

const iconOf = (title: string) =>
  title.startsWith('Hedef') || title.includes('Hedefler') ? Target
    : title === 'Özet' ? Info
    : title === 'Araç Alımları' ? Gavel
    : title === 'Test' ? CalendarClock
    : title.includes('ÖHO') ? Link2
    : FileText;

export const IettYearNotes: React.FC<{ year: number; onOpenVehicle: (vehicle: string) => void }> = ({ year, onOpenVehicle }) => {
  const sections = (DATA.get(year) ?? []).filter((s) => s.blocks.length > 0);
  const total = totalOf(year);
  const before = totalOf(year - 1) ?? (() => {
    // Önceki yılın kendi bölümü yoksa bu yılın tablosundaki sütundan al
    for (const s of sections) {
      for (const b of s.blocks) {
        if (b.kind !== 'table') continue;
        const k = b.head.indexOf(String(year - 1));
        const row = b.rows.find((r) => r[0] === 'Toplam');
        if (k >= 0 && row) return num(row[k]);
      }
    }
    return null;
  })();
  const diff = total !== null && before !== null ? total - before : null;

  // 1997 ve öncesinde yalnız değişiklik olan yıllar yazılı: aradaki yıllarda filo son yazılan yılınkidir
  const since = !DATA.has(year) && year < 1997 ? Math.max(...[...DATA.keys()].filter((y) => y < year)) : null;
  const shown = since !== null ? totalOf(since) : total;

  // Aynı ana başlığın alt bölümleri tek kartta toplanır; Gelen ve Giden yan yana durur
  const cards: { title: string; parts: Section[] }[] = [];
  for (const s of sections) {
    const title = s.sub === 'Gelen' || s.sub === 'Giden' ? 'Gelen ve giden araçlar' : s.title;
    const card = cards.find((c) => c.title === title);
    if (card) card.parts.push(s);
    else cards.push({ title, parts: [s] });
  }

  return (
    <OpenVehicle.Provider value={onOpenVehicle}>
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-emerald-950/70 via-neutral-900 to-neutral-950 p-5 sm:p-7">
        <div className="text-[11px] uppercase tracking-[0.2em] text-emerald-300/80">İETT yıl dosyası</div>
        <div className="mt-1 flex flex-wrap items-end gap-x-8 gap-y-2">
          <div className="text-6xl sm:text-7xl font-black text-white leading-none">{year}</div>
          {shown !== null && (
            <div>
              <div className="text-3xl font-bold text-white">{fmt(shown)}</div>
              <div className="text-[11.5px] text-neutral-400">
                {sections.some((s) => s.title.startsWith('ÖHO')) ? 'İETT toplam araç (ÖHO ayrı)' : 'toplam araç'}
                {diff !== null && (diff === 0 ? ' · önceki yılla aynı' : <span className={diff > 0 ? 'text-emerald-300' : 'text-rose-300'}> · {diff > 0 ? '▲' : '▼'} {fmt(Math.abs(diff))}</span>)}
              </div>
            </div>
          )}
        </div>
      </div>

      {cards.length === 0 && (
        <p className="rounded-2xl border border-dashed border-neutral-700 p-8 text-center text-sm text-neutral-500">{since !== null ? `${year} yılında filoda değişiklik yok; sayı ${since} yılındaki gibi.` : `${year} için henüz not yok.`}</p>
      )}

      {cards.map((c) => {
        const moves = c.title === 'Gelen ve giden araçlar';
        const Icon = moves ? (c.parts[0].sub === 'Gelen' ? LogIn : LogOut) : iconOf(c.title);
        return (
          <section key={c.title} className="rounded-2xl bg-neutral-900 border border-neutral-800 p-3.5 sm:p-5 min-w-0">
            <h2 className="flex items-center gap-2 text-sm font-bold text-white">
              <Icon className="w-4 h-4 text-emerald-300 shrink-0" /> {c.title || 'Notlar'}
            </h2>
            <div className={`mt-3 ${moves ? 'grid gap-4 md:grid-cols-2 items-start' : 'space-y-4'}`}>
              {c.parts.map((s, i) => (
                <div key={i} className="min-w-0">
                  {s.sub && <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">{s.sub}</h3>}
                  <Body section={s} year={year} />
                </div>
              ))}
            </div>
          </section>
        );
      })}

      {SOURCES.length > 0 && (
        <footer className="border-t border-neutral-800 pt-3 text-[11.5px] text-neutral-500">
          <h2 className="font-semibold uppercase tracking-wider text-[11px]">Kaynaklar</h2>
          <ul className="mt-1.5 space-y-1">
            {SOURCES.map((t) => (
              <li key={t}>{t.split('*').map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part))}</li>
            ))}
          </ul>
        </footer>
      )}
    </div>
    </OpenVehicle.Provider>
  );
};
