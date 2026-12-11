export interface GateInfo {
  id: string;
  mosque: "Masjidil Haram" | "Masjid Nabawi";
  gateNumber: string;
  name: string;
  facilities: string[];
  bestFor: string;
}

export const GATE_DIRECTORY: GateInfo[] = [
  {
    id: "mh-79",
    mosque: "Masjidil Haram",
    gateNumber: "Pintu 79",
    name: "Bab Al-Malik Fahd (King Fahd Gate)",
    facilities: ["Akses Utama Mataf & Lantai 1", "Dekat Menara Zamzam", "Area Kumpul Populer"],
    bestFor: "Patokan bertemu rombongan & akses paling dekat dari hotel area Ajyad / Clock Tower.",
  },
  {
    id: "mh-1",
    mosque: "Masjidil Haram",
    gateNumber: "Pintu 1",
    name: "Bab Al-Malik Abdul Aziz",
    facilities: ["Langsung Depan Clock Tower", "Akses Utama Selatan", "Dekat Toilet #3"],
    bestFor: "Jamaah yang menginap di kompleks Abraj Al Bait / Swissotel / Pullman Zamzam.",
  },
  {
    id: "mh-62",
    mosque: "Masjidil Haram",
    gateNumber: "Pintu 62",
    name: "Bab Al-Umrah",
    facilities: ["Akses Cepat ke Mataf", "Eskalator ke Lantai 2 & Roof (Sath)", "Dekat Area Hotel Jabal Omar"],
    bestFor: "Jamaah dari arah Jabal Omar (Hilton, Conrad, Hyatt) & jalur kursi roda ke lantai atas.",
  },
  {
    id: "mh-22",
    mosque: "Masjidil Haram",
    gateNumber: "Pintu 22 / Marwah",
    name: "Pintu Keluar Bukit Marwah (Masa'a)",
    facilities: ["Titik Akhir Sa'i & Tempat Cukur Tahallul", "Jalur Skuter Listrik (Lt. Mezzanine)", "Akses Menuju Area Bus Gaza"],
    bestFor: "Titik kumpul setelah selesai Sa'i putaran ke-7 dan akses tempat gunting rambut.",
  },
  {
    id: "mh-ajyad-wheelchair",
    mosque: "Masjidil Haram",
    gateNumber: "Jembatan Ajyad / Shabikah",
    name: "Jalur Khusus Kursi Roda & Skuter Listrik",
    facilities: ["Peminjaman Kursi Roda Gratis", "Sewa Skuter Listrik (Lantai Mezzanine)", "Tanpa Tangga (Ramp Landai)"],
    bestFor: "Jamaah lansia, disabilitas, atau jamaah yang kelelahan saat Tawaf & Sa'i.",
  },
  {
    id: "mn-1",
    mosque: "Masjid Nabawi",
    gateNumber: "Pintu 1",
    name: "Bab As-Salam",
    facilities: ["Jalur Ziarah Makam Rasulullah ﷺ (Pria)", "Akses Selatan Masjid Nabawi"],
    bestFor: "Jamaah pria yang hendak mengucap salam ke Makam Rasulullah ﷺ, Abu Bakar RA & Umar RA.",
  },
  {
    id: "mn-21",
    mosque: "Masjid Nabawi",
    gateNumber: "Pintu 21 & 25",
    name: "Bab Al-Malik Fahd & Bab Utsman (Area Utara)",
    facilities: ["Area Sholat Wanita (Pintu 25 & 29)", "Dekat Sentra Hotel Utara & Taiba Center", "Toilet & Wudhu Bawah Tanah Terbesar"],
    bestFor: "Titik kumpul paling strategis bagi jamaah Indonesia yang hotelnya di sisi utara Masjid Nabawi.",
  },
  {
    id: "mn-37",
    mosque: "Masjid Nabawi",
    gateNumber: "Pintu 37 / 38",
    name: "Area Timur (Arah Pemakaman Baqi' & Antrean Raudhah)",
    facilities: ["Pintu Masuk Antrean Tasreh Raudhah", "Dekat Pemakaman Al-Baqi'"],
    bestFor: "Titik masuk resmi pemegang izin Nusuk/Tasreh Raudhah.",
  },
];

