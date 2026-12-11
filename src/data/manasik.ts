export interface ManasikStep {
  id: string;
  type: "umroh" | "haji";
  order: number;
  title: string;
  arabicTitle: string;
  location: string;
  summary: string;
  details: string[];
  niatArabic?: string;
  niatLatin?: string;
  niatMeaning?: string;
}

export const MANASIK_STEPS: ManasikStep[] = [
  // UMROH
  {
    id: "umroh-1",
    type: "umroh",
    order: 1,
    title: "Ihram & Niat dari Miqat",
    arabicTitle: "الإحرام من الميقات",
    location: "Bir Ali / Yalamlam / Qarnul Manazil / Tan'im",
    summary:
      "Mandi sunnah, memakai pakaian ihram, lalu berniat Umroh dan memperbanyak Talbiyah.",
    details: [
      "Laki-laki memakai 2 lembar kain ihram tanpa jahitan; wanita memakai pakaian menutup aurat (tanpa cadar dan sarung tangan).",
      "Setelah berniat ihram, seluruh larangan ihram mulai berlaku.",
      "Perbanyak membaca Talbiyah sampai tiba di Masjidil Haram sebelum memulai Tawaf.",
    ],
    niatArabic: "لَبَّيْكَ اللَّهُمَّ عُمْرَةً",
    niatLatin: "Labbaikallaahumma 'umratan",
    niatMeaning: "Aku penuhi panggilan-Mu ya Allah untuk menunaikan ibadah Umroh.",
  },
  {
    id: "umroh-2",
    type: "umroh",
    order: 2,
    title: "Tawaf Mengelilingi Ka'bah (7 Putaran)",
    arabicTitle: "الطواف سبعة أشواط",
    location: "Mataf / Lantai 1–3 Masjidil Haram",
    summary:
      "Mengelilingi Ka'bah 7 kali berlawanan arah jarum jam dimulai dan diakhiri sejajar Hajar Aswad.",
    details: [
      "Pastikan dalam keadaan suci (berwudhu). Bagi laki-laki disunnahkan Idhtiba' (membuka bahu kanan).",
      "Setiap sejajar Hajar Aswad, melambai tangan kanan sambil mengucap 'Bismillahi Allahu Akbar'.",
      "Di antara Rukun Yamani dan Hajar Aswad disunnahkan membaca doa Sapu Jagat (Rabbana atina fid-dunya hasanah...).",
      "Setelah selesai 7 putaran, sholat sunnah 2 rakaat di belakang Maqam Ibrahim dan minum air Zamzam.",
    ],
  },
  {
    id: "umroh-3",
    type: "umroh",
    order: 3,
    title: "Sa'i antara Shafa dan Marwah (7 Lintasan)",
    arabicTitle: "السعي بين الصفا والمروة",
    location: "Masa'a (Shafa ↔ Marwah)",
    summary:
      "Berjalan 7 kali lintasan: dimulai dari Bukit Shafa (hitungan 1) dan berakhir di Bukit Marwah (hitungan 7).",
    details: [
      "Lintasan ganjil (1, 3, 5, 7): Shafa → Marwah. Lintasan genap (2, 4, 6): Marwah → Shafa.",
      "Saat melewati area lampu neon hijau, laki-laki disunnahkan berlari-lari kecil (raml) bila memungkinkan.",
      "Gunakan fitur Counter Sa'i di Manasik Kit agar tidak salah menghitung putaran!",
    ],
  },
  {
    id: "umroh-4",
    type: "umroh",
    order: 4,
    title: "Tahallul (Memotong Rambut)",
    arabicTitle: "التحلل (الحلق أو التقصير)",
    location: "Area Marwah / Tempat Cukur",
    summary:
      "Mencukur gundul (lebih utama bagi laki-laki) atau memotong sebagian rambut minimal seujung jari (bagi wanita).",
    details: [
      "Dengan selesainya Tahallul, rangkaian ibadah Umroh telah sah dan selesai.",
      "Seluruh larangan ihram kembali halal seperti semula.",
    ],
  },

  // HAJI (TAMATTU')
  {
    id: "haji-1",
    type: "haji",
    order: 1,
    title: "8 Dzulhijjah — Ihram Haji & Hari Tarwiyah",
    arabicTitle: "يوم التروية (٨ ذو الحجة)",
    location: "Hotel Makkah → Mina / Arafah",
    summary:
      "Mandi sunnah, memakai ihram di pemondokan Makkah, berniat Haji, dan bertolak menuju Mina/Arafah.",
    details: [
      "Perbanyak bacaan Talbiyah sepanjang perjalanan.",
      "Sholat Dzuhur, Ashar, Maghrib, Isya, dan Subuh diqashar (tanpa jamak) jika bermalam di Mina.",
    ],
    niatArabic: "لَبَّيْكَ اللَّهُمَّ حَجًّا",
    niatLatin: "Labbaikallaahumma hajjan",
    niatMeaning: "Aku penuhi panggilan-Mu ya Allah untuk menunaikan ibadah Haji.",
  },
  {
    id: "haji-2",
    type: "haji",
    order: 2,
    title: "9 Dzulhijjah — Wukuf di Padang Arafah",
    arabicTitle: "الوقوف بعرفة (٩ ذو الحجة)",
    location: "Padang Arafah",
    summary:
      "Puncak ibadah Haji mulai tergelincir matahari (Dzuhur) hingga terbenam matahari (Maghrib).",
    details: [
      "Dengarkan khutbah Wukuf, sholat Dzuhur & Ashar dijamak taqdim dan diqashar.",
      "Perbanyak doa, dzikir, istighfar, dan membaca Al-Qur'an menghadap kiblat hingga matahari terbenam.",
    ],
  },
  {
    id: "haji-3",
    type: "haji",
    order: 3,
    title: "Malam 10 Dzulhijjah — Mabit di Muzdalifah",
    arabicTitle: "المبيت بمزدلفة",
    location: "Muzdalifah",
    summary:
      "Bermalam/singgah melewati tengah malam di Muzdalifah dan mengumpulkan kerikil untuk lempar Jumrah.",
    details: [
      "Sholat Maghrib dan Isya secara jamak ta'khir dan qashar.",
      "Kumpulkan kerikil sebesar biji kacang (7 butir untuk 10 Dzulhijjah, total 49 untuk Nafar Awal atau 70 untuk Nafar Tsani).",
    ],
  },
  {
    id: "haji-4",
    type: "haji",
    order: 4,
    title: "10 Dzulhijjah — Jumrah Aqabah, Dam, Tahallul Awal",
    arabicTitle: "يوم النحر (١٠ ذو الحجة)",
    location: "Jamarat Mina & Masjidil Haram",
    summary:
      "Melontar 7 kerikil ke Jumrah Aqabah, membayar Dam/Hadyu, mencukur rambut (Tahallul Awal), dan Tawaf Ifadhah + Sa'i.",
    details: [
      "Setelah melontar Jumrah Aqabah & mencukur rambut, jamaah sudah Tahallul Awal (boleh memakai pakaian biasa).",
      "Lanjutkan dengan Tawaf Ifadhah dan Sa'i Haji di Masjidil Haram (boleh dilakukan pada hari Tasyrik).",
    ],
  },
  {
    id: "haji-5",
    type: "haji",
    order: 5,
    title: "11–13 Dzulhijjah — Mabit di Mina & Hari Tasyrik",
    arabicTitle: "أيام التشريق بمنى",
    location: "Mina & Jembatan Jamarat",
    summary:
      "Bermalam di Mina dan melontar 3 Jumrah (Ula, Wustha, Aqabah) masing-masing 7 kerikil setiap hari setelah Dzuhur.",
    details: [
      "Nafar Awal: meninggalkan Mina pada 12 Dzulhijjah sebelum Maghrib.",
      "Nafar Tsani: melanjutkan hingga 13 Dzulhijjah setelah melontar 3 Jumrah.",
    ],
  },
  {
    id: "haji-6",
    type: "haji",
    order: 6,
    title: "Tawaf Wada' (Perpisahan)",
    arabicTitle: "طواف الوداع",
    location: "Masjidil Haram",
    summary:
      "Tawaf perpisahan 7 putaran sebelum meninggalkan kota Makkah (dikecualikan bagi wanita haid/nifas).",
    details: [
      "Jadikan Tawaf Wada' sebagai aktivitas terakhir di Makkah sebelum bertolak ke Madinah atau bandara kepulangan.",
    ],
  },
];

