import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import type { Tender } from '../data/iettTenders';
import { deliveryDates } from '../data/tenderDates';

const H3 = 'mt-4 mb-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300';
const Rows: React.FC<{ rows: [string, string][] }> = ({ rows }) => (
  <dl>
    {rows.map(([k, v]) => (
      <div key={k} className="flex justify-between gap-3 py-1.5 border-b border-neutral-800">
        <dt className="text-neutral-400">{k}</dt>
        <dd className="text-right text-neutral-50">{v}</dd>
      </div>
    ))}
  </dl>
);

/** İhale detayı: kimler girdi, kim kazandı, iş takvimi */
export const TenderPopup: React.FC<{ tender: Tender; onClose: () => void }> = ({ tender, onClose }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      onClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const dates = deliveryDates(tender.ikn, (tender.deliveries ?? []).map(([, day]) => day));

  return (
    <div className="fixed inset-0 z-[2100] flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={tender.title} onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md max-h-full flex flex-col rounded-2xl bg-neutral-900 border border-neutral-700 shadow-2xl text-neutral-200 select-text">
        <div className="flex items-start justify-between gap-3 p-4 border-b border-neutral-800">
          <div>
            <h2 className="text-sm font-bold text-white">{tender.title}</h2>
            <p className="text-[11px] text-neutral-400">İKN {tender.ikn}</p>
          </div>
          <button type="button" autoFocus onClick={onClose} aria-label="Kapat"
            className="p-1 rounded-md text-neutral-400 hover:text-white hover:bg-neutral-800 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="min-h-0 overflow-y-auto p-4 text-[12.5px]">
          <Rows rows={tender.rows} />
          <h3 className={H3}>Kimler girdi</h3>
          <Rows rows={tender.bids.map(([n, v]) => [n, `${v.toLocaleString('tr-TR')} TL`])} />
          {tender.bidsNote && <p className="mt-1 text-[11px] text-amber-300">{tender.bidsNote}</p>}
          <h3 className={H3}>Kim kazandı</h3>
          <p className="font-semibold text-white">{tender.winner}</p>
          <h3 className={H3}>İş takvimi</h3>
          <Rows rows={tender.schedule} />
          {tender.deliveries && (
            <>
              <h3 className={H3}>Teslimat partileri</h3>
              <Rows rows={tender.deliveries.map(([n, day], i) => [`${i + 1}. parti · ${n} adet`, `${day}. takvim gününe kadar${dates ? ` (≈ ${dates.of(day)})` : ''}${i < (tender.delivered?.lots ?? 0) ? ' · ✓ teslim edildi' : ''}`])} />
              {tender.delivered && <p className="mt-1 text-[11px] text-emerald-300">{tender.delivered.lots === 1 ? '1. parti' : `İlk ${tender.delivered.lots} parti`} teslim edildi. Kaynak: {tender.delivered.source}.</p>}
              {dates && <p className="mt-1 text-[11px] text-neutral-500">≈ tahmini son tarih: {dates.basis}.</p>}
              <p className="mt-1 text-[11px] text-neutral-500">
                Toplam {tender.deliveries.reduce((t, [n]) => t + n, 0)} adet.
                {tender.deliveriesSource && (
                  <>
                    {' '}Kaynak:{' '}
                    <a href={tender.deliveriesSource.url} target="_blank" rel="noopener noreferrer" className="text-sky-300 hover:underline">
                      {tender.deliveriesSource.label}
                    </a>
                  </>
                )}
              </p>
            </>
          )}
          <p className="mt-3 text-[11px] text-neutral-500">
            Kaynak:{' '}
            {tender.sources.map((s, i) => (
              <React.Fragment key={s.url}>
                {i > 0 && '; '}
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-sky-300 hover:underline">{s.label}</a>
              </React.Fragment>
            ))}
          </p>
        </div>
      </div>
    </div>
  );
};
