// Yıl dosyasında yazan araç adını katalogdaki anahtara çevirir
import { usedVehicles } from './vehicleCatalog';

const norm = (s: string) =>
  s.toLocaleLowerCase('tr-TR').replace(/ı/g, 'i').replace(/é/g, 'e').replace(/[^a-z0-9çğöşü]/g, '')
    .replace('mercedesbenz', 'mercedes').replace('phielas', 'phileas')
    .replace(/^akialf25/, 'akiaultralf25').replace(/^renaultscemia(tn06)?$/, 'renaultscemiatn06')
    .replace(/^scaniavabismodifiye$/, 'scaniavabismodifiyekamyonşasisi')
    .replace(/^mercedeso345$/, 'mercedeso345solo');

const KEYS = usedVehicles().map(({ key }) => {
  const [name, fuel = ''] = key.split(' · ');
  return { key, name: norm(name), fuel: norm(fuel) };
});

/** Katalogda karşılığı yoksa null. Emisyon biliniyorsa yalnız aynı emisyonlu kayıt seçilir */
export const findVehicle = (name: string, emission = ''): string | null => {
  const suffix = /\s+(Euro (?:VI|V|IV|III|II)|EEV|Elektrikli)$/i.exec(name)?.[1] ?? '';
  for (const [n, e] of [[name, emission], [name.slice(0, name.length - suffix.length).trim(), suffix || emission]]) {
    const same = KEYS.filter((k) => k.name === norm(n));
    const fuel = norm(e).replace(/^elektrik$/, 'elektrikli');
    const hit = fuel ? same.find((k) => !k.fuel || k.fuel === fuel || (fuel === 'cng' && k.fuel.startsWith('cng'))) : same[0];
    if (hit) return hit.key;
    // Aynı modelin elektrikliye çevrilmiş hali ayrı satırdır
    const electric = fuel === 'elektrikli' && KEYS.find((k) => k.name === norm(`${n} elektrikli`));
    if (electric) return electric.key;
  }
  return null;
};

/** Marka–model hücrelerinden anahtar. Katalogda yoksa boş kartı açılır; “Solo”, “Körüklü” gibi toplu satırlar açılmaz */
export const rowVehicle = (brand: string, model: string, emission = ''): string | null => {
  const name = `${brand} ${model === '--' ? '' : model}`.trim();
  const found = findVehicle(name, emission);
  if (found) return found;
  if (!model || /^(--|Solo|Körüklü|Otobüsleri)$/.test(model)) return null;
  return emission && emission !== '--' ? `${name} · ${emission}` : name;
};
