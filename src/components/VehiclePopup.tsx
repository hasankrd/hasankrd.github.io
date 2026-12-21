import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { VEHICLE_SPECS } from '../data/vehicleSpecs';

/** Araç modeli penceresi; bilgisi henüz girilmemiş araçlarda içi boş kalır */
export const VehiclePopup: React.FC<{ model: string; onClose: () => void }> = ({ model, onClose }) => {
  const spec = VEHICLE_SPECS[model];
  useEffect(() => {
    // Esc yalnız pencereyi kapatır, altındaki sayfayı değil
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      onClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[2100] flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={model} onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md max-h-full flex flex-col rounded-2xl bg-neutral-900 border border-neutral-700 shadow-2xl text-neutral-200 select-text">
        <div className="flex items-start justify-between gap-3 p-4 border-b border-neutral-800">
          <h2 className="text-sm font-bold text-white">{model}</h2>
          <button type="button" autoFocus onClick={onClose} aria-label="Kapat"
            className="p-1 rounded-md text-neutral-400 hover:text-white hover:bg-neutral-800 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
        {!spec ? (
          <div className="h-48" />
        ) : (
          <div className="min-h-0 overflow-y-auto p-4 text-[12.5px]">
            <div className="h-44 flex items-center justify-center rounded-xl border border-dashed border-neutral-600 text-neutral-500">
              Fotoğraf alanı
            </div>
            <p className="mt-3 text-neutral-400">{spec.summary}</p>
            {spec.sections.map((sec) => (
              <section key={sec.title}>
                <h3 className="mt-4 mb-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300">{sec.title}</h3>
                <dl>
                  {sec.rows.map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-3 py-1.5 border-b border-neutral-800">
                      <dt className="text-neutral-400">{k}</dt>
                      <dd className="text-right text-neutral-50">{v}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
            <p className="mt-3 text-[11px] text-neutral-500">
              Kaynak:{' '}
              <a href={spec.source.url} target="_blank" rel="noopener noreferrer" className="text-sky-300 hover:underline">
                {spec.source.label}
              </a>
              . Donanım siparişe göre değişebilir.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
