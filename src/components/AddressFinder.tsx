import React, { useEffect, useRef, useState } from 'react';
import { HardHat, DraftingCompass, Loader2, LocateFixed, MapPin, Navigation, Search, Train, X } from 'lucide-react';
import { AddressResult, AddressSearch, LocationError, locateDevice, searchAddress } from '../utils/geocode';
import { NearbyLine, NearbyLines, formatDistance } from '../utils/nearbyLines';

export const ADDRESS_RADIUS_OPTIONS = [1, 2, 5];

interface AddressFinderProps {
  address: AddressResult | null;
  nearby: NearbyLines | null;
  radiusKm: number;
  hideLines?: boolean; // İETT modunda raylı hat listesi gösterilmez
  onChangeRadius: (km: number) => void;
  onSelectAddress: (address: AddressResult) => void;
  onRefocus: () => void;
  onSelectLine: (line: NearbyLine) => void;
  onClose: () => void;
}

const SECTIONS = [
  { key: 'operating', title: 'İşletmede', Icon: Train, color: 'text-emerald-300' },
  { key: 'construction', title: 'İnşa halinde', Icon: HardHat, color: 'text-amber-300' },
  { key: 'project', title: 'Proje aşamasında', Icon: DraftingCompass, color: 'text-indigo-300' },
] as const;

