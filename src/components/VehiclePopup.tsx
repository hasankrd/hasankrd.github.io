import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { VehicleCard } from './VehicleCard';

/** Araç modeli penceresi; içeriği katalog kartıdır */
export const VehiclePopup: React.FC<{ model: string; onClose: () => void }> = ({ model, onClose }) => {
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
        <div className="min-h-0 overflow-y-auto p-4">
          <VehicleCard vehicle={model} />
        </div>
      </div>
    </div>
  );
};
