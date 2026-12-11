export type DestinationCity =
  | "Makkah"
  | "Madinah"
  | "Jeddah"
  | "Thaif"
  | "Wali Songo"
  | "Umroh Plus";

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
  // ================= MAKKAH =================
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
      "Catat dan foto nomor pintu masuk di fitur 'Ingat Pintu' sebelum menuju Mataf.",
      "Gunakan Lantai 1 atau Lantai 2 jika Mataf padat atau bersama lansia/kursi roda.",
    ],
    lat: 21.4225,
    lng: 39.8262,
  },
  {
    id: "jabal-nur",
    name: "Jabal Nur, Gua Hira & Distrik Budaya Hira",
    arabicName: "جبل النور وغار حراء",
    city: "Makkah",
    category: "Ziarah Bersejarah",
    distanceLabel: "± 5,5 km dari Masjidil Haram",
    bestTime: "Ba'da Subuh (05:30–07:30) atau sore hari",
    highlight: "Tempat turunnya wahyu pertama (QS. Al-Alaq 1–5)",
    description:
      "Bukit bersejarah tempat Nabi ﷺ menerima wahyu pertama. Di kaki bukit kini ada Hira Cultural District & Museum Wahyu ber-AC yang ramah lansia.",
    tips: [
      "Untuk lansia, cukup mengunjungi Museum Wahyu di kaki bukit tanpa mendaki puncak.",
      "Jika mendaki ke Gua Hira, pakai sepatu olahraga dan bawa air minum.",
    ],
    lat: 21.4575,
    lng: 39.8594,
  },
  {
    id: "jabal-tsur",
    name: "Jabal Tsur & Gua Tsur",
    arabicName: "جبل ثور وغار ثور",
    city: "Makkah",
    category: "Ziarah Bersejarah",
    distanceLabel: "± 4 km selatan Masjidil Haram",
    bestTime: "Pagi hari (06:30–08:30)",
    highlight: "Tempat persembunyian Rasulullah ﷺ & Abu Bakar RA saat Hijrah",
    description:
      "Gunung batu terjal tempat Rasulullah ﷺ dan sahabat Abu Bakar Ash-Shiddiq RA berlindung 3 malam dari kejaran Quraisy saat hijrah ke Madinah.",
    tips: [
      "Biasanya rombongan ziarah berfoto & mendengarkan kisah hijrah dari pelataran bawah bukit.",
    ],
    lat: 21.3771,
    lng: 39.8498,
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
    id: "mina-jamarat",
    name: "Kawasan Mina & Jembatan Jamarat",
    arabicName: "منى وجسر الجمرات",
    city: "Makkah",
    category: "Ziarah Bersejarah",
    distanceLabel: "± 7 km timur Masjidil Haram",
    bestTime: "Pagi hari saat city tour Makkah",
    highlight: "Kota tenda putih terbesar di dunia & tempat Lempar Jumrah",
    description:
      "Lembah tempat mabit pada hari Tasyrik (11–13 Dzulhijjah) serta Jembatan Jamarat 5 lantai untuk melontar Jumrah Ula, Wustha, dan Aqabah.",
    tips: [
      "Saat ziarah di luar musim haji, rombongan biasa melintas melihat tenda putih dan Masjid Al-Khaif.",
    ],
    lat: 21.4133,
    lng: 39.8933,
  },
  {
    id: "masjid-tanim",
    name: "Masjid Aisyah (Miqat Tan'im)",
    arabicName: "مسجد السيدة عائشة بالتنعيم",
    city: "Makkah",
    category: "Ibadah Utama",
    distanceLabel: "± 7,5 km dari Masjidil Haram",
    bestTime: "Kapan saja (24 jam)",
    highlight: "Miqat terdekat dari Makkah untuk Umroh sunnah",
    description:
      "Batas Tanah Halal terdekat dari Masjidil Haram bagi jamaah yang sudah di Makkah dan ingin mengambil ihram Umroh lagi.",
    tips: [
      "Mandi sunnah & pakai kain ihram dari hotel agar lebih praktis saat tiba di masjid.",
    ],
    lat: 21.4694,
    lng: 39.8005,
  },
  {
    id: "masjid-jiranah",
    name: "Masjid Ji'ranah (Miqat Alternatif Makkah)",
    arabicName: "مسجد الجعرانة",
    city: "Makkah",
    category: "Ibadah Utama",
    distanceLabel: "± 24 km timur laut Masjidil Haram",
    bestTime: "Pagi hari (07:30–10:30)",
    highlight: "Tempat Rasulullah ﷺ pernah mengambil ihram Umroh seusai Perang Hunain",
    description:
      "Masjid miqat bersejarah di pinggiran Makkah yang sering dikunjungi jamaah Indonesia sekalian ziarah Thaif/Arafah untuk mengambil umroh sunnah.",
    tips: ["Tersedia fasilitas wudhu luas dan suasana lebih tenang dibanding Tan'im."],
    lat: 21.5688,
    lng: 39.9519,
  },
  {
    id: "masjid-jin",
    name: "Masjid Al-Jin (Masjid Bai'at)",
    arabicName: "مسجد الجن",
    city: "Makkah",
    category: "Ziarah Bersejarah",
    distanceLabel: "± 1,5 km utara Masjidil Haram (dekat Ma'la)",
    bestTime: "Sore atau malam hari",
    highlight: "Lokasi turunnya QS. Al-Jin & bai'at sekelompok jin kepada Nabi ﷺ",
    description:
      "Masjid bersejarah dekat pemakaman Jannatul Ma'la tempat sekelompok jin mendengarkan bacaan Al-Qur'an dari Rasulullah ﷺ lalu beriman.",
    tips: ["Bisa dikunjungi sekaligus melihat area Pemakaman Ma'la (makam Siti Khadijah RA)."],
    lat: 21.4337,
    lng: 39.8295,
  },
  {
    id: "clock-tower-museum",
    name: "Museum Menara Jam (Clock Tower Museum)",
    arabicName: "متحف برج الساعة",
    city: "Makkah",
    category: "Ziarah Bersejarah",
    distanceLabel: "Di puncak Abraj Al Bait (± 100 m dari Haram)",
    bestTime: "Sore menjelang Maghrib (pemandangan Masjidil Haram terbaik)",
    highlight: "Pemandangan Masjidil Haram dari ketinggian 400+ meter",
    description:
      "Museum astronomi Islam, kalender Hijriah, dan dek observasi dengan panorama spektakuler langsung menghadap Ka'bah dan Masjidil Haram.",
    tips: ["Tiket bisa dibeli langsung di podium Menara Zamzam; datang sore agar bisa melihat senja."],
    lat: 21.4187,
    lng: 39.8256,
  },
  {
    id: "abraj-al-bait-food",
    name: "Food Court Abraj Al Bait & Al Baik Makkah",
    arabicName: "أبراج البيت - ساحة الطعام",
    city: "Makkah",
    category: "Kuliner & Halal",
    distanceLabel: "± 150 m depan Pintu King Abdul Aziz",
    bestTime: "14:00 atau 16:30 (di luar jam persis setelah sholat)",
    highlight: "Dekat Masjidil Haram, ada Al Baik, Nasi Mandi & masakan Melayu/Indo",
    description:
      "Pusat kuliner ber-AC di lantai P2–P4 Menara Zamzam dengan puluhan pilihan restoran halal, kopi Arab, dan makanan Nusantara.",
    tips: ["Antrean Al Baik paling ramai persis setelah Dzuhur & Isya."],
    lat: 21.4188,
    lng: 39.8257,
  },
  {
    id: "bakso-indo-makkah",
    name: "Kuliner Indonesia Area Misfalah & Hilton/Jabal Omar",
    arabicName: "مطاعم إندونيسية - المسفلة وجبل عمر",
    city: "Makkah",
    category: "Kuliner & Halal",
    distanceLabel: "± 400–600 m barat daya Masjidil Haram",
    bestTime: "Jam makan siang & malam",
    highlight: "Bakso, Nasi Goreng, Soto & Ayam Penyet cita rasa Indonesia",
    description:
      "Kawasan favorit jamaah Indonesia yang rindu masakan tanah air (nasi padang, bakso, sate, teh botol) di sepanjang Jalan Ibrahim Al-Khalil / Misfalah.",
    tips: ["Cocok untuk jamaah lansia yang kurang cocok dengan rempah Timur Tengah."],
    lat: 21.4174,
    lng: 39.8213,
  },
  {
    id: "pasar-kakiyah",
    name: "Pasar Grosir Al-Kakiyah (Kurma & Oleh-oleh)",
    arabicName: "سوق الكعكية",
    city: "Makkah",
    category: "Belanja & Oleh-oleh",
    distanceLabel: "± 6 km selatan Masjidil Haram",
    bestTime: "Pagi (08:30–11:00) atau sore (16:30–20:00)",
    highlight: "Harga grosir lebih hemat untuk kurma, sajadah, abaya & cokelat",
    description:
      "Pasar grosir favorit jamaah Indonesia untuk membeli oleh-oleh dalam jumlah banyak dengan harga bisa ditawar.",
    tips: ["Gunakan fitur Kalkulator Tawar-Menawar di Manasik Kit & siapkan uang tunai SAR."],
    lat: 21.3774,
    lng: 39.8117,
  },
  {
    id: "pasar-jafariyah",
    name: "Pasar Ja'fariyah & Bin Dawood Makkah",
    arabicName: "سوق الجعفرية وبن داود",
    city: "Makkah",
    category: "Belanja & Oleh-oleh",
    distanceLabel: "± 1 km utara Masjidil Haram / Podium Zamzam",
    bestTime: "Pagi atau malam setelah Isya",
    highlight: "Belanja praktis dekat masjid (harga pas di Bin Dawood, tawar di Ja'fariyah)",
    description:
      "Bin Dawood supermarket ideal untuk beli kurma kemasan rapi, air minum, buah, dan keperluan harian; Pasar Ja'fariyah untuk abaya, peci, & tasbih murah.",
    tips: ["Bin Dawood menerima kartu debit/kredit dan harga sudah tertera jelas."],
    lat: 21.4302,
    lng: 39.8286,
  },
  {
    id: "rs-ajyad",
    name: "Ajyad Emergency Hospital (RS Darurat Haram)",
    arabicName: "مستشفى أجياد للطوارئ",
    city: "Makkah",
    category: "Kesehatan & Layanan",
    distanceLabel: "± 250 m selatan Masjidil Haram",
    bestTime: "Buka 24 Jam (IGD)",
    highlight: "Rumah sakit gawat darurat terdekat dari Masjidil Haram",
    description:
      "Rumah sakit khusus penanganan cepat jamaah di sekitar Masjidil Haram untuk dehidrasi, sesak napas, atau kelelahan.",
    tips: ["Tunjukkan Kartu ID Digital Manasik Kit & gelang identitas saat tiba di IGD."],
    lat: 21.4193,
    lng: 39.8279,
  },

  // ================= MADINAH =================
  {
    id: "masjid-nabawi",
    name: "Masjid Nabawi & Raudhah",
    arabicName: "المسجد النبوي والروضة الشريفة",
    city: "Madinah",
    category: "Ibadah Utama",
    distanceLabel: "Pusat Kota Madinah (0 km)",
    bestTime: "Subuh & malam hari; Raudhah sesuai jadwal Nusuk/Tasreh",
    highlight: "Pahala sholat 1.000 kali lipat & Taman Surga (Raudhah)",
    description:
      "Masjid yang dibangun Rasulullah ﷺ, tempat makam beliau serta dua sahabat mulia Abu Bakar Ash-Shiddiq RA & Umar bin Khattab RA.",
    tips: ["Wajib membawa izin masuk Raudhah (Nusuk) dan catat nomor pintu masuk."],
    lat: 24.4672,
    lng: 39.6112,
  },
  {
    id: "baqi-madinah",
    name: "Pemakaman Jannatul Baqi'",
    arabicName: "بقيع الغرقد",
    city: "Madinah",
    category: "Ziarah Bersejarah",
    distanceLabel: "Tepat di sebelah timur Masjid Nabawi (Gate 37/41)",
    bestTime: "Usai sholat Subuh & usai sholat Ashar (khusus pria)",
    highlight: "Makam 10.000+ sahabat, istri-istri & putri Rasulullah ﷺ",
    description:
      "Pemakaman utama penduduk Madinah sejak zaman Nabi ﷺ, tempat dimakamkannya Utsman bin Affan RA, Aisyah RA, Fatimah Az-Zahra RA, dan para sahabat.",
    tips: ["Jamaah wanita dapat mengucap salam ziarah dari pelataran luar pagar timur."],
    lat: 24.4672,
    lng: 39.6156,
  },
  {
    id: "masjid-quba",
    name: "Masjid Quba & Quba Walkway",
    arabicName: "مسجد قباء وممشى قباء",
    city: "Madinah",
    category: "Ibadah Utama",
    distanceLabel: "± 3,5 km selatan Masjid Nabawi",
    bestTime: "Sabtu pagi atau waktu Dhuha (07:00–09:30)",
    highlight: "Wudhu dari hotel lalu sholat 2 rakaat = pahala 1 Umroh",
    description:
      "Masjid pertama yang dibangun dalam sejarah Islam, terhubung dengan jalur pejalan kaki teduh Quba Walkway dari Masjid Nabawi.",
    tips: ["Berwudhulah dari hotel sebelum berangkat; tersedia buggy car untuk lansia."],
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
    tips: ["Jaga barang bawaan di area pasar kaki bukit dan tetap dekat rombongan."],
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
      "Masjid bersejarah tempat turunnya wahyu memindahkan arah kiblat dari Masjidil Aqsha ke Masjidil Haram saat sholat berlangsung.",
    tips: ["Perhatikan penanda arah kiblat lama di bagian atas mihrab belakang masjid."],
    lat: 24.4841,
    lng: 39.5786,
  },
  {
    id: "masjid-ghamamah",
    name: "Masjid Al-Ghamamah & Masjid Abu Bakar",
    arabicName: "مسجد الغمامة",
    city: "Madinah",
    category: "Ziarah Bersejarah",
    distanceLabel: "± 300 m barat daya Masjid Nabawi (Gate 6/7)",
    bestTime: "Pagi atau sore sambil jalan santai dari Nabawi",
    highlight: "Lokasi Nabi ﷺ melaksanakan Sholat Id & Sholat Istisqa' (minta hujan)",
    description:
      "Masjid bersejarah berjarak jalan kaki singkat dari pelataran barat daya Masjid Nabawi, berdekatan dengan Masjid Abu Bakar RA dan Masjid Ali RA.",
    tips: ["Sangat mudah dicapai jalan kaki 5 menit usai sholat Dhuha atau Ashar."],
    lat: 24.4648,
    lng: 39.6067,
  },
  {
    id: "masjid-tujuh-khandaq",
    name: "Masjid Tujuh (Sab'ah Masajid / Lokasi Perang Khandaq)",
    arabicName: "المساجد السبعة - موقع غزوة الخندق",
    city: "Madinah",
    category: "Ziarah Bersejarah",
    distanceLabel: "± 2,5 km barat laut Masjid Nabawi",
    bestTime: "Pagi hari (07:30–10:00)",
    highlight: "Bekas pos pertahanan & doa kemenangan Perang Parit (Khandaq)",
    description:
      "Kompleks masjid kecil bersejarah di lereng Gunung Sala' termasuk Masjid Al-Fath tempat Rasulullah ﷺ berdoa memohon pertolongan saat Perang Ahzab.",
    tips: ["Cukup berziarah dan berdoa di area masjid besar Al-Khandaq yang nyaman."],
    lat: 24.4775,
    lng: 39.5961,
  },
  {
    id: "museum-sirah-madinah",
    name: "Museum Internasional Sirah Nabawiyah (As-Salam)",
    arabicName: "المتحف الدولي للسيرة النبوية بالمدينة",
    city: "Madinah",
    category: "Ziarah Bersejarah",
    distanceLabel: "± 150 m selatan Masjid Nabawi (dekat Gate 7)",
    bestTime: "Pagi (09:00–12:00) atau sore (16:00–20:00)",
    highlight: "Pameran interaktif 3D kehidupan Rasulullah ﷺ (tersedia pemandu Bahasa Indonesia!)",
    description:
      "Museum modern penuh teknologi layar panorama yang menceritakan perjalanan hidup Nabi ﷺ, maket kota Madinah & Makkah zaman dulu, dan kamar Nabi.",
    tips: ["Tanyakan pemandu berbahasa Indonesia di loket masuk; sangat direkomendasikan!"],
    lat: 24.4651,
    lng: 39.6096,
  },
  {
    id: "pasar-kurma-madinah",
    name: "Pasar Kurma Pusat & Kebun Kurma Madinah",
    arabicName: "سوق التمور المركزي ومزارع المدينة",
    city: "Madinah",
    category: "Belanja & Oleh-oleh",
    distanceLabel: "± 1,5 km selatan Masjid Nabawi",
    bestTime: "Pagi (08:00–11:30) atau sore (16:00–20:00)",
    highlight: "Pusat Kurma Ajwa Aliyah, Sukkari & Ruthob segar langsung dari Madinah",
    description:
      "Sentra penjualan kurma asli Madinah dengan harga bersahabat dan pilihan kualitas lengkap untuk oleh-oleh.",
    tips: ["Minta kardus packing rapi agar aman masuk bagasi pesawat."],
    lat: 24.4557,
    lng: 39.6164,
  },
  {
    id: "al-baik-madinah",
    name: "Al Baik & Sentra Kuliner Taiba Center Madinah",
    arabicName: "البيك - مركز طيبة التجاري",
    city: "Madinah",
    category: "Kuliner & Halal",
    distanceLabel: "± 200 m utara Masjid Nabawi (Gate 21/25)",
    bestTime: "10:30–11:30 atau 16:00–17:30",
    highlight: "Sangat dekat hotel utara & favorit jamaah Indonesia",
    description:
      "Area kuliner dan oleh-oleh tepat di sisi utara pelataran Masjid Nabawi, lengkap dengan Al Baik, nasi bukhari, teh adani, dan abaya.",
    tips: ["Lokasi ideal untuk janjian bertemu keluarga setelah sholat."],
    lat: 24.4712,
    lng: 39.6105,
  },
  {
    id: "rs-al-ansar-madinah",
    name: "Al-Ansar Hospital (RS Dekat Masjid Nabawi)",
    arabicName: "مستشفى الأنصار بالمدينة",
    city: "Madinah",
    category: "Kesehatan & Layanan",
    distanceLabel: "± 600 m barat laut Masjid Nabawi",
    bestTime: "Buka 24 Jam (IGD)",
    highlight: "Rumah sakit darurat terdekat dari area Masjid Nabawi",
    description:
      "Rumah sakit umum & IGD yang sering menangani jamaah haji dan umroh di sekitar pusat kota Madinah.",
    tips: ["Hubungi 997 untuk ambulans atau tunjukkan Kartu ID Digital Anda."],
    lat: 24.4731,
    lng: 39.6054,
  },

  // ================= JEDDAH & THAIF =================
  {
    id: "al-balad-jeddah",
    name: "Al-Balad Jeddah (Souq Al-Alawi & Bakso Mang Oedin)",
    arabicName: "البلد - سوق العلوي بجدة",
    city: "Jeddah",
    category: "Belanja & Oleh-oleh",
    distanceLabel: "Pusat Kota Tua Jeddah (± 25 km dari Bandara KAIA)",
    bestTime: "Sore menjelang malam (16:30–21:30)",
    highlight: "Kota tua UNESCO, pusat parfum oud, abaya & kuliner Nusantara",
    description:
      "Kawasan bersejarah sekaligus destinasi city tour favorit jamaah Indonesia sebelum bertolak ke Bandara King Abdulaziz.",
    tips: ["Perhatikan waktu check-in pesawat (3–4 jam sebelum terbang)."],
    lat: 21.4858,
    lng: 39.1862,
  },
  {
    id: "masjid-terapung-jeddah",
    name: "Masjid Ar-Rahmah (Masjid Terapung Laut Merah)",
    arabicName: "مسجد الرحمة - جدة",
    city: "Jeddah",
    category: "Ibadah Utama",
    distanceLabel: "Corniche Utara Jeddah (± 20 menit dari Bandara KAIA)",
    bestTime: "Sore menjelang Maghrib (pemandangan sunset Laut Merah)",
    highlight: "Masjid putih ikonik di atas tepian Laut Merah",
    description:
      "Masjid indah yang berdiri di atas tiang pancang di tepi Laut Merah, tempat singgah favorit jamaah untuk sholat & beristirahat saat city tour Jeddah.",
    tips: ["Angin laut cukup kencang; pegang erat jilbab/peci saat berfoto di pelataran."],
    lat: 21.6626,
    lng: 39.1038,
  },
  {
    id: "kjri-jeddah",
    name: "KJRI Jeddah (Konsulat Jenderal RI)",
    arabicName: "القنصلية العامة لجمهورية إندونيسيا بجدة",
    city: "Jeddah",
    category: "Kesehatan & Layanan",
    distanceLabel: "Distrik Al-Rehab, Jeddah",
    bestTime: "Hotline darurat WNI 24 Jam",
    highlight: "Bantuan paspor hilang & perlindungan jamaah Indonesia",
    description:
      "Perwakilan resmi Pemerintah RI di Arab Saudi wilayah barat (Makkah, Madinah, Jeddah).",
    tips: ["Simpan scan paspor di Brankas Dokumen Manasik Kit agar pengurusan SPLP cepat bila paspor hilang."],
    lat: 21.5529,
    lng: 39.2189,
  },
  {
    id: "thaif-ibnu-abbas",
    name: "Kota Sejuk Thaif, Masjid Ibnu Abbas & Kebun Mawar",
    arabicName: "الطائف ومسجد عبد الله بن عباس",
    city: "Thaif",
    category: "Ziarah Bersejarah",
    distanceLabel: "± 85 km tenggara Makkah (± 1,5 jam perjalanan)",
    bestTime: "Pagi hingga sore (udara sejuk pegunungan 18–26°C)",
    highlight: "Saksi ketabahan dakwah Nabi ﷺ, udara sejuk, pabrik parfum mawar & kereta gantung Al-Hada",
    description:
      "Kota pegunungan yang sejuk tempat Masjid & makam sahabat Abdullah bin Abbas RA, Masjid Ku', kebun buah/mawar, serta kuliner nasi mandi khas Thaif.",
    tips: ["Bawa jaket tipis karena udara pegunungan Thaif jauh lebih dingin dari Makkah!"],
    lat: 21.2739,
    lng: 40.4063,
  },

  // ================= WALI SONGO & UMROH PLUS =================
  {
    id: "ws-ampel",
    name: "Masjid & Makam Sunan Ampel",
    arabicName: "مسجد سونان أمبيل - سورابايا",
    city: "Wali Songo",
    category: "Ziarah Bersejarah",
    distanceLabel: "Surabaya, Jawa Timur",
    bestTime: "Pagi hari atau di luar malam Jumat",
    highlight: "Pusat dakwah Wali Songo tertua & Kampung Arab Surabaya",
    description:
      "Kompleks ziarah Raden Rahmat (Sunan Ampel) beserta kawasan pasar kuliner dan oleh-oleh khas Timur Tengah.",
    tips: ["Simpan sandal di tas serut dan jaga ketertiban antrean makam."],
    lat: -7.2297,
    lng: 112.7426,
  },
  {
    id: "ws-demak-kudus",
    name: "Masjid Agung Demak & Menara Kudus",
    arabicName: "مسجد ديماك ومنارة قدس",
    city: "Wali Songo",
    category: "Ziarah Bersejarah",
    distanceLabel: "Demak & Kudus, Jawa Tengah",
    bestTime: "Pagi hingga sore hari",
    highlight: "Masjid tertua di Jawa & kompleks ziarah Sunan Kalijaga + Sunan Kudus",
    description:
      "Dua situs bersejarah utama jalur ziarah Wali Songo di pantai utara Jawa Tengah yang jaraknya hanya ± 30 menit berkendara.",
    tips: ["Gunakan angkutan wisata resmi di area terminal ziarah Menara Kudus."],
    lat: -6.8946,
    lng: 110.6373,
  },
  {
    id: "plus-aqsha-turki",
    name: "Masjidil Aqsha (Al-Quds) & Hagia Sophia (Istanbul)",
    arabicName: "المسجد الأقصى وآيا صوفيا",
    city: "Umroh Plus",
    category: "Ziarah Bersejarah",
    distanceLabel: "Rute Ziarah Umroh Plus Internasional",
    bestTime: "Musim semi (Apr–Mei) atau musim gugur (Sep–Nov)",
    highlight: "Kiblat pertama umat Islam & ikon peradaban Islam Utsmaniyah",
    description:
      "Dua destinasi favorit program Umroh Plus: Masjidil Aqsha (salah satu dari 3 masjid utama dalam hadits shahih) serta Istanbul dengan Hagia Sophia, Blue Mosque, dan Makam Abu Ayyub Al-Anshari RA.",
    tips: ["Siapkan pakaian hangat bila berkunjung ke Turki/Al-Quds pada bulan Nov–Mar."],
    lat: 41.0086,
    lng: 28.9802,
  },
];
