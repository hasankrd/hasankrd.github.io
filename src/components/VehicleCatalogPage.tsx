import React, { useEffect, useState } from 'react';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { TEMPLATE_SIZE, VEHICLE_TEMPLATE, fieldCount, usedVehicles } from '../data/vehicleCatalog';
import { VehiclePopup } from './VehiclePopup';

const VEHICLES = usedVehicles();

export const VehicleCatalogPage: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const q = query.trim().toLocaleLowerCase('tr');
  const shown = VEHICLES.filter((v) => v.key.toLocaleLowerCase('tr').includes(q));
  const groups = [
    { title: 'Güncel filo', list: shown.filter((v) => v.current) },
    { title: 'Geçmişte kullanılanlar', list: shown.filter((v) => !v.current) },
  ];

  return (
    <div role="dialog" aria-modal="true" aria-label="Araç Kataloğu" className="fixed inset-0 z-[2000] overflow-y-auto bg-neutral-950 text-neutral-200 select-text">
      <header className="sticky top-0 z-10 bg-neutral-950/95 backdrop-blur border-b border-neutral-800">
        <div className="mx-auto max-w-5xl px-3 py-2.5 flex flex-wrap items-center gap-x-4 gap-y-2">
          <button type="button" onClick={onClose} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border border-neutral-700 bg-neutral-900 hover:bg-neutral-800 cursor-pointer">
            <ArrowLeft className="w-3.5 h-3.5" /> Haritaya dön
          </button>
          <h1 className="flex items-center gap-2 text-base font-bold text-white">
            <BookOpen className="w-4 h-4 text-emerald-300" /> Araç Kataloğu
          </h1>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Marka veya model ara" aria-label="Marka veya model ara"
            className="w-full sm:w-64 sm:ml-auto rounded-lg border border-neutral-700 bg-neutral-900 px-2.5 py-1.5 text-xs text-white" />
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-3 py-4 space-y-5">
        <details className="rounded-2xl border border-neutral-800 bg-neutral-900 p-3.5">
          <summary className="cursor-pointer text-sm font-bold text-white">Kart şablonu ({TEMPLATE_SIZE} alan)</summary>
          <ul className="mt-2 space-y-1 text-[12px]">
            {VEHICLE_TEMPLATE.map((s) => (
              <li key={s.title}><b className="text-emerald-300">{s.title}:</b> <span className="text-neutral-300">{Object.values(s.fields).join(', ')}</span></li>
            ))}
          </ul>
        </details>
        {groups.map((g) => g.list.length > 0 && (
          <section key={g.title}>
            <h2 className="mb-2 text-sm font-bold text-white">{g.title} <span className="font-normal text-neutral-500">({g.list.length})</span></h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {g.list.map((v) => {
                const n = fieldCount(v.key);
                return (
                  <li key={v.key}>
                    <button type="button" aria-haspopup="dialog" onClick={() => setOpen(v.key)}
                      className="w-full h-full rounded-xl border border-neutral-800 bg-neutral-900 p-2.5 text-left hover:border-emerald-500/50 cursor-pointer">
                      <span className="block text-[12.5px] text-neutral-100">{v.key}</span>
                      <span className={`block text-[10.5px] ${n ? 'text-emerald-300' : 'text-neutral-500'}`}>
                        {n ? `${n}/${TEMPLATE_SIZE} alan dolu` : 'Henüz doldurulmadı'}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        {shown.length === 0 && <p className="text-sm text-neutral-500">Eşleşen araç yok.</p>}
      </main>
      {open && <VehiclePopup model={open} onClose={() => setOpen(null)} />}
    </div>
  );
};
