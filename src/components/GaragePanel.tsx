import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Warehouse, X } from 'lucide-react';
import { IETT_GARAGE_SOURCES, IettGarage, garageArea } from '../data/iettGaragesData';

interface GaragePanelProps {
  garages: IettGarage[]; // seçili tarihte hizmette olanlar
  year: number;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onClose: () => void;
}

/** Seçili tarihteki İETT garajlarının tablo bilgileri */
export const GaragePanel: React.FC<GaragePanelProps> = ({ garages, year, selectedId, onSelect, onClose }) => {
  const [collapsed, setCollapsed] = useState(false);
  const total = garages.reduce((sum, g) => sum + (garageArea(g, year)?.m2 ?? 0), 0);
  const europe = garages.filter((g) => g.side === 'Avrupa').length;
  const sorted = [...garages].sort((a, b) => a.name.localeCompare(b.name, 'tr'));

  return (
    <section
      aria-label="İETT garajları"
      className="absolute z-[420] left-2.5 right-2.5 top-12 max-h-[min(58%,340px)] sm:right-auto sm:left-4 sm:top-4 sm:w-[320px] sm:max-h-[calc(100%-2rem)] short:top-2 short:max-h-[calc(100%-1rem)] flex flex-col rounded-2xl bg-neutral-950/95 backdrop-blur-xl border border-orange-500/40 shadow-2xl pointer-events-auto select-text"
    >
      <div className="p-2.5 shrink-0 flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-white">
            <Warehouse className="w-3.5 h-3.5 text-orange-300" />
            İETT garajları · {year}
          </div>
          <div className="mt-0.5 text-[10.5px] text-neutral-400">
            {garages.length} garaj (Avrupa {europe}, Anadolu {garages.length - europe}) ·{' '}
            {year < 2017
              ? 'alan verisi 2017’den başlar'
              : `${total.toLocaleString('tr-TR')} m²${year > 2025 ? ' (2025 alanları + yeni garajlar)' : ''}`}
          </div>
        </div>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? 'Listeyi aç' : 'Listeyi küçült'}
            className="p-1 rounded-md text-neutral-400 hover:text-white hover:bg-neutral-800 cursor-pointer"
          >
            {collapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Garajları gizle"
            className="p-1 rounded-md text-neutral-400 hover:text-white hover:bg-neutral-800 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {!collapsed && (
        <div className="min-h-0 overflow-y-auto px-2.5 pb-2.5">
          <ul className="space-y-1">
            {sorted.map((g) => {
              const area = garageArea(g, year);
              const open = selectedId === g.id;
              return (
                <li key={g.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(g.id)}
                    aria-expanded={open}
                    className={`w-full text-left px-2 py-1.5 rounded-lg border cursor-pointer ${
                      open ? 'bg-orange-500/15 border-orange-500/40' : 'border-transparent hover:bg-neutral-800'
                    }`}
                  >
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="text-[11.5px] font-semibold text-neutral-100">{g.name}</span>
                      <span className="shrink-0 text-[10.5px] font-mono text-cyan-300">
                        {area
                          ? `${area.m2.toLocaleString('tr-TR')} m²${g.areas[year] === undefined && area.label !== 'İETT sayfası' ? ` (${area.label.slice(0, 4)})` : ''}`
                          : 'alan yok'}
                      </span>
                    </span>
                    <span className="block text-[10.5px] text-neutral-400">
                      {g.district} · {g.side} · {g.kind === 'Park' ? 'Park garajı' : 'Normal'} · Açılış{' '}
                      {g.openYear ?? 'bilinmiyor'}
                    </span>
                    {!g.position && <span className="block text-[10px] text-amber-300">Konum bulunamadı, haritada yok</span>}
                    {open && (
                      <span className="block mt-1 text-[10.5px] text-neutral-300">
                        {area && <span className="block">Alan: {area.label}</span>}
                        {g.capacity && <span className="block">Araç kapasitesi: {g.capacity} (İETT sayfası, güncel)</span>}
                        {Object.keys(g.areas).length > 0 && (
                          <span className="block text-neutral-400">
                            Yıllara göre m²:{' '}
                            {Object.entries(g.areas)
                              .map(([y, v]) => `${y}: ${v.toLocaleString('tr-TR')}`)
                              .join(' · ')}
                          </span>
                        )}
                        {g.approx && <span className="block text-amber-300">{g.approx}</span>}
                        {g.note && <span className="block text-neutral-400">{g.note}</span>}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="mt-2 text-[10px] leading-relaxed text-neutral-500">
            Yalnız açılış yılı bilinen garajlar o yılın başından itibaren gösterilir.{' '}
            {IETT_GARAGE_SOURCES.map((s, i) => (
              <React.Fragment key={s.url}>
                {i > 0 && ' · '}
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-sky-300 hover:underline">
                  {s.label}
                </a>
              </React.Fragment>
            ))}
          </p>
        </div>
      )}
    </section>
  );
};