export const HARAMAIN_TRAIN_GUIDE = {
  routes: [
    { from: "Makkah", to: "Madinah", duration: "± 2 jam 20 menit", note: "Jauh lebih cepat dibanding bus (5–6 jam)." },
    { from: "Bandara KAIA Jeddah", to: "Makkah", duration: "± 55 menit", note: "Stasiun terhubung langsung di Terminal 1 Bandara Jeddah." },
    { from: "Bandara KAIA Jeddah", to: "Madinah", duration: "± 1 jam 50 menit", note: "Sangat nyaman untuk jamaah gelombang 1." },
  ],
  luggageRules: [
    "Aturan koper SANGAT KETAT: Maksimal 1 koper besar (berat maks 25 kg, ukuran maks 65×55×35 cm) + 1 tas jinjing/ransel kecil per penumpang.",
    "Koper oversized/berlebih bisa ditolak di pintu masuk stasiun — pastikan cek ukuran koper sebelum pesan tiket.",
    "Galon Air Zamzam 5L diperbolehkan dibawa dalam kemasan rapi.",
    "Datang ke stasiun minimal 45–60 menit sebelum jadwal keberangkatan karena ada pemeriksaan X-Ray.",
  ],
  shuttleTips: [
    "Dari Stasiun Kereta Makkah (Al-Rusaifah) ke Masjidil Haram tersedia bus shuttle resmi (~5 SAR) atau taksi (±25–40 SAR, 15 menit).",
    "Dari Stasiun Kereta Madinah (Knowledge Economic City) ke Masjid Nabawi tersedia bus shuttle (~10 SAR) atau taksi (±30–45 SAR, 15 menit).",
  ],
};

export const FAIR_TRANSPORT_FARES = [
  { route: "Masjidil Haram ↔ Miqat Tan'im (Masjid Aisyah)", taxi: "20 – 40 SAR (PP 50–70 SAR)", app: "Uber/Careem 20–35 SAR", tip: "Bisa naik bus kota Makkah (Makkah Bus) hanya ~4 SAR!" },
  { route: "Bandara KAIA Jeddah → Hotel Makkah", taxi: "200 – 280 SAR / mobil", app: "Uber/Careem 220–300 SAR", tip: "Alternatif hemat & cepat: Kereta Cepat Haramain langsung dari Terminal 1." },
  { route: "Masjidil Haram → Pasar Al-Kakiyah", taxi: "25 – 35 SAR", app: "Uber/Careem 20–30 SAR", tip: "Pastikan sepakati harga sebelum naik atau minta nyalakan argo." },
  { route: "Masjid Nabawi ↔ Masjid Quba", taxi: "15 – 25 SAR", app: "Uber/Careem 15–20 SAR", tip: "Bisa jalan kaki lewat Quba Walkway (3 km teduh) atau naik buggy car ~10 SAR." },
  { route: "Masjid Nabawi ↔ Jabal Uhud", taxi: "20 – 30 SAR", app: "Uber/Careem 18–25 SAR", tip: "Lebih hemat jika patungan 4 orang dalam 1 taksi." },
  { route: "Stasiun Kereta Madinah → Masjid Nabawi", taxi: "30 – 45 SAR", app: "Uber/Careem 25–35 SAR", tip: "Tersedia juga bus shuttle stasiun ±10 SAR/orang." },
];

export interface MedicalCardItem {
  id: string;
  symptomId: string;
  arabic: string;
  transliteration: string;
  firstAidTips: string[];
}

