// Araç pop-up’ındaki teknik bilgiler. Anahtar, pop-up başlığıdır. Yalnız araca ait bilgi yazılır.
export interface VehicleSpec {
  summary: string;
  sections: { title: string; rows: [string, string][] }[];
  source: { label: string; url: string };
}

const KATALOG = {
  label: 'İETT sergi kataloğu (2012)',
  url: 'https://iett.istanbul/BBImages/Slider/Image/omnibusten-metrobuse---sergi-katalogu--2012.pdf',
};

export const VEHICLE_SPECS: Record<string, VehicleSpec> = {
  'Scania Vabis (modifiye kamyon şasisi)': {
    summary: 'Kamyon şasisinden otobüse dönüştürülmüş araç.',
    sections: [{ title: 'Genel', rows: [['Marka', 'Scania Vabis'], ['Model', 'Modifiye'], ['Menşei', 'İsveç']] }],
    source: KATALOG,
  },
  'Scania Vabis B-41': {
    summary: 'Burunsuz (motoru kabin içinde) otobüs.',
    sections: [{ title: 'Genel', rows: [['Marka', 'Scania Vabis'], ['Model', 'B-41'], ['Menşei', 'İsveç'], ['Direksiyon', 'Sağda']] }],
    source: KATALOG,
  },
  'Scania Vabis Bulldog-41': {
    summary: 'Burunsuz (motoru kabin içinde) otobüs.',
    sections: [{ title: 'Genel', rows: [['Marka', 'Scania Vabis'], ['Model', 'Bulldog-41'], ['Menşei', 'İsveç']] }],
    source: KATALOG,
  },
  'Scania Vabis B-42': {
    summary: 'B-41’e göre daha gelişmiş model.',
    sections: [{ title: 'Genel', rows: [['Marka', 'Scania Vabis'], ['Model', 'B-42'], ['Menşei', 'İsveç']] }],
    source: KATALOG,
  },
  'Renault-Scémia TN-06': {
    summary: 'Fransız yapımı şehir içi otobüsü.',
    sections: [
      {
        title: 'Genel',
        rows: [
          ['Marka', 'Renault-Scémia'],
          ['Model', 'TN-06'],
          ['Menşei', 'Fransa'],
          ['Yolcu kapasitesi', '28 kişi'],
        ],
      },
    ],
    source: {
      label: 'İETT sergi kataloğu (2012); kapasite: KargoHaber (2015)',
      url: 'https://www.kargohaber.com/nostaljik-otobusler-sefere-basladi-3020h.htm',
    },
  },
  'AKIA 12 m solo (kırmızı)': {
    summary: '2026’da filoya katılan kırmızı renkli solo şehir içi otobüsü.',
    sections: [
      {
        title: 'Genel',
        rows: [
          ['Marka', 'AKIA'],
          ['Uzunluk', '12 m'],
          ['Yolcu kapasitesi', '100 kişi'],
          ['Hizmete giriş', '21 Aralık 2026'],
        ],
      },
      {
        title: 'Güvenlik donanımı',
        rows: [
          ['Kamera', '360 derece'],
          ['Hız', 'Akıllı hız asistanı'],
          ['Görüş', 'Kör nokta algılama'],
          ['Sürücü', 'Yorgunluk ve dikkat uyarısı'],
        ],
      },
    ],
    source: {
      label: 'İBB TV, hizmete alım töreni (10:38 ve 20:23–20:46); marka bu kayıttan değil',
      url: 'https://www.youtube.com/watch?v=-u7yNXq0p8g&t=1223s',
    },
  },
  'AKIA 25 m çift körüklü metrobüs': {
    summary: 'Metrobüs hattı için 2026’da filoya katılan çift körüklü otobüs.',
    sections: [
      {
        title: 'Genel',
        rows: [
          ['Marka', 'AKIA'],
          ['Kullanım', 'Metrobüs'],
          ['Uzunluk', '25 m'],
          ['Yolcu kapasitesi', '280 kişi'],
        ],
      },
    ],
    source: {
      label: 'İBB TV, hizmete alım töreni (10:29 ve 20:15); marka bu kayıttan değil',
      url: 'https://www.youtube.com/watch?v=-u7yNXq0p8g&t=1215s',
    },
  },
  'Mercedes Conecto G · Euro V': {
    summary: 'Üç akslı, körüklü, alçak tabanlı şehir içi otobüsü.',
    sections: [
      {
        title: 'Boyutlar',
        rows: [
          ['Uzunluk', '17,94 m'],
          ['Genişlik', '2,55 m'],
          ['Yükseklik (klima dahil)', '3,08 m'],
          ['Dönüş çapı (dış)', '22,82 m'],
          ['Kapı genişliği', '1,25 m'],
          ['Taban yüksekliği (alçak taban)', '370 mm'],
        ],
      },
      {
        title: 'Yolcu kapasitesi (standart)',
        rows: [
          ['Oturan', '41 (seçeneğe göre en çok 51)'],
          ['Ayakta', '107'],
          ['Toplam', '148 + sürücü'],
        ],
      },
      {
        title: 'Motor ve aktarma',
        rows: [
          ['Motor', 'Mercedes-Benz OM 457 LA, dizel'],
          ['Hacim', '11.967 cm³'],
          ['Güç', '260 kW (354 HP)'],
          ['Tork', '1.600 Nm / 1.100 d/dk'],
          ['Şanzıman', 'ZF Ecomat, 6 ileri otomatik'],
          ['Emisyon', 'Euro V / EEV (SCR, BlueTec)'],
        ],
      },
      {
        title: 'Ağırlık ve depo',
        rows: [
          ['Boş ağırlık', '16.568 kg'],
          ['Azami ağırlık', '29.000 kg'],
          ['Yakıt deposu', '300 L'],
          ['AdBlue deposu', '46 L'],
        ],
      },
    ],
    source: {
      label: 'Mercedes-Benz, Conecto Euro V teknik verileri',
      url: 'https://www.mercedes-benz-bus.com/en_AM/models/conecto-5/facts/technical-data.html',
    },
  },
};