export const IHRAM_PROHIBITIONS = [
  "Memakai wangi-wangian (parfum, sabun/tisu berpewangi) setelah berniat ihram.",
  "Memotong kuku dan mencukur/mencabut rambut atau bulu badan.",
  "Khusus laki-laki: memakai pakaian berjahit/membentuk tubuh, menutup kepala (peci/topi), dan memakai sepatu menutup mata kaki.",
  "Khusus wanita: memakai cadar/niqab dan sarung tangan.",
  "Berburu hewan darat atau memotong/mencabut tumbuhan di Tanah Haram.",
  "Berkata kotor (rafats), berbuat fasik, dan bertengkar (jidal).",
  "Menikah, menikahkan, atau berhubungan suami istri.",
];

export interface DoaItem {
  id: string;
  title: string;
  occasion: string;
  arabic: string;
  latin: string;
  translation: string;
}

export const DOA_LIST: DoaItem[] = [
  {
    id: "talbiyah",
    title: "Bacaan Talbiyah",
    occasion: "Dibaca terus-menerus sejak niat Ihram hingga memulai Tawaf",
    arabic:
      "لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ",
    latin:
      "Labbaikallaahumma labbaik, labbaika laa syariika laka labbaik, innal hamda wan-ni'mata laka wal mulk, laa syariika lak.",
    translation:
      "Aku penuhi panggilan-Mu ya Allah, aku penuhi panggilan-Mu. Tiada sekutu bagi-Mu. Sesungguhnya segala puji, nikmat, dan kerajaan adalah milik-Mu, tiada sekutu bagi-Mu.",
  },
  {
    id: "masuk-haram",
    title: "Doa Masuk Masjidil Haram / Masjid Nabawi",
    occasion: "Saat melangkahkan kaki kanan masuk pintu masjid",
    arabic:
      "بِسْمِ اللهِ وَالصَّلَاةُ وَالسَّلَامُ عَلَى رَسُولِ اللهِ، اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ",
    latin:
      "Bismillaahi wash-shalaatu was-salaamu 'alaa Rasuulillaah. Allaahummaf-tah lii abwaaba rahmatik.",
    translation:
      "Dengan nama Allah, shalawat serta salam atas Rasulullah. Ya Allah, bukakanlah bagiku pintu-pintu rahmat-Mu.",
  },
  {
    id: "melihat-kabah",
    title: "Doa Ketika Melihat Ka'bah",
    occasion: "Saat pertama kali memandang Ka'bah",
    arabic:
      "اللَّهُمَّ زِدْ هَذَا البَيْتَ تَشْرِيفًا وَتَعْظِيمًا وَتَكْرِيمًا وَمَهَابَةً، وَزِدْ مَنْ شَرَّفَهُ وَكَرَّمَهُ مِمَّنْ حَجَّهُ أَوِ اعْتَمَرَهُ تَشْرِيفًا وَتَكْرِيمًا وَتَعْظِيمًا وَبِرًّا",
    latin:
      "Allaahumma zid haadzal baita tasyriifan wa ta'zhiiman wa takriiman wa mahaabah, wa zid man syarrafahu wa karramahu mimman hajjahu awi'tamarahu tasyriifan wa takriiman wa ta'zhiiman wa birraa.",
    translation:
      "Ya Allah, tambahkanlah kemuliaan, keagungan, kehormatan, dan wibawa pada rumah ini (Ka'bah), serta tambahkanlah kemuliaan dan kebaikan kepada siapa saja yang berhaji atau berumroh kepadanya.",
  },
  {
    id: "rukun-yamani",
    title: "Doa Antara Rukun Yamani & Hajar Aswad",
    occasion: "Dibaca pada setiap putaran Tawaf (putaran 1–7)",
    arabic:
      "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",
    latin:
      "Rabbanaa aatinaa fid-dunyaa hasanatan wa fil-aakhirati hasanatan wa qinaa 'adzaaban-naar.",
    translation:
      "Ya Tuhan kami, berilah kami kebaikan di dunia dan kebaikan di akhirat, serta lindungilah kami dari siksa api neraka.",
  },
  {
    id: "zamzam",
    title: "Doa Minum Air Zamzam",
    occasion: "Setelah Tawaf & sholat 2 rakaat di belakang Maqam Ibrahim",
    arabic:
      "اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا وَاسِعًا، وَشِفَاءً مِنْ كُلِّ دَاءٍ",
    latin:
      "Allaahumma innii as-aluka 'ilman naafi'an, wa rizqan waasi'an, wa syifaa-an min kulli daa'.",
    translation:
      "Ya Allah, sesungguhnya aku memohon kepada-Mu ilmu yang bermanfaat, rezeki yang luas, dan kesembuhan dari segala penyakit.",
  },
  {
    id: "shafa-marwah",
    title: "Dzikir di Bukit Shafa & Marwah",
    occasion: "Saat berdiri menghadap Ka'bah di Bukit Shafa & Marwah",
    arabic:
      "لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ، أَنْجَزَ وَعْدَهُ، وَنَصَرَ عَبْدَهُ، وَهَزَمَ الْأَحْزَابَ وَحْدَهُ",
    latin:
      "Laa ilaaha illallaahu wahdahu laa syariika lah, lahul mulku wa lahul hamdu wa huwa 'alaa kulli syai-in qadiir. Laa ilaaha illallaahu wahdah, anjaza wa'dah, wa nashara 'abdah, wa hazamal ahzaaba wahdah.",
    translation:
      "Tiada sesembahan yang berhak disembah selain Allah semata, tiada sekutu bagi-Nya. Milik-Nya kerajaan dan segala pujian, Dia Mahakuasa atas segala sesuatu. Dia menepati janji-Nya, menolong hamba-Nya, dan mengalahkan golongan musuh sendirian.",
  },
  {
    id: "wukuf-arafah",
    title: "Dzikir Terbaik Hari Arafah",
    occasion: "Saat Wukuf di Padang Arafah (9 Dzulhijjah)",
    arabic:
      "لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
    latin:
      "Laa ilaaha illallaahu wahdahu laa syariika lah, lahul mulku wa lahul hamdu wa huwa 'alaa kulli syai-in qadiir.",
    translation:
      "Tiada tuhan yang berhak disembah melainkan Allah Yang Maha Esa, tiada sekutu bagi-Nya. Bagi-Nya kerajaan dan segala pujian, dan Dia Mahakuasa atas segala sesuatu.",
  },
  {
    id: "salam-rasulullah",
    title: "Salam Kepada Rasulullah ﷺ di Masjid Nabawi",
    occasion: "Saat berziarah ke Makam Rasulullah ﷺ",
    arabic:
      "السَّلَامُ عَلَيْكَ يَا رَسُولَ اللهِ وَرَحْمَةُ اللهِ وَبَرَكَاتُهُ، الصَّلَاةُ وَالسَّلَامُ عَلَيْكَ يَا سَيِّدِي يَا رَسُولَ اللهِ",
    latin:
      "Assalaamu 'alaika yaa Rasuulallaah wa rahmatullaahi wa barakaatuh, ash-shalaatu was-salaamu 'alaika yaa sayyidii yaa Rasuulallaah.",
    translation:
      "Keselamatan atasmu wahai Rasulullah, beserta rahmat dan keberkahan Allah. Shalawat dan salam tercurah kepadamu wahai junjunganku, wahai utusan Allah.",
  },
];

