/**
 * Arama için metni normalize eder: büyük/küçük harf farkını kaldırır.
 *
 * Türkçe'ye özgü sorun: JavaScript'in toLowerCase() fonksiyonu "İ" harfini
 * "i̇" (i + birleşik nokta) yapar, "I" harfini de "ı" yerine "i" yapar.
 * Bu yüzden "KİRAZLI" ile "Kirazlı" eşleşmez. Burada i/ı/İ/I harflerinin
 * hepsi aynı kabul edilir; böylece "kirazli", "KIRAZLI", "Kirazlı" aynı
 * sonucu verir.
 */
export const normalizeForSearch = (text: string | null | undefined): string =>
  (text ?? '')
    .toLocaleLowerCase('tr-TR')
    .normalize('NFD')
    .replace(/̇/g, '') // "İ" küçültülünce kalan birleşik noktayı sil
    .normalize('NFC')
    .replace(/ı/g, 'i')
    .trim();

/** `text` içinde `query` geçiyor mu? (büyük/küçük harf duyarsız) */
export const matchesSearch = (text: string | null | undefined, query: string): boolean =>
  normalizeForSearch(text).includes(normalizeForSearch(query));
