import React, { useEffect } from 'react';
import { ArrowLeft, Gavel } from 'lucide-react';
import { tendersByYear } from './IettYearNotes';
import { TENDERS } from '../data/iettTenders';

// İhaleler iett.md’den gelir; iettTenders.ts’te kaydı olan ihalede tarih, bedel ve kaynak bağlantıları oradan alınır.
const MONTHS = 'Ocak|Şubat|Mart|Nisan|Mayıs|Haziran|Temmuz|Ağustos|Eylül|Ekim|Kasım|Aralık';
const DATE_RE = new RegExp(`^(\\d{1,2})\\s+(${MONTHS})(?:\\s+(\\d{4}))?(?:['’]\\p{L}+)?\\s+`, 'u');

const read = (year: number, { text, details }: { text: string; details: string[] }) => {
  const ikn = /\d{4}\/\d+/.exec(text)![0];
  const known = TENDERS.find((t) => t.ikn === ikn);
  const head = text.slice(0, text.indexOf(ikn)).replace(/[,\s]+$/, '');
  const date = DATE_RE.exec(head);
  const title = known?.title ?? head.slice(date?.[0].length ?? 0).replace(/\s*(için ihale yapıldı|[Ii̇İ]halesi)$/u, '');
  const all = details.join('\n');
  const signed = /Sözleşme [Tt]arihi\s*:\s*(\d{2}\.\d{2}\.\d{4})/.exec(all)?.[1];
  const value = /Sözleşme [Bb]edeli\s*:\s*([\d.]+),\d{2}\s*(TRY|EUR)/.exec(all);
  return {
    ikn,
    title,
    count: [...head.matchAll(/(\d+)\s*(?:adet|DİZEL)/gi)].reduce((t, m) => t + Number(m[1]), 0),
    firm: known?.winner ?? text.slice(text.indexOf(ikn) + ikn.length).replace(/^[,\s]+/, ''),
    date: known?.schedule.find(([k]) => k === 'İhale' || k === 'Tekliflerin alınması')?.[1] ?? (date ? `${date[1]} ${date[2]} ${date[3] ?? year}` : '—'),
    signed: known?.schedule.find(([k]) => k === 'Sözleşme')?.[1] ?? signed ?? '—',
    value: known?.rows.find(([k]) => k === 'Sözleşme bedeli')?.[1] ?? (value ? `${value[1]} ${value[2] === 'TRY' ? 'TL' : 'EUR'}` : '—'),
    sources: known?.sources ?? [],
  };
};

const YEARS = tendersByYear().map(({ year, tenders }) => ({ year, tenders: tenders.map((t) => read(year, t)) }));
const fmt = (n: number) => n.toLocaleString('tr-TR');

export const TenderTrackingPage: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div role="dialog" aria-modal="true" aria-label="İhale Takip" className="fixed inset-0 z-[2000] overflow-y-auto bg-neutral-950 text-neutral-200 select-text">
      <header className="sticky top-0 z-10 border-b border-neutral-800 bg-neutral-950/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-4 px-3 py-2.5">
          <button type="button" onClick={onClose} className="flex items-center gap-1.5 rounded-xl border border-neutral-700 bg-neutral-900 px-2.5 py-1.5 text-xs font-semibold hover:bg-neutral-800 cursor-pointer">
            <ArrowLeft className="w-3.5 h-3.5" /> Haritaya dön
          </button>
          <h1 className="flex items-center gap-2 text-base font-bold text-white"><Gavel className="w-4 h-4 text-violet-300" /> İhale Takip</h1>
        </div>
        <nav aria-label="Yıllar" className="mx-auto flex max-w-5xl gap-1.5 overflow-x-auto px-3 pb-2">
          {YEARS.map(({ year }) => (
            <button key={year} type="button" onClick={() => document.getElementById(`ihale-${year}`)?.scrollIntoView({ behavior: 'smooth' })}
              className="shrink-0 rounded-lg border border-neutral-800 bg-neutral-900 px-2.5 py-1 font-mono text-xs hover:border-violet-400/60 cursor-pointer">
              {year}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-3 py-4">
        {YEARS.map(({ year, tenders }) => (
          <section key={year} id={`ihale-${year}`} className="scroll-mt-28">
            <div className="flex items-baseline gap-3 border-b border-neutral-800 pb-1.5">
              <h2 className="text-2xl font-black text-white">{year}</h2>
              <span className="text-xs text-neutral-400">{tenders.length} ihale · {fmt(tenders.reduce((t, x) => t + x.count, 0))} araç</span>
            </div>
            <div className="mt-2.5 grid gap-2.5 md:grid-cols-2">
              {tenders.map((t) => (
                <article key={t.ikn} className="flex flex-col rounded-2xl border border-neutral-800 bg-neutral-900 p-3.5">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="rounded-md bg-violet-500/15 px-1.5 py-0.5 font-bold text-violet-300">{t.date}</span>
                    <span className="font-mono text-neutral-500">İKN {t.ikn}</span>
                  </div>
                  <h3 className="mt-2 text-[13px] font-semibold text-white">{t.title}</h3>
                  <dl className="mt-2 flex-1 text-[12px]">
                    {[['Kazanan / yüklenici', t.firm], ['Sözleşme tarihi', t.signed], ['Sözleşme bedeli', t.value]].map(([k, v]) => (
                      <div key={k} className="flex justify-between gap-3 border-t border-neutral-800 py-1.5">
                        <dt className="shrink-0 text-neutral-400">{k}</dt>
                        <dd className="text-right text-neutral-50">{v}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="text-[10.5px] text-neutral-500">
                    Kaynak:{' '}
                    {t.sources.length === 0 && 'İETT notları (faaliyet raporları, EKAP ihale kayıtları)'}
                    {t.sources.map((s, i) => (
                      <React.Fragment key={s.url}>
                        {i > 0 && '; '}
                        <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-sky-300 hover:underline">{s.label}</a>
                      </React.Fragment>
                    ))}
                  </p>
                </article>
              ))}
            </div>
          </section>
        ))}
      </main>
    </div>
  );
};
