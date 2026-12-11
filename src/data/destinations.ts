export type DestinationCity = "Makkah" | "Madinah" | "Jeddah";
export type DestinationCategory =
  | "Ibadah Utama"
  | "Ziarah Bersejarah"
  | "Kuliner & Halal"
  | "Belanja & Oleh-oleh"
  | "Kesehatan & Layanan";

export interface DestinationItem {
  id: string;
  name: string;
  arabicName: string;
  city: DestinationCity;
  category: DestinationCategory;
  distanceLabel: string;
  bestTime: string;
  description: string;
  tips: string[];
  lat: number;
  lng: number;
  highlight?: string;
}

export const DESTINATIONS: DestinationItem[] = [
  {
    id: "masjidil-haram",
    name: "Masjidil Haram & Ka'bah",
    arabicName: "المسجد الحرام",
    city: "Makkah",
    category: "Ibadah Utama",
    distanceLabel: "Pusat Kota Makkah (0 km)",
    bestTime: "02:30–04:30 (Tahajud) & 08:30–10:30 (Dhuha)",
    highlight: "Pahala sholat 100.000 kali lipat",
    description:
      "Masjid paling suci di dunia tempat Ka'bah, Hajar Aswad, Maqam Ibrahim, Hijr Ismail, sumur Zamzam, dan bukit Shafa–Marwah berada.",
    tips: [
      "Catat dan foto nomor pintu masuk sebelum melangkah ke dalam area Mataf.",
      "Gunakan Lantai 1 atau Lantai 2 jika Mataf penuh atau bersama jamaah lansia/kursi roda.",
      "Bawa kantong sandal sendiri agar tidak bingung mencari sandal saat keluar pintu berbeda.",
    ],
    lat: 21.4225,
    lng: 39.8262,
  },
  {
    id: "jabal-nur",
    name: "Jabal Nur & Gua Hira",
    arabicName: "جبل النور وغار حراء",
    city: "Makkah",
    category: "Ziarah Bersejarah",
    distanceLabel: "± 5,5 km dari Masjidil Haram",
    bestTime: "Ba'da Subuh (05:30–07:30) sebelum terik",
    highlight: "Tempat turunnya wahyu pertama (QS. Al-Alaq 1–5)",
    description:
      "Bukit bersejarah tempat Rasulullah ﷺ menerima wahyu pertama. Kini tersedia Distrik Budaya Hira (Hira Cultural District) yang nyaman dikunjungi di kaki bukit.",
    tips: [
      "Untuk lansia, cukup mengunjungi Hira Cultural District & Museum Wahyu di kaki bukit tanpa perlu mendaki puncak.",
      "Jika mendaki ke Gua Hira, pakai sepatu olahraga, bawa air minum, dan hindari siang hari.",
    ],
    lat: 21.4575,
    lng: 39.8594,
  },
  {
    id: "jabal-rahmah",
    name: "Jabal Rahmah & Padang Arafah",
    arabicName: "جبل الرحمة وعرفات",
    city: "Makkah",
    category: "Ziarah Bersejarah",
    distanceLabel: "± 20 km dari Masjidil Haram",
    bestTime: "Pagi hari (07:00–09:30)",
    highlight: "Lokasi puncak Wukuf Haji & Khutbah Wada'",
    description:
      "Bukit batu di Padang Arafah tempat pertemuan Nabi Adam AS dan Siti Hawa serta lokasi Rasulullah ﷺ menyampaikan Khutbah Wada'.",
    tips: [
      "Waspadai terik matahari langsung; gunakan payung, kacamata hitam, dan semprotan air wajah.",
      "Hindari mencoret tugu Jabal Rahmah karena tidak ada tuntunan syariat.",
    ],
    lat: 21.3549,
    lng: 39.9841,
  },
  {
    id: "masjid-tanim",
    name: "Masjid Aisyah (Miqat Tan'im)",
    arabicName: "مسجد السيدة عائشة بالتنعيم",
    city: "Makkah",
    category: "Ibadah Utama",
    distanceLabel: "± 7,5 km dari Masjidil Haram",
    bestTime: "Kapan saja (24 jam)",
    highlight: "Miqat terdekat bagi jamaah di Makkah untuk Umroh sunnah",
    description:
      "Masjid yang menjadi batas Tanah Halal terdekat dari Masjidil Haram untuk mengambil miqat ihram bagi jamaah yang sudah berada di Makkah.",
    tips: [
      "Pastikan mandi sunnah & memakai kain ihram dari hotel agar lebih praktis saat tiba di masjid.",
      "Tersedia banyak taksi resmi di pelataran untuk kembali langsung ke Masjidil Haram.",
    ],
    lat: 21.4694,
    lng: 39.8005,
  },
  {
    id: "abraj-al-bait-food",
    name: "Food Court Abraj Al Bait & Al Baik Makkah",
    arabicName: "أبراج البيت - ساحة الطعام",
    city: "Makkah",
    category: "Kuliner & Halal",
    distanceLabel: "± 150 m depan Pintu King Abdul Aziz",
    bestTime: "Di luar jam persis setelah sholat (14:00 atau 16:30)",
    highlight: "Dekat Masjidil Haram, ada masakan Indonesia & Al Baik",
    description:
      "Pusat kuliner ber-AC di podium Menara Zamzam (Lantai P2–P4) dengan pilihan Al Baik, nasi mandi, restoran Indonesia/Melayu, dan kafe.",
    tips: [
      "Antrean Al Baik paling padat tepat setelah Dzuhur dan Isya; datanglah 30–60 menit sebelumnya.",
      "Simpan struk antrean dan sepakati titik duduk bersama keluarga.",
    ],
    lat: 21.4188,
    lng: 39.8257,
  },
  {
    id: "pasar-kakiyah",
    name: "Pasar Grosir Al-Kakiyah (Kurma & Oleh-oleh)",
    arabicName: "سوق الكعكية",
    city: "Makkah",
    category: "Belanja & Oleh-oleh",
    distanceLabel: "± 6 km selatan Masjidil Haram",
    bestTime: "Pagi (08:30–11:00) atau sore (16:30–20:00)",
    highlight: "Harga grosir lebih hemat untuk kurma, sajadah & abaya",
    description:
      "Pasar favorit jamaah Indonesia untuk membeli kurma Ajwa/Sukkari, kacang Arab, cokelat, sajadah, dan gamis dengan harga grosir yang bisa ditawar.",
    tips: [
      "Siapkan uang tunai Riyal (SAR) pecahan kecil untuk tawar-menawar.",
      "Cicipi kurma sebelum membeli dan pastikan kemasan rapi untuk bagasi pesawat.",
    ],
    lat: 21.3774,
    lng: 39.8117,
  },
  {
    id: "rs-ajyad",
    name: "Ajyad Emergency Hospital (RS Darurat Haram)",
    arabicName: "مستشفى أجياد للطوارئ",
    city: "Makkah",
    category: "Kesehatan & Layanan",
    distanceLabel: "± 250 m selatan Masjidil Haram",
    bestTime: "Buka 24 Jam (IGD)",
    highlight: "Rumah sakit darurat terdekat dari Masjidil Haram",
    description:
      "Rumah sakit gawat darurat khusus menangani jamaah di sekitar Masjidil Haram dengan layanan cepat untuk kelelahan, dehidrasi, atau sesak napas.",
    tips: [
      "Selalu bawa Kartu ID Jamaah (bisa tunjukkan Kartu Digital di Manasik Kit) & paspor/gelang identitas.",
      "Hubungi 997 untuk ambulans atau 911 untuk layanan darurat terpadu Makkah.",
    ],
    lat: 21.4193,
    lng: 39.8279,
  },
  {
    id: "masjid-nabawi",
    name: "Masjid Nabawi & Raudhah",
    arabicName: "المسجد النبوي والروضة الشريفة",
    city: "Madinah",
    category: "Ibadah Utama",
    distanceLabel: "Pusat Kota Madinah (0 km)",
    bestTime: "Subuh & malam hari; Raudhah sesuai jadwal Tasreh/Nusuk",
    highlight: "Pahala sholat 1.000 kali lipat & Taman Surga (Raudhah)",
    description:
      "Masjid yang dibangun langsung oleh Rasulullah ﷺ, tempat makam beliau serta dua sahabat mulia Abu Bakar Ash-Shiddiq & Umar bin Khattab RA.",
    tips: [
      "Wajib memiliki izin masuk Raudhah (Tasreh) melalui aplikasi Nusuk atau jadwal rombongan.",
      "Perhatikan nomor pintu (Gate 1–41) dan area sholat wanita/pria agar mudah bertemu kembali.",
    ],
    lat: 24.4672,
    lng: 39.6112,
  },
  {
    id: "masjid-quba",
    name: "Masjid Quba",
    arabicName: "مسجد قباء",
    city: "Madinah",
    category: "Ibadah Utama",
    distanceLabel: "± 3,5 km selatan Masjid Nabawi",
    bestTime: "Sabtu pagi atau Dhuha (07:00–09:30)",
    highlight: "Berwudhu dari hotel lalu sholat 2 rakaat = pahala 1 Umroh",
    description:
      "Masjid pertama yang dibangun dalam sejarah Islam. Terhubung dengan jalur pejalan kaki Quba Walkway yang teduh dari Masjid Nabawi.",
    tips: [
      "Berwudhulah dari hotel sebelum berangkat untuk meraih keutamaan hadits shahih.",
      "Tersedia mobil golf (buggy car) berbayar ringan di sepanjang Quba Walkway untuk lansia.",
    ],
    lat: 24.4393,
    lng: 39.6173,
  },
  {
    id: "jabal-uhud",
    name: "Jabal Uhud & Makam Syuhada Uhud",
    arabicName: "جبل أحد ومقبرة شهداء أحد",
    city: "Madinah",
    category: "Ziarah Bersejarah",
    distanceLabel: "± 5 km utara Masjid Nabawi",
    bestTime: "Pagi hari (06:30–09:00)",
    highlight: "Bukit yang mencintai kita dan kita mencintainya",
    description:
      "Lokasi Perang Uhud, Bukit Pemanah (Jabal Rumat), dan makam 70 syuhada termasuk Sayyidina Hamzah bin Abdul Muthalib RA.",
    tips: [
      "Ucapkan salam ziarah kubur yang sesuai sunnah dan jaga ketertiban.",
      "Banyak pedagang kurma dan oleh-oleh di pelataran parkir, pastikan tetap bersama rombongan.",
    ],
    lat: 24.5015,
    lng: 39.6117,
  },
  {
    id: "masjid-qiblatain",
    name: "Masjid Qiblatain (Dua Kiblat)",
    arabicName: "مسجد القبلتين",
    city: "Madinah",
    category: "Ziarah Bersejarah",
    distanceLabel: "± 4,5 km barat laut Masjid Nabawi",
    bestTime: "Pagi / Dhuha (08:00–11:00)",
    highlight: "Saksi sejarah perpindahan arah kiblat ke Ka'bah",
    description:
      "Masjid bersejarah tempat turunnya perintah Allah SWT memindahkan arah kiblat dari Masjidil Aqsha ke Masjidil Haram saat sholat berlangsung.",
    tips: [
      "Lakukan sholat sunnah Tahiyatul Masjid dan perhatikan penanda arah kiblat lama di dalam masjid.",
    ],
    lat: 24.4841,
    lng: 39.5786,
  },
  {
    id: "pasar-kurma-madinah",
    name: "Pasar Kurma Pusat Madinah (Souq Al-Tamr)",
    arabicName: "سوق التمور المركزي بالمدينة",
    city: "Madinah",
    category: "Belanja & Oleh-oleh",
    distanceLabel: "± 1,5 km selatan Masjid Nabawi",
    bestTime: "Pagi (08:00–11:30) atau sore (16:00–20:00)",
    highlight: "Pusat Kurma Ajwa Aliyah asli Madinah",
    description:
      "Sentra penjualan berbagai jenis kurma segar khas Madinah seperti Ajwa, Safawi, Mabroom, Sukkari, dan Ruthob langsung dari petani/agen.",
    tips: [
      "Tanyakan jenis 'Ajwa Aliyah' untuk kualitas terbaik dari perkebunan sekitar Quba/Awali.",
      "Minta penjual mengemas dalam kardus rapi agar aman masuk bagasi pesawat.",
    ],
    lat: 24.4557,
    lng: 39.6164,
  },
  {
    id: "al-baik-madinah",
    name: "Al Baik & Sentra Kuliner Taiba Center",
    arabicName: "البيك - مركز طيبة التجاري",
    city: "Madinah",
    category: "Kuliner & Halal",
    distanceLabel: "± 200 m utara Masjid Nabawi (Gate 21/25)",
    bestTime: "10:30–11:30 atau 16:00–17:30",
    highlight: "Sangat dekat pelataran utara Masjid Nabawi",
    description:
      "Area kuliner dan belanja favorit jamaah Indonesia tepat di utara Masjid Nabawi, lengkap dengan Al Baik, nasi bukhari, teh adani, dan toko oleh-oleh.",
    tips: [
      "Sangat strategis sebagai patokan bertemu keluarga setelah sholat di area utara.",
    ],
    lat: 24.4712,
    lng: 39.6105,
  },
  {
    id: "al-balad-jeddah",
    name: "Corniche / Al-Balad Jeddah (Souq Al-Alawi)",
    arabicName: "البلد - سوق العلوي بجدة",
    city: "Jeddah",
    category: "Belanja & Oleh-oleh",
    distanceLabel: "Pusat Kota Tua Jeddah (± 25 km dari Bandara KAIA)",
    bestTime: "Sore menjelang malam (16:30–21:30)",
    highlight: "Destinasi wajib city tour Jeddah sebelum kepulangan",
    description:
      "Kawasan kota tua bersejarah (UNESCO) sekaligus pusat perbelanjaan parfum oud, bakso Indonesia (Mang Oedin), abaya, dan oleh-oleh khas Saudi.",
    tips: [
      "Cocok dikunjungi pada hari kepulangan sebelum menuju Bandara King Abdulaziz.",
      "Jangan lupa mencicipi kuliner Nusantara yang banyak tersedia di sekitar Corniche.",
    ],
    lat: 21.4858,
    lng: 39.1862,
  },
  {
    id: "kjri-jeddah",
    name: "KJRI Jeddah (Konsulat Jenderal RI)",
    arabicName: "القنصلية العامة لجمهورية إندونيسيا بجدة",
    city: "Jeddah",
    category: "Kesehatan & Layanan",
    distanceLabel: "Distrik Al-Rehab / Al-Mualifin, Jeddah",
    bestTime: "Layanan darurat WNI/Jamaah 24 Jam via Hotline",
    highlight: "Perlindungan WNI, paspor hilang & bantuan darurat",
    description:
      "Perwakilan resmi Pemerintah Republik Indonesia di Arab Saudi wilayah barat (Makkah, Madinah, Jeddah) untuk bantuan dokumen paspor hilang dan perlindungan jamaah.",
    tips: [
      "Simpan foto paspor, visa, dan nomor hotline KJRI di fitur Kartu ID Digital Manasik Kit.",
    ],
    lat: 21.5529,
    lng: 39.2189,
  },
];