export const TAWAF_ROUND_PROMPTS: {
  round: number;
  focus: string;
  arabic: string;
  latin: string;
  meaning: string;
}[] = [
  {
    round: 1,
    focus: "Niat & Istilam Hajar Aswad (Bismillahi Allahu Akbar)",
    arabic: "بِسْمِ اللهِ وَاللهُ أَكْبَرُ",
    latin: "Bismillaahi wallaahu akbar",
    meaning: "Dengan nama Allah, Allah Mahabesar.",
  },
  {
    round: 2,
    focus: "Perbanyak Tasbih, Tahmid, Tahlil & Takbir",
    arabic: "سُبْحَانَ اللهِ وَالْحَمْدُ لِلَّهِ وَلَا إِلَهَ إِلَّا اللهُ وَاللهُ أَكْبَرُ",
    latin: "Subhaanallaahi walhamdulillaahi wa laa ilaaha illallaahu wallaahu akbar",
    meaning: "Mahasuci Allah, segala puji bagi Allah, tiada Tuhan selain Allah, Allah Mahabesar.",
  },
  {
    round: 3,
    focus: "Memohon Ampunan & Keberkahan Usia",
    arabic: "أَسْتَغْفِرُ اللهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ",
    latin: "Astaghfirullaahal 'azhiim wa atuubu ilaih",
    meaning: "Aku memohon ampun kepada Allah Yang Maha Agung dan aku bertaubat kepada-Nya.",
  },
  {
    round: 4,
    focus: "Doa Kebaikan untuk Orang Tua & Keluarga",
    arabic: "رَبِّ اغْفِرْ لِي وَلِوَالِدَيَّ وَارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا",
    latin: "Rabbigh-firlii wa liwaalidayya warhamhumaa kamaa rabbayaanii shaghiiraa",
    meaning: "Ya Tuhanku, ampunilah aku dan kedua orang tuaku serta sayangilah mereka berdua.",
  },
  {
    round: 5,
    focus: "Memohon Kesehatan, Keselamatan & Husnul Khatimah",
    arabic: "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ",
    latin: "Allaahumma innii as-alukal 'afwa wal 'aafiyata fid-dunyaa wal aakhirah",
    meaning: "Ya Allah, aku memohon kepada-Mu ampunan dan keselamatan di dunia dan akhirat.",
  },
  {
    round: 6,
    focus: "Shalawat kepada Nabi Muhammad ﷺ",
    arabic: "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ",
    latin: "Allaahumma shalli wa sallim 'alaa nabiyyinaa Muhammad",
    meaning: "Ya Allah, limpahkanlah shalawat dan salam kepada Nabi kami Muhammad.",
  },
  {
    round: 7,
    focus: "Putaran Terakhir — Doa Sapu Jagat & Syukur",
    arabic: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",
    latin: "Rabbanaa aatinaa fid-dunyaa hasanatan wa fil-aakhirati hasanatan wa qinaa 'adzaaban-naar",
    meaning: "Ya Tuhan kami, berilah kami kebaikan di dunia dan akhirat, dan lindungilah kami dari siksa neraka.",
  },
];