export const AddressFinder: React.FC<AddressFinderProps> = ({
  address,
  nearby,
  radiusKm,
  hideLines = false,
  onChangeRadius,
  onSelectAddress,
  onRefocus,
  onSelectLine,
  onClose,
}) => {
  const [text, setText] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'locating' | 'empty' | 'failed'>('idle');
  const [errorText, setErrorText] = useState('');
  const [results, setResults] = useState<AddressResult[]>([]);
  const [note, setNote] = useState<string | null>(null);
  const requestRef = useRef<AbortController | null>(null);
  useEffect(() => () => requestRef.current?.abort(), []);

  // Adres araması ile konum alma aynı akışı kullanır; yenisi başlayınca öncekinin sonucu yok sayılır
  const run = async (kind: 'loading' | 'locating', find: (signal: AbortSignal) => Promise<AddressSearch>) => {
    requestRef.current?.abort();
    const request = new AbortController();
    requestRef.current = request;
    setStatus(kind);
    setNote(null);
    setResults([]);
    try {
      const found = await find(request.signal);
      if (request.signal.aborted) return;
      setResults(found.results);
      setNote(found.note);
      setStatus(found.results.length > 0 ? 'idle' : 'empty');
      if (found.results.length > 0) onSelectAddress(found.results[0]);
    } catch (error) {
      if (request.signal.aborted) return;
      setErrorText(
        error instanceof LocationError ? error.message : 'Adres servisine ulaşılamadı. Biraz sonra yeniden deneyin.'
      );
      setStatus('failed');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim().length >= 3) run('loading', (signal) => searchAddress(text, signal));
  };
  const handleLocate = () => {
    setText('');
    run('locating', () => locateDevice());
  };

  const others = results.filter((r) => r.id !== address?.id);
  const showResults = address !== null && nearby !== null && status === 'idle';

  const renderLine = (line: NearbyLine, muted = false) => (
    <li key={line.key}>
      <button
        type="button"
        onClick={() => onSelectLine(line)}
        title={`${line.code} ${line.name}: hat detaylarını aç`}
        className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-left hover:bg-neutral-800 cursor-pointer ${muted ? 'opacity-70' : ''}`}
      >
        <span
          className="shrink-0 min-w-[34px] px-1.5 py-0.5 rounded-md text-[10px] font-extrabold text-white text-center"
          style={{ backgroundColor: line.color }}
        >
          {line.code}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[11.5px] font-semibold text-neutral-100">{line.name}</span>
          <span className="block truncate text-[10.5px] text-neutral-400">
            {line.station ? `${line.station} istasyonu` : 'Güzergâha uzaklık'}
          </span>
        </span>
        <span className="shrink-0 text-[11px] font-mono font-bold text-cyan-300">{formatDistance(line.distanceKm)}</span>
      </button>
    </li>
  );

  return (
    <section
      aria-label="Adrese yakın hatlar"
      data-address-panel
      className="absolute z-[420] left-2.5 right-2.5 top-12 max-h-[min(58%,340px)] sm:right-auto sm:left-4 sm:top-16 sm:w-[320px] sm:max-h-[calc(100%-5rem)] short:top-2 short:max-h-[calc(100%-1rem)] flex flex-col rounded-2xl bg-neutral-950/95 backdrop-blur-xl border border-violet-500/40 shadow-2xl pointer-events-auto select-text"
    >
      <div className="p-2.5 pb-2 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-bold text-white">
            <MapPin className="w-3.5 h-3.5 text-violet-300" />
            {hideLines ? 'Adres ara' : 'Adresime yakın hatlar'}
          </span>
          <button
            type="button"
            onClick={onClose}
            title="Kapat"
            aria-label="Adres panelini kapat"
            className="p-1 rounded-md text-neutral-400 hover:text-white hover:bg-neutral-800 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="mt-2 flex items-center gap-1.5">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            autoFocus={window.innerWidth >= 640} // telefonda klavye kendiliğinden açılmasın
            autoComplete="street-address"
            enterKeyHint="search"
            aria-label="Adres"
            placeholder="Örn. Moda Caddesi 50, Kadıköy"
            className="min-w-0 flex-1 rounded-lg bg-neutral-900 border border-neutral-700 px-2.5 py-1.5 text-base sm:text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-violet-400"
          />
          <button
            type="submit"
            disabled={status === 'loading' || text.trim().length < 3}
            className="shrink-0 flex items-center gap-1 px-2.5 py-2 sm:py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-xs font-bold text-white cursor-pointer disabled:cursor-default"
          >
            {status === 'loading' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
            Ara
          </button>
          {showResults && (
            <button
              type="button"
              onClick={handleLocate}
              title="Konumumu kullan"
              aria-label="Konumumu kullan"
              className="sm:hidden shrink-0 p-2 rounded-lg bg-neutral-900 border border-violet-500/40 text-violet-200 cursor-pointer"
            >
              <Navigation className="w-4 h-4" />
            </button>
          )}
        </form>
        <button
          type="button"
          onClick={handleLocate}
          disabled={status === 'locating'}
          title={hideLines ? 'Cihazınızın konumunu kullan' : 'Cihazınızın konumunu kullanarak yakındaki hatları göster'}
          className={`mt-1.5 w-full flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-violet-500/40 text-xs font-semibold text-violet-200 cursor-pointer disabled:cursor-default ${showResults ? 'max-sm:hidden' : ''}`}
        >
          {status === 'locating' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Navigation className="w-3.5 h-3.5" />}
          {status === 'locating' ? 'Konum alınıyor…' : 'Konumumu kullan'}
        </button>
      </div>

      <div className="min-h-0 overflow-y-auto px-2.5 pb-2.5">
        {status === 'empty' && (
          <p className="text-[11px] text-amber-300">
            Adres bulunamadı. Cadde veya sokak adını ilçeyle birlikte yazmayı deneyin.
          </p>
        )}
        {status === 'failed' && (
          <p className="text-[11px] text-amber-300">{errorText}</p>
        )}

        {showResults && (
          <>
            <button
              type="button"
              onClick={onRefocus}
              title="Haritada adrese dön"
              className="w-full flex items-start gap-2 px-2 py-1.5 rounded-lg bg-violet-500/15 border border-violet-500/40 text-left hover:bg-violet-500/25 cursor-pointer"
            >
              <LocateFixed className="w-3.5 h-3.5 mt-0.5 shrink-0 text-violet-300" />
              <span className="min-w-0">
                <span className="block text-[11.5px] font-semibold text-white">{address.label}</span>
                <span className="block text-[10.5px] text-neutral-400">{address.detail}</span>
              </span>
            </button>
            {note && address.id === results[0]?.id && <p className="mt-1 text-[10.5px] text-amber-300">{note}</p>}

            {others.length > 0 && (
              <details className="mt-1 text-[10.5px] text-neutral-300">
                <summary className="cursor-pointer text-violet-300">Diğer eşleşmeler ({others.length})</summary>
                <ul className="mt-1 space-y-0.5">
                  {others.map((r) => (
                    <li key={r.id}>
                      <button
                        type="button"
                        onClick={() => onSelectAddress(r)}
                        className="w-full px-2 py-1 rounded-md text-left hover:bg-neutral-800 cursor-pointer"
                      >
                        <span className="font-semibold text-neutral-100">{r.label}</span>
                        <span className="text-neutral-400"> {r.detail}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </details>
            )}

            <div className="mt-2 flex items-center gap-1 text-[10.5px] text-neutral-400">
              <span className="mr-1">Yakınlık:</span>
              {ADDRESS_RADIUS_OPTIONS.map((km) => (
                <button
                  key={km}
                  type="button"
                  onClick={() => onChangeRadius(km)}
                  aria-pressed={radiusKm === km}
                  className={`px-2 py-0.5 rounded-md border font-semibold cursor-pointer ${
                    radiusKm === km
                      ? 'bg-violet-600 border-violet-400 text-white'
                      : 'bg-neutral-900 border-neutral-700 text-neutral-300 hover:text-white'
                  }`}
                >
                  {km} km
                </button>
              ))}
            </div>

            {!hideLines && SECTIONS.map(({ key, title, Icon, color }) => {
              const inside = nearby[key].filter((l) => l.distanceKm <= radiusKm);
              const closest = nearby[key][0];
              return (
                <div key={key} className="mt-2" data-section={key}>
                  <h3 className={`flex items-center gap-1.5 text-[11px] font-bold ${color}`}>
                    <Icon className="w-3.5 h-3.5" />
                    {title}
                    <span className="text-neutral-500 font-semibold">({inside.length})</span>
                  </h3>
                  {inside.length > 0 ? (
                    <ul className="mt-0.5">{inside.map((l) => renderLine(l))}</ul>
                  ) : (
                    <>
                      <p className="mt-0.5 px-2 text-[10.5px] text-neutral-400">
                        {radiusKm} km içinde yok{closest ? '; en yakını:' : '.'}
                      </p>
                      {closest && <ul>{renderLine(closest, true)}</ul>}
                    </>
                  )}
                </div>
              );
            })}

            {!hideLines && nearby.projectsWithoutRoute.length > 0 && (
              <details className="mt-2 text-[10.5px] text-neutral-400">
                <summary className="cursor-pointer">
                  Güzergâhı bilinmeyen {nearby.projectsWithoutRoute.length} proje hattı listeye katılmadı
                </summary>
                <p className="mt-1 px-2">
                  {nearby.projectsWithoutRoute.map((l) => `${l.code} ${l.shortName}`).join(' · ')}
                </p>
              </details>
            )}
            {!hideLines && <p className="mt-2 text-[10px] text-neutral-500">Mesafeler kuş uçuşudur.</p>}
          </>
        )}

        <p className="mt-1 text-[10px] text-neutral-500">
          Yazdığınız adres aramak için OpenStreetMap'e gönderilir; cihaz konumunuz bu aramaya gönderilmez. Adres verisi:{' '}
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sky-300 hover:underline"
          >
            © OpenStreetMap katkıcıları
          </a>
        </p>
      </div>
    </section>
  );
};
