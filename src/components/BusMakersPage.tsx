import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Bus, ExternalLink, Factory, X } from 'lucide-react';
import { BUS_MAKERS, BusMaker, BusModel, SOURCES } from '../data/busMakersData';

const img = (maker: string, name: string) => `${import.meta.env.BASE_URL}brands/${maker}/${name}.webp`;
const tl = (n: number) => n.toLocaleString('tr-TR') + ' TL';
const TABS = ['Modeller', 'Hakkında', 'Fabrikalar', 'İhaleler'] as const;

const Source: React.FC<{ id: string }> = ({ id }) => {
  const s = SOURCES[id];
  return s.url ? (
    <a href={s.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[10.5px] text-amber-300/80 hover:text-amber-200 underline underline-offset-2">
      {s.label} <ExternalLink className="w-2.5 h-2.5 shrink-0" />
    </a>
  ) : <span className="text-[10.5px] text-neutral-500">{s.label}</span>;
};

const ModelDialog: React.FC<{ maker: BusMaker; model: BusModel; onClose: () => void }> = ({ maker, model, onClose }) => (
  <div className="fixed inset-0 z-[2100] overflow-y-auto bg-black/80 backdrop-blur-sm p-2 sm:p-6" onClick={onClose}>
    <div role="dialog" aria-modal="true" aria-label={model.name} onClick={(e) => e.stopPropagation()}
      className="relative mx-auto max-w-3xl overflow-hidden rounded-3xl border border-neutral-700 bg-neutral-950 shadow-2xl">
      <button type="button" onClick={onClose} aria-label="Kapat" className="absolute right-3 top-3 z-10 rounded-full bg-black/70 p-2 text-white hover:bg-black cursor-pointer"><X className="w-4 h-4" /></button>
      {model.image && <img src={img(maker.id, model.image)} alt={`${maker.name} ${model.name}`} className="w-full" />}
      <div className="space-y-5 p-4 sm:p-6">
        <div>
          <h2 className="text-2xl font-bold text-white">{maker.name} {model.name}</h2>
          <p className="text-sm text-amber-300">{model.type}</p>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {model.highlights.map(([k, v]) => (
            <div key={k} className="rounded-2xl border border-neutral-800 bg-neutral-900 p-3 text-center">
              <div className="text-lg sm:text-2xl font-bold text-white">{v}</div>
              <div className="text-[10.5px] uppercase tracking-wider text-neutral-500">{k}</div>
            </div>
          ))}
        </div>
        <section>
          <h3 className="mb-1 text-sm font-bold text-white">Teknik özellikler</h3>
          <dl className="divide-y divide-neutral-800 text-[12.5px]">
            {model.specs.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[9rem_1fr] gap-3 py-1.5"><dt className="text-neutral-500">{k}</dt><dd className="text-neutral-200">{v}</dd></div>
            ))}
          </dl>
          <Source id={model.source} />
          {model.image && (
            <figure className="mt-3">
              <img src={img(maker.id, `${model.image}-olcu`)} alt={`${model.name} teknik çizimi ve ölçüleri`} loading="lazy" className="w-full rounded-2xl" />
              <figcaption className="mt-1 text-[10.5px] text-neutral-500">Fotoğraf ve ölçü çizimi: üretici kataloğu (Ulaşım A.Ş.)</figcaption>
            </figure>
          )}
        </section>
        {model.timeline.length > 0 && (
          <section>
            <h3 className="mb-2 text-sm font-bold text-white">Nesiller ve üretim</h3>
            <ol className="space-y-2 border-l border-amber-400/40 pl-4">
              {model.timeline.map((t) => (
                <li key={t.text + t.year} className="text-[12.5px]">
                  {t.year && <b className="mr-2 text-amber-300">{t.year}</b>}{t.text}<div><Source id={t.source} /></div>
                </li>
              ))}
            </ol>
          </section>
        )}
        {model.deliveries.length > 0 && (
          <section>
            <h3 className="mb-2 text-sm font-bold text-white">Kullanan şehirler</h3>
            <ul className="grid gap-2 sm:grid-cols-2">
              {model.deliveries.map((x) => (
                <li key={x.url}>
                  <a href={x.url} target="_blank" rel="noreferrer" className="flex h-full items-center gap-3 rounded-2xl border border-neutral-800 bg-neutral-900 p-3 hover:border-amber-400/50">
                    <span className="min-w-14 text-lg font-bold text-white">{x.count}</span>
                    <span className="flex-1 text-[12px]">
                      <span className="block text-neutral-100">{x.place}</span>
                      {x.note && <span className="block text-[10.5px] text-neutral-500">{x.note}</span>}
                      <span className="block text-[10.5px] text-amber-300/80">Kaynak: Ulaşım A.Ş. haberi</span>
                    </span>
                    <ExternalLink className="w-3 h-3 text-neutral-500 shrink-0" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  </div>
);

export const BusMakersPage: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [makerId, setMakerId] = useState<string | null>(null);
  const [tab, setTab] = useState<(typeof TABS)[number]>('Modeller');
  const [open, setOpen] = useState<BusModel | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const maker = BUS_MAKERS.find((m) => m.id === makerId);

  useEffect(() => { root.current?.scrollTo(0, 0); }, [makerId]);
  useEffect(() => {
    // Esc: önce model penceresi, sonra marka sayfası, en son sayfanın kendisi kapanır
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (open) setOpen(null);
      else if (makerId) setMakerId(null);
      else onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, makerId, onClose]);

  const max = maker ? Math.max(...maker.tenders.map((t) => t.total)) : 0;
  const sum = maker?.tenders.reduce((a, t) => ({ count: a.count + t.count, total: a.total + t.total }), { count: 0, total: 0 });

  return (
    <div ref={root} role="dialog" aria-modal="true" aria-label="Otobüs Üreticileri" className="fixed inset-0 z-[2000] overflow-y-auto bg-neutral-950 text-neutral-200 select-text">
      <header className="sticky top-0 z-10 border-b border-neutral-800 bg-neutral-950/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-4 px-3 py-2.5">
          <button type="button" onClick={() => (maker ? setMakerId(null) : onClose())} className="flex items-center gap-1.5 rounded-xl border border-neutral-700 bg-neutral-900 px-2.5 py-1.5 text-xs font-semibold hover:bg-neutral-800 cursor-pointer">
            <ArrowLeft className="w-3.5 h-3.5" /> {maker ? 'Markalar' : 'Haritaya dön'}
          </button>
          <h1 className="flex items-center gap-2 text-base font-bold text-white"><Factory className="w-4 h-4 text-amber-300" /> Otobüs Üreticileri</h1>
        </div>
      </header>

      {!maker ? (
        <main className="mx-auto grid max-w-5xl gap-3 px-3 py-4 sm:grid-cols-2">
          {BUS_MAKERS.map((m) => (
            <button key={m.id} type="button" onClick={() => { setMakerId(m.id); setTab('Modeller'); }}
              className="group relative overflow-hidden rounded-3xl border border-neutral-800 text-left hover:border-amber-400/60 cursor-pointer">
              <img src={img(m.id, 'lf25')} alt="" className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/70 to-transparent p-4 pt-12">
                <div className="text-3xl font-black tracking-wide text-white">{m.name}</div>
                <div className="text-xs text-neutral-300">{m.company}</div>
                <div className="mt-1 text-[11px] text-amber-300">{m.models.length} model · {m.factories.filter((f) => !f.name.startsWith('AR-GE')).length} üretim tesisi</div>
              </div>
            </button>
          ))}
        </main>
      ) : (
        <main className="mx-auto max-w-5xl space-y-4 px-3 py-4">
          <div className="relative overflow-hidden rounded-3xl border border-neutral-800">
            <img src={img(maker.id, 'lf25')} alt={`${maker.name} Ultra LF25`} className="h-52 w-full object-cover sm:h-80" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black to-transparent p-4 pt-14">
              <h2 className="text-4xl font-black tracking-wide text-white">{maker.name}</h2>
              <p className="text-sm text-neutral-300">{maker.company}</p>
            </div>
          </div>
          <nav className="flex gap-1 overflow-x-auto rounded-2xl border border-neutral-800 bg-neutral-900 p-1">
            {TABS.map((t) => (
              <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)}
                className={`flex-1 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${tab === t ? 'bg-amber-400 text-neutral-950' : 'text-neutral-400 hover:text-white'}`}>{t}</button>
            ))}
          </nav>

          {tab === 'Modeller' && (
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {maker.models.map((m) => (
                <li key={m.id}>
                  <button type="button" aria-haspopup="dialog" onClick={() => setOpen(m)}
                    className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900 text-left hover:border-amber-400/60 cursor-pointer">
                    {m.image
                      ? <img src={img(maker.id, m.image)} alt="" loading="lazy" className="aspect-[16/9] w-full object-cover" />
                      : <span className="flex aspect-[16/9] w-full items-center justify-center bg-neutral-800/50"><Bus className="w-10 h-10 text-neutral-600" /></span>}
                    <span className="block p-3">
                      <span className="block text-[10px] uppercase tracking-wider text-amber-300">{m.group}</span>
                      <span className="block text-base font-bold text-white">{m.name}</span>
                      <span className="block text-[11.5px] text-neutral-400">{m.type}</span>
                      <span className="mt-2 flex flex-wrap gap-1">
                        {m.highlights.map(([k, v]) => <span key={k} className="rounded-md bg-neutral-800 px-1.5 py-0.5 text-[10.5px] text-neutral-300">{k}: {v}</span>)}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {tab === 'Hakkında' && (
            <div className="space-y-5">
              <ul className="space-y-2 rounded-2xl border border-neutral-800 bg-neutral-900 p-4">
                {maker.intro.map((x) => <li key={x.text} className="text-sm">{x.text}<div><Source id={x.source} /></div></li>)}
              </ul>
              <ol className="space-y-3 border-l-2 border-amber-400/40 pl-5">
                {maker.history.map((h) => (
                  <li key={h.date} className="relative">
                    <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full bg-amber-400" />
                    <b className="text-sm text-white">{h.date}</b>
                    <p className="text-[12.5px]">{h.text}</p>
                    <Source id={h.source} />
                  </li>
                ))}
              </ol>
            </div>
          )}

          {tab === 'Fabrikalar' && (
            <div className="grid gap-3 md:grid-cols-3">
              {maker.factories.map((f) => (
                <section key={f.name} className="rounded-2xl border border-neutral-800 bg-neutral-900 p-4">
                  <Factory className="mb-2 w-6 h-6 text-amber-300" />
                  <h3 className="text-base font-bold text-white">{f.name}</h3>
                  <p className="mb-2 text-[11px] text-neutral-500">{f.place}</p>
                  <ul className="space-y-2">{f.facts.map((x) => <li key={x.text} className="text-[12.5px]">{x.text}<div><Source id={x.source} /></div></li>)}</ul>
                </section>
              ))}
            </div>
          )}

          {tab === 'İhaleler' && sum && (
            <section className="space-y-3 rounded-2xl border border-neutral-800 bg-neutral-900 p-4">
              <div>
                <div className="text-3xl font-black text-white">{tl(sum.total)}</div>
                <div className="text-xs text-neutral-400">İBB (İETT) ihaleleri · {sum.count} ihale · nominal tutar</div>
              </div>
              <ul className="space-y-3">
                {[...maker.tenders].reverse().map((t) => (
                  <li key={t.year}>
                    <div className="flex justify-between text-[12.5px]"><b className="text-white">{t.year} · {t.count} ihale</b><span>{tl(t.total)}</span></div>
                    <div className="my-1 h-2.5 overflow-hidden rounded-full bg-neutral-800"><div className="h-full rounded-full bg-amber-400" style={{ width: `${(t.total / max) * 100}%` }} /></div>
                    <div className="text-[10.5px] text-neutral-500">İKN: {t.ikns.join(', ')}</div>
                  </li>
                ))}
              </ul>
              <Source id="ekap" />
            </section>
          )}
        </main>
      )}
      {maker && open && <ModelDialog maker={maker} model={open} onClose={() => setOpen(null)} />}
    </div>
  );
};
