import React from 'react';
import { FieldValue, VEHICLE_CATALOG, VEHICLE_TEMPLATE, fleetRecords } from '../data/vehicleCatalog';

const Src: React.FC<{ source: { label: string; url?: string } }> = ({ source }) =>
  source.url
    ? <a href={source.url} target="_blank" rel="noopener noreferrer" className="text-sky-300 hover:underline">{source.label}</a>
    : <>{source.label}</>;

/** Bir aracın şablona göre kartı; sitenin her yerinde kullanılabilir */
export const VehicleCard: React.FC<{ vehicle: string }> = ({ vehicle }) => {
  const entry = VEHICLE_CATALOG[vehicle];
  const records = fleetRecords(vehicle);
  const recordSources = [...new Map(records.map((r) => [r.source.label, r.source])).values()];
  const row = (label: string, value?: FieldValue) => {
    const [text, n] = Array.isArray(value) ? value : [value, 0];
    return (
      <div key={label} className="flex justify-between gap-3 py-1.5 border-b border-neutral-800">
        <dt className="text-neutral-400">{label}</dt>
        <dd className={`text-right ${text ? 'text-neutral-50' : 'text-neutral-600'}`}>
          {text ?? '—'}
          {text && <sup className="ml-0.5 text-sky-300">{n + 1}</sup>}
        </dd>
      </div>
    );
  };
  const heading = 'mt-4 mb-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300';

  return (
    <div className="text-[12.5px]">
      {entry?.photo ? (
        <figure>
          <img src={entry.photo.url} alt={vehicle} className="w-full rounded-xl" />
          <figcaption className="mt-1 text-[10.5px] text-neutral-500">{entry.photo.credit}</figcaption>
        </figure>
      ) : (
        <div className="h-32 flex items-center justify-center rounded-xl border border-dashed border-neutral-600 text-neutral-500">
          Fotoğraf alanı
        </div>
      )}
      {entry?.summary && <p className="mt-3 text-neutral-400">{entry.summary}<sup className="ml-0.5 text-sky-300">1</sup></p>}
      {records.length > 0 && (
        <section>
          <h3 className={heading}>Filodaki kayıtlar</h3>
          <dl>
            {records.map((r, k) => (
              <div key={k} className="flex justify-between gap-3 py-1 border-b border-neutral-800">
                <dt className="text-neutral-400">{r.label}</dt>
                <dd className="text-neutral-50">{r.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-1 text-[10.5px] text-neutral-500">
            Kaynak: {recordSources.map((s, k) => <React.Fragment key={s.label}>{k > 0 && '; '}<Src source={s} /></React.Fragment>)}
          </p>
        </section>
      )}
      {VEHICLE_TEMPLATE.map((sec) => (
        <section key={sec.title}>
          <h3 className={heading}>{sec.title}</h3>
          <dl>{Object.entries(sec.fields).map(([k, label]) => row(label, entry?.fields[k as keyof typeof entry.fields]))}</dl>
        </section>
      ))}
      {entry && (
        <ol className="mt-3 space-y-0.5 text-[11px] text-neutral-500">
          {entry.sources.map((s, k) => <li key={s.label}>{k + 1}. <Src source={s} /></li>)}
        </ol>
      )}
    </div>
  );
};
