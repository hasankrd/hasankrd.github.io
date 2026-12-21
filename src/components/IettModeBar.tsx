import React from 'react';
import { TrainFront } from 'lucide-react';

/** İETT modunun alt paneli. Şimdilik yalnızca geri dönüş düğmesi var; içerik ileride eklenecek. */
export const IettModeBar: React.FC<{ onExit: () => void }> = ({ onExit }) => (
  <div className="relative w-full bg-neutral-900/98 backdrop-blur-xl border-t border-neutral-800 shadow-2xl px-2.5 sm:px-6 py-2 sm:py-3 z-40 select-none pb-[max(0.5rem,env(safe-area-inset-bottom,0px))]">
    <div className="max-w-7xl mx-auto flex items-stretch gap-3 min-h-[92px] short:min-h-0">
      <button
        type="button"
        onClick={onExit}
        title="Raylı sistemlere dön"
        className="flex w-[68px] shrink-0 flex-col items-center justify-center gap-1.5 px-1 py-2 rounded-xl text-[10.5px] font-semibold leading-tight text-center border transition-all active:scale-95 shadow-sm cursor-pointer bg-neutral-800/90 hover:bg-neutral-700 text-cyan-300 hover:text-cyan-200 border-cyan-500/30 hover:border-cyan-500/60"
      >
        <TrainFront className="w-5 h-5 shrink-0" />
        <span>Raylı Sisteme Dön</span>
      </button>
    </div>
  </div>
);