export interface ChecklistItem {
  id: string;
  label: string;
  category: "Dokumen" | "Pakaian & Ihram" | "Kesehatan" | "Elektronik & Bantu";
  gender: "all" | "pria" | "wanita";
}

export const PACKING_CHECKLIST: ChecklistItem[] = [
  { id: "doc-1", label: "Paspor asli & fotokopi/scan di HP", category: "Dokumen", gender: "all" },
  { id: "doc-2", label: "Visa Haji/Umroh, tiket pesawat & kartu vaksin meningitis", category: "Dokumen", gender: "all" },
  { id: "doc-3", label: "Kartu Identitas Rombongan & alamat hotel Makkah/Madinah", category: "Dokumen", gender: "all" },
  { id: "doc-4", label: "Uang tunai Riyal (SAR) pecahan kecil & kartu debit aktif luar negeri", category: "Dokumen", gender: "all" },
  { id: "pak-1", label: "2 set kain Ihram + sabuk ihram tanpa jahitan", category: "Pakaian & Ihram", gender: "pria" },
  { id: "pak-2", label: "Sandal terbuka tidak menutup mata kaki (untuk Ihram)", category: "Pakaian & Ihram", gender: "pria" },
  { id: "pak-3", label: "Mukena/pakaian ihram putih/gelap longgar + kaos kaki tebal", category: "Pakaian & Ihram", gender: "wanita" },
  { id: "pak-4", label: "Baju harian bahan katun adem & jaket tipis (untuk AC/malam)", category: "Pakaian & Ihram", gender: "all" },
  { id: "pak-5", label: "Tas sandal serut + tas selempang kecil untuk ke masjid", category: "Pakaian & Ihram", gender: "all" },
  { id: "kes-1", label: "Obat pribadi rutin (darah tinggi/diabetes/jantung) + resep dokter", category: "Kesehatan", gender: "all" },
  { id: "kes-2", label: "Obat flu, batuk, demam, diare, minyak kayu putih & koyo/balsam", category: "Kesehatan", gender: "all" },
  { id: "kes-3", label: "Lip balm, pelembap kulit & sabun TANPA pewangi (saat Ihram)", category: "Kesehatan", gender: "all" },
  { id: "kes-4", label: "Masker medis, botol semprot wajah & kacamata hitam", category: "Kesehatan", gender: "all" },
  { id: "elk-1", label: "Powerbank + kabel charger + adapter colokan kaki 3 (UK/Saudi)", category: "Elektronik & Bantu", gender: "all" },
  { id: "elk-2", label: "Gunting kecil lipat (untuk Tahallul, taruh di bagasi tercatat!)", category: "Elektronik & Bantu", gender: "all" },
  { id: "elk-3", label: "Payung lipat kecil & botol minum isi ulang (untuk air Zamzam)", category: "Elektronik & Bantu", gender: "all" },
];