export const FIRST_AID_MEDICAL_CARDS: MedicalCardItem[] = [
  {
    id: "med-flu",
    symptomId: "Batuk, Pilek & Tenggorokan Kering (Flu Tanah Suci)",
    arabic: "عِنْدِي سُعَالٌ وَزُكَامٌ وَأَلَمٌ فِي الحَلْق، أَحْتَاجُ دَوَاءً",
    transliteration: "'Indii su'aalun wa zukaamun wa alamun fil-halq, ahtaaju dawaa-an",
    firstAidTips: [
      "Hindari air Zamzam dingin/es; minum Zamzam yang bertuliskan 'Not Cold' (suhu ruang).",
      "Pakai masker di keramaian & istirahat cukup di kamar hotel.",
      "Konsumsi madu, air hangat, serta obat batuk/parasetamol.",
    ],
  },
  {
    id: "med-blister",
    symptomId: "Kaki Melepuh, Lecet atau Pecah-pecah Setelah Tawaf/Sa'i",
    arabic: "قَدَمِي مُتَقَرِّحَةٌ وَمُؤْلِمَةٌ، أَحْتَاجُ لَصْقَةَ جُرُوحٍ وَمَرْهَمًا",
    transliteration: "Qadamii mutaqarrihatun wa mu'limah, ahtaaju lashqata juruuhin wa marhaman",
    firstAidTips: [
      "JANGAN pecahkan gelembung lepuhan; cuci lembut dengan air bersih lalu tutup plester luka tebal.",
      "Oleskan krim tumit/petroleum jelly setiap malam sebelum tidur (saat tidak ihram).",
      "Pakai kaos kaki tebal lembut atau gunakan kursi roda jika nyeri hebat.",
    ],
  },
  {
    id: "med-heat",
    symptomId: "Pusing, Lemas & Dehidrasi (Gejala Heatstroke)",
    arabic: "أَشْعُرُ بِدُوَارٍ شَدِيدٍ وَإِجْهَادٍ مِنَ الحَرِّ، أَحْتَاجُ مُسَاعَدَةً طِبِّيَّةً",
    transliteration: "Asy'uru biduwaarin syadiidin wa ijhaadin minal-harr, ahtaaju musaa'adatan thibbiyyah",
    firstAidTips: [
      "Segera pindah ke tempat teduh/ber-AC, longgarkan pakaian, kompres leher & ketiak dengan air dingin.",
      "Minum oralit/elektrolit sedikit demi sedikit secara berkala.",
      "Jika muntah terus atau hampir pingsan, segera hubungi 997 (Ambulans) atau ke RS Ajyad.",
    ],
  },
  {
    id: "med-stomach",
    symptomId: "Sakit Perut, Maag atau Diare",
    arabic: "أَشْعُرُ بِأَلَمٍ فِي المَعِدَةِ وَإِسْهَال، أَحْتَاجُ دَوَاءً",
    transliteration: "Asy'uru bi-alamin fil-ma'idati wa is-haal, ahtaaju dawaa-an",
    firstAidTips: [
      "Perbanyak minum cairan & oralit untuk mengganti cairan tubuh yang hilang.",
      "Hindari makanan pedas, terlalu berminyak, atau kopi sementara waktu.",
    ],
  },
  {
    id: "med-muscle",
    symptomId: "Kram Otot & Nyeri Sendi / Lutut",
    arabic: "عِنْدِي أَلَمٌ فِي العَضَلَاتِ وَالرُّكْبَة، أَحْتَاجُ مَرْهَمًا مُسَكِّنًا",
    transliteration: "'Indii alamun fil-'adhalaati war-rukbah, ahtaaju marhaman musakkinan",
    firstAidTips: [
      "Lakukan peregangan perlahan, rendam kaki dengan air hangat di hotel, dan oleskan krim pereda nyeri otot.",
      "Gunakan deker lutut elastis bila diperlukan saat berjalan jauh.",
    ],
  },
];
