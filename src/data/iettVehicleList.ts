import type { HistoricVehicle } from './iettFleetData';

// Kaynak: Hasan'ın kapı numarasına göre araç listesi (iett-no.xlsx). Giriş ve çıkış yılı belli kayıtlar.
// Yıl dışında bilgi olmadığından giriş yılının Ocak ayından çıkış yılının Aralık ayına kadar gösterilir.
const LISTE = { label: 'Kapı numarasına göre araç listesi (iett-no.xlsx)' };

// Listede çıkış yılı boş olan MAN ve Ikarus’lar: 2013 Faaliyet Raporu’na göre tümü hizmetten çıkarıldı.
const LISTE_2013 = { label: 'iett-no.xlsx; çıkış yılı: 2013 Faaliyet Raporu' };

export const LIST_VEHICLES: HistoricVehicle[] = [
  { brand: "Gasoille White", model: "", fuel: '', cls: 'Solo', count: 9, from: { year: 1943, month: 1 }, to: { year: 1951, month: 12 }, note: "Kapı no 6–22 (çift). 1943–1951.", source: LISTE },
  { brand: "Twin-Coach", model: "Fageol", fuel: '', cls: 'Solo', count: 8, from: { year: 1947, month: 1 }, to: { year: 1955, month: 12 }, note: "Kapı no 2–16 (çift). 1947–1955.", source: LISTE },
  { brand: "Scania Vabis", model: "B-41", fuel: '', cls: 'Solo', count: 8, from: { year: 1947, month: 1 }, to: { year: 1956, month: 12 }, note: "Kapı no 35–49 (tek). 1947–1956.", source: LISTE },
  { brand: "Büssing", model: "5500 TU.10", fuel: '', cls: 'Solo', count: 100, from: { year: 1951, month: 1 }, to: { year: 1980, month: 12 }, note: "Kapı no 51–249 (tek). 1951–1980.", source: LISTE },
  { brand: "Büssing", model: "6000 TU.10", fuel: '', cls: 'Solo', count: 50, from: { year: 1952, month: 1 }, to: { year: 1980, month: 12 }, note: "Kapı no 151–249 (tek). 1952–1980.", source: LISTE },
  { brand: "Büssing", model: "4500 TU.5", fuel: '', cls: 'Solo', count: 50, from: { year: 1954, month: 1 }, to: { year: 1964, month: 12 }, note: "Kapı no 152–250 (çift). 1954–1964.", source: LISTE },
  { brand: "Latille Floirat", model: "", fuel: '', cls: 'Solo', count: 4, from: { year: 1955, month: 1 }, to: { year: 1962, month: 12 }, note: "Kapı no 1–4. 1955–1962.", source: LISTE },
  { brand: "Mercedes", model: "O321-H", fuel: '', cls: 'Solo', count: 11, from: { year: 1955, month: 1 }, to: { year: 1980, month: 12 }, note: "Kapı no 6–16. 1955–1980.", source: LISTE },
  { brand: "Chausson", model: "D.615-H", fuel: '', cls: 'Solo', count: 1, from: { year: 1955, month: 1 }, to: { year: 1964, month: 12 }, note: "Kapı no 32. 1955–1964.", source: LISTE },
  { brand: "Skoda", model: "RO-706.II", fuel: '', cls: 'Solo', count: 300, from: { year: 1956, month: 1 }, to: { year: 1977, month: 12 }, note: "Kapı no 251–550. 1956–1977.", source: LISTE },
  { brand: "Mercedes-Benz", model: "O321 HL", fuel: '', cls: 'Solo', count: 75, from: { year: 1958, month: 1 }, to: { year: 1980, month: 12 }, note: "Kapı no 551–805 (aralıklı). 1958–1980. Dosyadaki nota göre adet 75 mi 25 mi tartışmalı; 75 alındı.", source: LISTE },
  { brand: "Büssing", model: "6500-TU.10", fuel: '', cls: 'Solo', count: 30, from: { year: 1958, month: 1 }, to: { year: 1980, month: 12 }, note: "Kapı no 601–630. 1958–1980.", source: LISTE },
  { brand: "Mercedes-Benz", model: "O317", fuel: '', cls: 'Solo', count: 2, from: { year: 1959, month: 1 }, to: { year: 1980, month: 12 }, note: "Kapı no 4–5. 1959–1980.", source: LISTE },
  { brand: "Magirus Deutz", model: "Saturn-II", fuel: '', cls: 'Solo', count: 30, from: { year: 1959, month: 1 }, to: { year: 1980, month: 12 }, note: "Kapı no 18–47. 1959–1980.", source: LISTE },
  { brand: "Mercedes-Benz", model: "O319-D", fuel: '', cls: 'Solo', count: 2, from: { year: 1959, month: 1 }, to: { year: 1970, month: 12 }, note: "Kapı no 731–732. 1959–1970.", source: LISTE },
  { brand: "Ansaldo San Giorgio", model: "911-AF (troleybüs)", fuel: '', cls: 'Solo', count: 100, from: { year: 1961, month: 1 }, to: { year: 1984, month: 12 }, note: "Kapı no 1–100. 1961–1984.", source: LISTE },
  { brand: "Skoda", model: "RTO-Max", fuel: '', cls: 'Solo', count: 21, from: { year: 1961, month: 1 }, to: { year: 1980, month: 12 }, note: "Kapı numaraları muhtelif. 1961–1980.", source: LISTE },
  { brand: "Tosun (Latille Floirat)", model: "(troleybüs)", fuel: '', cls: 'Solo', count: 1, from: { year: 1968, month: 1 }, to: { year: 1981, month: 12 }, note: "Kapı no 101. 1968–1981.", source: LISTE },
  { brand: "Leyland", model: "MCW Levend", fuel: '', cls: 'Solo', count: 300, from: { year: 1968, month: 1 }, to: { year: 1993, month: 12 }, note: "Kapı no 810–1109. 1968–1993.", source: LISTE },
  { brand: "Büssing", model: "U.47-D Consul", fuel: '', cls: 'Solo', count: 178, from: { year: 1970, month: 1 }, to: { year: 1992, month: 12 }, note: "Kapı no 1110–1287. 1970–1992.", source: LISTE },
  { brand: "Magirus Deutz", model: "", fuel: '', cls: 'Solo', count: 5, from: { year: 1974, month: 1 }, to: { year: 1980, month: 12 }, note: "Kapı no 48–54 (aralıklı). 1974–1980.", source: LISTE },
  { brand: "Mercedes-Benz", model: "O302", fuel: '', cls: 'Solo', count: 128, from: { year: 1979, month: 1 }, to: { year: 1993, month: 12 }, note: "Kapı no 1288–1415. 1979–1993.", source: LISTE },
  { brand: "Ikarus", model: "280.25 (Körüklü, 3 Kapılı)", fuel: '', cls: 'Körüklü', count: 110, from: { year: 1979, month: 1 }, to: { year: 1992, month: 12 }, note: "Kapı no 1600–1709. 1979–1992.", source: LISTE },
  { brand: "Ikarus", model: "260.25", fuel: '', cls: 'Solo', count: 305, from: { year: 1979, month: 1 }, to: { year: 1993, month: 12 }, note: "Kapı no 1901–2205. 1979–1993.", source: LISTE },
  { brand: "Magirus Deutz", model: "E-113", fuel: '', cls: 'Solo', count: 34, from: { year: 1979, month: 1 }, to: { year: 1991, month: 12 }, note: "Kapı no 2400–2433. 1979–1991.", source: LISTE },
  { brand: "Ikarus", model: "280.25 (Körüklü, 4 Kapılı)", fuel: '', cls: 'Körüklü', count: 80, from: { year: 1980, month: 1 }, to: { year: 1992, month: 12 }, note: "Kapı no 1710–1789. 1980–1992.", source: LISTE },
  { brand: "Ikarbus", model: "IK.161 (Körüklü)", fuel: '', cls: 'Körüklü', count: 25, from: { year: 1992, month: 1 }, to: { year: 2009, month: 12 }, note: "Kapı no 92/801–92/825. 1992–2009.", source: LISTE },
  { brand: "Otoyol", model: "Iveco M.24", fuel: '', cls: 'Solo', count: 25, from: { year: 1993, month: 1 }, to: { year: 2003, month: 12 }, note: "Kapı no 93/011–93/035. 1993–2003.", source: LISTE },
  { brand: "DAF", model: "Optare SB-250 (Çift Katlı)", fuel: '', cls: 'Solo', count: 14, from: { year: 1993, month: 1 }, to: { year: 2011, month: 12 }, note: "Kapı no 93/051–93/064. 1993–2011.", source: LISTE },
  { brand: "DAF", model: "Optare SB-250 (Çift Katlı)", fuel: '', cls: 'Solo', count: 12, from: { year: 1994, month: 1 }, to: { year: 2011, month: 12 }, note: "Kapı no 94/051–94/062. 1994–2011.", source: LISTE },
  { brand: "Berkhof", model: "Premier", fuel: '', cls: 'Solo', count: 1, from: { year: 1995, month: 1 }, to: { year: 2009, month: 12 }, note: "Kapı no 95/101. 1995–2009.", source: LISTE },
  { brand: "Berkhof", model: "Premier", fuel: '', cls: 'Solo', count: 6, from: { year: 1996, month: 1 }, to: { year: 2009, month: 12 }, note: "Kapı no 96/101–96/106. 1996–2009.", source: LISTE },
  { brand: "MAN", model: "SL-232", fuel: '', cls: 'Solo', count: 4, from: { year: 1997, month: 1 }, to: { year: 2006, month: 12 }, note: "Kapı no 97/237–97/240. 1997–2006.", source: LISTE },
  { brand: "MAN", model: "SG-272(Körüklü)", fuel: '', cls: 'Körüklü', count: 1, from: { year: 2006, month: 1 }, to: { year: 2010, month: 12 }, note: "Kapı no 2000/828. 2006–2010.", source: LISTE },
  { brand: "MAN", model: "SL-200", fuel: '', cls: 'Solo', count: 650, from: { year: 1983, month: 1 }, to: { year: 2013, month: 12 }, note: "Kapı no 2501–3150. 1983–2013. Adet alım adedidir.", source: LISTE_2013 },
  { brand: "MAN", model: "SG-220", fuel: '', cls: 'Solo', count: 184, from: { year: 1986, month: 1 }, to: { year: 2013, month: 12 }, note: "Kapı no 3151–3334. 1986–2013. Adet alım adedidir.", source: LISTE_2013 },
  { brand: "Ikarus", model: "260.25", fuel: '', cls: 'Solo', count: 1149, from: { year: 1990, month: 1 }, to: { year: 2013, month: 12 }, note: "Kapı no 90/101–94/148 (aralıklı). 1990–2013. Adet alım adedidir.", source: LISTE_2013 },
  { brand: "Ikarus", model: "280.67 (Körüklü, 4 Kapılı)", fuel: '', cls: 'Körüklü', count: 130, from: { year: 1991, month: 1 }, to: { year: 2013, month: 12 }, note: "Kapı no 91/801–91/930. 1991–2013. Adet alım adedidir.", source: LISTE_2013 },
  { brand: "Ikarus", model: "260.25", fuel: '', cls: 'Solo', count: 100, from: { year: 1993, month: 1 }, to: { year: 2013, month: 12 }, note: "Kapı no 93/501–93/600. 1993–2013. Adet alım adedidir.", source: LISTE_2013 },
];