export interface MiqatLocation {
  id: string;
  name: string;
  arabicName: string;
  distanceToMakkahKm: number;
  usedBy: string;
  note: string;
  lat: number;
  lng: number;
}

export const MIQAT_LOCATIONS: MiqatLocation[] = [
  {
    id: "bir-ali",
    name: "Dzulhulaifah (Bir Ali / Abyar Ali)",
    arabicName: "ذو الحليفة (أبيار علي)",
    distanceToMakkahKm: 450,
    usedBy: "Jamaah dari arah Madinah (termasuk Jamaah Indonesia Gelombang 1)",
    note: "Miqat terjauh dari Makkah (± 11 km dari Masjid Nabawi). Terdapat masjid besar & area mandi ihram lengkap.",
    lat: 24.4136,
    lng: 39.5436,
  },
  {
    id: "yalamlam",
    name: "Yalamlam (As-Sa'diyah)",
    arabicName: "يلملم (السعدية)",
    distanceToMakkahKm: 92,
    usedBy: "Jamaah dari arah Yaman & jalur penerbangan selatan Indonesia/Asia Tenggara",
    note: "Jika terbang langsung ke Jeddah, pilot biasanya mengumumkan 15–30 menit sebelum sejajar Yalamlam/Qarnul Manazil untuk berniat ihram di pesawat.",
    lat: 20.517,
    lng: 39.873,
  },
  {
    id: "qarnul-manazil",
    name: "Qarnul Manazil (As-Sail Al-Kabir)",
    arabicName: "قرن المنازل (السيل الكبير)",
    distanceToMakkahKm: 75,
    usedBy: "Jamaah dari arah Najd, Riyadh, Taif & sebagian besar penerbangan Indonesia → Jeddah",
    note: "Salah satu titik sejajar paling umum bagi penerbangan dari Jakarta/Surabaya yang mendarat di Bandara King Abdulaziz Jeddah.",
    lat: 21.6333,
    lng: 40.4278,
  },
  {
    id: "juhfah",
    name: "Al-Juhfah (Rabigh)",
    arabicName: "الجحفة (رابغ)",
    distanceToMakkahKm: 183,
    usedBy: "Jamaah dari arah Syam, Mesir, Maroko & Eropa/Barat",
    note: "Kini jamaah biasa mengambil ihram dari wilayah Rabigh yang berada tepat sebelum Al-Juhfah.",
    lat: 22.7072,
    lng: 39.1467,
  },
  {
    id: "dzat-irq",
    name: "Dzat Irq",
    arabicName: "ذات عرق",
    distanceToMakkahKm: 94,
    usedBy: "Jamaah dari arah Irak dan wilayah timur laut",
    note: "Terletak di sebelah timur laut Makkah.",
    lat: 21.9306,
    lng: 40.4275,
  },
  {
    id: "tanim",
    name: "Masjid Aisyah (Tan'im) — Khusus Umroh dari Makkah",
    arabicName: "التنعيم (مسجد السيدة عائشة)",
    distanceToMakkahKm: 7.5,
    usedBy: "Jamaah yang sudah berada di dalam kota Makkah dan ingin melaksanakan Umroh sunnah lagi",
    note: "Batas Tanah Halal terdekat dari Masjidil Haram.",
    lat: 21.4694,
    lng: 39.8005,
  },
];

export interface DamCaseItem {
  id: string;
  category: "Dam Tamattu'/Qiran" | "Pelanggaran Ringan (Fidyah Adza)" | "Meninggalkan Wajib Haji" | "Pelanggaran Berat";
  title: string;
  penaltySummary: string;
  options: string[];
  note: string;
}

export const DAM_FIDYAH_CASES: DamCaseItem[] = [
  {
    id: "tamattu",
    category: "Dam Tamattu'/Qiran",
    title: "Melaksanakan Haji Tamattu' atau Qiran (Dam Nusuk)",
    penaltySummary: "Wajib menyembelih 1 ekor kambing (Hadyu) atau 1/7 unta/sapi.",
    options: [
      "Utama: Menyembelih 1 ekor kambing/domba melalui saluran resmi (mis. Adahi / bank resmi Saudi).",
      "Jika benar-benar tidak mampu membeli hewan: Puasa 10 hari (3 hari saat di Tanah Suci pada masa haji + 7 hari setelah pulang ke tanah air).",
    ],
    note: "Ini bukan karena dosa/pelanggaran, melainkan bentuk syukur atas kemudahan menggabungkan Umroh dan Haji.",
  },
  {
    id: "fidyah-adza",
    category: "Pelanggaran Ringan (Fidyah Adza)",
    title: "Memakai parfum, pakaian berjahit (pria), menutup kepala, memotong kuku/rambut saat Ihram dengan sengaja/uzur",
    penaltySummary: "Fidyah Takhyir (boleh memilih salah satu dari 3 pilihan).",
    options: [
      "Pilihan 1: Berpuasa selama 3 hari.",
      "Pilihan 2: Memberi makan 6 orang fakir miskin di Tanah Haram (masing-masing ± setengah sha' / ± 1,5 kg makanan pokok atau paket makanan siap santap).",
      "Pilihan 3: Menyembelih 1 ekor kambing dan dibagikan ke fakir miskin Makkah.",
    ],
    note: "Jika dilakukan karena benar-benar LUPA atau tidak tahu hukumnya, mayoritas ulama (pendapat kuat) menyatakan tidak terkena dam — segera lepaskan/hentikan saat ingat.",
  },
  {
    id: "wajib-haji",
    category: "Meninggalkan Wajib Haji",
    title: "Melewati Miqat tanpa berniat Ihram, meninggalkan Mabit Muzdalifah/Mina, atau tidak melontar Jumrah tanpa uzur",
    penaltySummary: "Wajib membayar Dam (menyembelih 1 ekor kambing di Tanah Haram).",
    options: [
      "Menyembelih 1 ekor kambing untuk fakir miskin Tanah Haram Makkah.",
      "Jika tidak mampu: Puasa 10 hari (3 hari di Tanah Suci + 7 hari di tanah air).",
    ],
    note: "Ibadah Haji tetap sah selama Rukun Haji (Ihram, Wukuf, Tawaf Ifadhah, Sa'i, Tahallul) terpenuhi, namun wajib disempurnakan dengan Dam ini.",
  },
  {
    id: "berburu",
    category: "Pelanggaran Berat",
    title: "Membunuh hewan buruan darat saat Ihram",
    penaltySummary: "Dam Jaza' — mengganti hewan ternak yang sebanding (atau taksiran makanan/puasa).",
    options: [
      "Menyembelih hewan ternak yang sebanding dengan buruan tersebut, ATAU",
      "Menaksir nilainya untuk dibelikan makanan bagi fakir miskin, ATAU",
      "Berpuasa 1 hari untuk setiap 1 mud makanan yang ditaksir.",
    ],
    note: "Kecuali hewan berbahaya (kalajengking, ular, tikus, anjing galak) yang memang dibolehkan dibunuh.",
  },
];
