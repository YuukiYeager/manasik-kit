export interface DzikirItem {
  id: string;
  time: "pagi-petang" | "pagi" | "petang" | "sholat";
  title: string;
  repeat: number;
  arabic: string;
  latin: string;
  translation: string;
}

export const DZIKIR_PAGI_PETANG: DzikirItem[] = [
  {
    id: "dz-kursi",
    time: "pagi-petang",
    title: "Ayat Kursi (QS. Al-Baqarah: 255)",
    repeat: 1,
    arabic:
      "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ",
    latin:
      "Allaahu laa ilaaha illaa huwal hayyul qayyuum, laa ta'khudzuhu sinatuw wa laa nauum, lahu maa fis-samaawaati wa maa fil ardh...",
    translation:
      "Allah, tidak ada Tuhan melainkan Dia Yang Hidup kekal lagi terus menerus mengurus makhluk-Nya; tidak mengantuk dan tidak tidur... (Penjaga diri hingga pagi/petang).",
  },
  {
    id: "dz-3qul",
    time: "pagi-petang",
    title: "Al-Ikhlas, Al-Falaq & An-Nas (3 Qul)",
    repeat: 3,
    arabic:
      "قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ",
    latin:
      "Bacalah QS. Al-Ikhlas 3x, QS. Al-Falaq 3x, dan QS. An-Nas 3x (cukup sebagai pelindung dari segala keburukan).",
    translation:
      "Katakanlah: Dialah Allah Yang Maha Esa. Allah tempat bergantung segala sesuatu. Dia tidak beranak dan tidak diperanakkan...",
  },
  {
    id: "dz-asbahna",
    time: "pagi",
    title: "Dzikir Masuk Waktu Pagi (Ashbahnaa)",
    repeat: 1,
    arabic:
      "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
    latin:
      "Ashbahnaa wa ashbahal mulku lillaahi, walhamdulillaahi, laa ilaaha illallaahu wahdahu laa syariika lah, lahul mulku wa lahul hamdu wa huwa 'alaa kulli syai-in qadiir.",
    translation:
      "Kami telah memasuki waktu pagi dan kerajaan hanya milik Allah, segala puji bagi Allah. Tiada Tuhan selain Allah Yang Maha Esa...",
  },
  {
    id: "dz-amsaina",
    time: "petang",
    title: "Dzikir Masuk Waktu Petang (Amsainaa)",
    repeat: 1,
    arabic:
      "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
    latin:
      "Amsainaa wa amsal mulku lillaahi, walhamdulillaahi, laa ilaaha illallaahu wahdahu laa syariika lah, lahul mulku wa lahul hamdu wa huwa 'alaa kulli syai-in qadiir.",
    translation:
      "Kami telah memasuki waktu petang dan kerajaan hanya milik Allah, segala puji bagi Allah. Tiada Tuhan selain Allah Yang Maha Esa...",
  },
  {
    id: "dz-sayyidul",
    time: "pagi-petang",
    title: "Sayyidul Istighfar",
    repeat: 1,
    arabic:
      "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ",
    latin:
      "Allaahumma anta rabbii laa ilaaha illaa anta, khalaqtanii wa anaa 'abduka, wa anaa 'alaa 'ahdika wa wa'dika mastatha'tu, a'uudzu bika min syarri maa shana'tu, abuu-u laka bini'matika 'alayya wa abuu-u bidzanbii faghfirlii fa-innahu laa yaghfirudz-dzunuuba illaa anta.",
    translation:
      "Ya Allah, Engkaulah Tuhanku, tiada Tuhan selain Engkau. Engkau menciptakanku dan aku adalah hamba-Mu... ampunilah aku, sungguh tiada yang mengampuni dosa selain Engkau.",
  },
  {
    id: "dz-keselamatan",
    time: "pagi-petang",
    title: "Doa Perlindungan dari Bahaya & Penyakit",
    repeat: 3,
    arabic:
      "بِسْمِ اللهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ",
    latin:
      "Bismillaahil-ladzii laa yadhurru ma'asmihi syai-un fil ardhi wa laa fis-samaa-i wa huwas-samii'ul 'aliim.",
    translation:
      "Dengan nama Allah yang bersama nama-Nya tidak ada sesuatu pun di bumi maupun di langit yang dapat membahayakan, dan Dia Maha Mendengar lagi Maha Mengetahui.",
  },
  {
    id: "dz-afiyah",
    time: "pagi-petang",
    title: "Doa Kesehatan Badan & Pendengaran",
    repeat: 3,
    arabic:
      "اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَهَ إِلَّا أَنْتَ",
    latin:
      "Allaahumma 'aafinii fii badanii, Allaahumma 'aafinii fii sam'ii, Allaahumma 'aafinii fii basharii, laa ilaaha illaa anta.",
    translation:
      "Ya Allah, sehatkanlah badanku, sehatkanlah pendengaranku, sehatkanlah penglihatanku. Tiada Tuhan yang berhak disembah selain Engkau.",
  },
  {
    id: "dz-radhitu",
    time: "pagi-petang",
    title: "Ridha Allah, Islam & Nabi Muhammad ﷺ",
    repeat: 3,
    arabic:
      "رَضِيتُ بِاللهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا",
    latin:
      "Radhiitu billaahi rabbaa, wa bil-Islaami diinaa, wa bi-Muhammadin shallallaahu 'alaihi wa sallama nabiyyaa.",
    translation:
      "Aku ridha Allah sebagai Tuhanku, Islam sebagai agamaku, dan Muhammad ﷺ sebagai Nabiku.",
  },
  {
    id: "dz-hasbi",
    time: "pagi-petang",
    title: "Hasbiyallaah (Pencukup Urusan Dunia & Akhirat)",
    repeat: 7,
    arabic:
      "حَسْبِيَ اللهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ",
    latin:
      "Hasbiyallaahu laa ilaaha illaa huwa 'alaihi tawakkaltu wa huwa rabbul 'arsyil 'azhiim.",
    translation:
      "Cukuplah Allah bagiku, tidak ada Tuhan selain Dia. Hanya kepada-Nya aku bertawakal, dan Dia adalah Tuhan Pemilik 'Arsy yang agung.",
  },
  {
    id: "dz-tasbih",
    time: "pagi-petang",
    title: "Tasbih & Tahmid 100x",
    repeat: 100,
    arabic: "سُبْحَانَ اللهِ وَبِحَمْدِهِ",
    latin: "Subhaanallaahi wa bihamdih",
    translation: "Mahasuci Allah dan segala puji bagi-Nya.",
  },
  {
    id: "dz-shalawat",
    time: "pagi-petang",
    title: "Shalawat Nabi ﷺ",
    repeat: 10,
    arabic: "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ",
    latin: "Allaahumma shalli wa sallim 'alaa nabiyyinaa Muhammad",
    translation:
      "Ya Allah, limpahkanlah shalawat dan salam kepada Nabi kami Muhammad ﷺ.",
  },
];

export const DZIKIR_SETELAH_SHOLAT: DzikirItem[] = [
  {
    id: "sh-istighfar",
    time: "sholat",
    title: "1. Istighfar 3x & Doa Keselamatan",
    repeat: 3,
    arabic:
      "أَسْتَغْفِرُ اللهَ الْعَظِيمَ (٣×) — اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ",
    latin:
      "Astaghfirullaahal 'azhiim (3x). Allaahumma antas-salaam wa minkas-salaam, tabaarakta yaa dzal jalaali wal ikraam.",
    translation:
      "Aku memohon ampun kepada Allah Yang Maha Agung (3x). Ya Allah, Engkaulah Maha Pemberi keselamatan dan dari-Mu keselamatan, Mahasuci Engkau wahai Pemilik keagungan dan kemuliaan.",
  },
  {
    id: "sh-tahlil",
    time: "sholat",
    title: "2. Kalimat Tauhid & Pujian",
    repeat: 1,
    arabic:
      "لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، اللَّهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ وَلَا مُعْطِيَ لِمَا مَنَعْتَ وَلَا يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ",
    latin:
      "Laa ilaaha illallaahu wahdahu laa syariika lah, lahul mulku wa lahul hamdu wa huwa 'alaa kulli syai-in qadiir. Allaahumma laa maani'a limaa a'thaita wa laa mu'thiya limaa mana'ta wa laa yanfa'u dzal jaddi minkal jadd.",
    translation:
      "Tiada Tuhan selain Allah Yang Maha Esa... Ya Allah, tidak ada yang dapat mencegah apa yang Engkau berikan dan tidak ada yang dapat memberi apa yang Engkau cegah.",
  },
  {
    id: "sh-ainni",
    time: "sholat",
    title: "3. Doa Memohon Pertolongan Ibadah",
    repeat: 1,
    arabic: "اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ، وَشُكْرِكَ، وَحُسْنِ عِبَادَتِكَ",
    latin: "Allaahumma a'innii 'alaa dzikrika, wa syukrika, wa husni 'ibaadatik.",
    translation:
      "Ya Allah, tolonglah aku untuk selalu mengingat-Mu, bersyukur kepada-Mu, dan memperbagus ibadah kepada-Mu.",
  },
  {
    id: "sh-subhanallah",
    time: "sholat",
    title: "4. Tasbih — Subhanallah (33x)",
    repeat: 33,
    arabic: "سُبْحَانَ اللهِ",
    latin: "Subhaanallaah (33x)",
    translation: "Mahasuci Allah.",
  },
  {
    id: "sh-alhamdulillah",
    time: "sholat",
    title: "5. Tahmid — Alhamdulillah (33x)",
    repeat: 33,
    arabic: "الْحَمْدُ لِلَّهِ",
    latin: "Alhamdulillaah (33x)",
    translation: "Segala puji bagi Allah.",
  },
  {
    id: "sh-allahuakbar",
    time: "sholat",
    title: "6. Takbir — Allahu Akbar (33x)",
    repeat: 33,
    arabic: "اللهُ أَكْبَرُ",
    latin: "Allaahu Akbar (33x)",
    translation: "Allah Mahabesar.",
  },
  {
    id: "sh-genap100",
    time: "sholat",
    title: "7. Penyempurna ke-100 (Pengampun Dosa)",
    repeat: 1,
    arabic:
      "لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
    latin:
      "Laa ilaaha illallaahu wahdahu laa syariika lah, lahul mulku wa lahul hamdu wa huwa 'alaa kulli syai-in qadiir.",
    translation:
      "Barangsiapa membacanya usai sholat untuk menggenapkan 100, diampuni dosa-dosanya meski sebanyak buih di lautan (HR. Muslim).",
  },
  {
    id: "sh-kursi",
    time: "sholat",
    title: "8. Ayat Kursi & 3 Qul (Al-Ikhlas, Al-Falaq, An-Nas)",
    repeat: 1,
    arabic:
      "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ",
    latin:
      "Membaca Ayat Kursi 1x (penghalang masuk surga hanyalah kematian) lalu Al-Ikhlas, Al-Falaq, An-Nas (khusus usai Subuh & Maghrib dibaca 3x).",
    translation:
      "Allah, tidak ada Tuhan selain Dia Yang Maha Hidup lagi terus-menerus mengurus makhluk-Nya...",
  },
];

export const BUS_TRAVEL_PLAYLIST = [
  {
    id: "pl-kendaraan",
    title: "1. Doa Naik Kendaraan / Bus",
    arabic:
      "سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ",
    latin:
      "Subhaanalladzii sakh-khara lanaa haadzaa wa maa kunnaa lahu muqriniin, wa innaa ilaa rabbinaa lamunqalibuun.",
  },
  {
    id: "pl-talbiyah",
    title: "2. Bacaan Talbiyah (Menuju Makkah)",
    arabic:
      "لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ لَا شَرِيكَ لَكَ",
    latin:
      "Labbaikallaahumma labbaik, labbaika laa syariika laka labbaik, innal hamda wan-ni'mata laka wal mulk, laa syariika lak.",
  },
  {
    id: "pl-makkah",
    title: "3. Doa Masuk Kota Makkah",
    arabic:
      "اللَّهُمَّ هَذَا حَرَمُكَ وَأَمْنُكَ فَحَرِّمْ لَحْمِي وَدَمِي وَشَعْرِي وَبَشَرِي عَلَى النَّارِ",
    latin:
      "Allaahumma haadzaa haramuka wa amnuka fa harrim lahmii wa damii wa sya'rii wa basyarii 'alan-naar.",
  },
  {
    id: "pl-madinah",
    title: "4. Doa Masuk Kota Madinah",
    arabic:
      "اللَّهُمَّ هَذَا حَرَمُ رَسُولِكَ فَاجْعَلْهُ لِي وِقَايَةً مِنَ النَّارِ وَأَمَانًا مِنَ الْعَذَابِ",
    latin:
      "Allaahumma haadzaa haramu rasuulika faj'alhu lii wiqaayatan minan-naari wa amaanan minal 'adzaab.",
  },
  {
    id: "pl-shalawat",
    title: "5. Shalawat Nabi ﷺ Sepanjang Jalan",
    arabic:
      "اللَّهُمَّ صَلِّ عَلَى سَيِّدِنَا مُحَمَّدٍ وَعَلَى آلِ سَيِّدِنَا مُحَمَّدٍ",
    latin: "Allaahumma shalli 'alaa sayyidinaa Muhammad wa 'alaa aali sayyidinaa Muhammad.",
  },
];

export interface JamakQasharScenario {
  id: string;
  label: string;
  ruling: string;
  rakaatSummary: string;
  howTo: string[];
}

export const JAMAK_QASHAR_WIZARD: JamakQasharScenario[] = [
  {
    id: "jq-pesawat",
    label: "Di Pesawat / Bus Jarak Jauh (> 82 km)",
    ruling: "BOLEH Jamak (Taqdim/Ta'khir) & Qashar",
    rakaatSummary: "Dzuhur 2 + Ashar 2 • Maghrib 3 + Isya 2 • Subuh tetap 2",
    howTo: [
      "Tentukan apakah mau Jamak Taqdim (dikerjakan di waktu sholat pertama) atau Jamak Ta'khir (ditunda ke waktu sholat kedua setelah mendarat).",
      "Jika di kursi pesawat, menghadap kiblat saat takbiratul ihram (cek peta layar pesawat), rukuk & sujud dengan isyarat menunduk.",
      "Subuh (2 rakaat) dan Maghrib (3 rakaat) TIDAK diqashar; hanya Dzuhur, Ashar, dan Isya yang diringkas jadi 2 rakaat.",
    ],
  },
  {
    id: "jq-transit",
    label: "Transit di Bandara (Jeddah / Doha / Dubai / Singapura)",
    ruling: "BOLEH Jamak & Qashar di Musholla Bandara",
    rakaatSummary: "Dzuhur 2 + Ashar 2 atau Maghrib 3 + Isya 2",
    howTo: [
      "Manfaatkan musholla bandara saat transit agar bisa sholat berdiri sempurna menghadap kiblat.",
      "Jika waktu boarding mepet sebelum masuk waktu Ashar/Isya, kerjakan secara Jamak Taqdim + Qashar sebelum naik pesawat.",
      "Lakukan 2 rakaat salam, langsung iqamah/berdiri lagi 2 rakaat salam tanpa sholat sunnah rawatib di antara keduanya.",
    ],
  },
  {
    id: "jq-hotel-lama",
    label: "Sudah Tiba di Hotel Makkah / Madinah (Menginap > 4 Hari)",
    ruling: "SHOLAT SEMPURNA (Itmam — Tidak Qashar / Jamak)",
    rakaatSummary: "Dzuhur 4 • Ashar 4 • Maghrib 3 • Isya 4 • Subuh 2",
    howTo: [
      "Menurut mayoritas ulama (Syafi'iyah & jumhur), jika sudah berniat tinggal lebih dari 4 hari (tidak termasuk hari datang & pulang), status safar selesai sehingga sholat dikerjakan sempurna.",
      "Jika ikut berjamaah di belakang Imam Masjidil Haram / Masjid Nabawi, jamaah WAJIB mengikuti imam (4 rakaat sempurna) walau masih berstatus musafir.",
    ],
  },
  {
    id: "jq-arafah-muzdalifah",
    label: "Saat Wukuf di Arafah & Mabit di Muzdalifah (Haji)",
    ruling: "SUNNAH Jamak & Qashar (Mengikuti Sunnah Nabi ﷺ)",
    rakaatSummary: "Arafah: Dzuhur 2 + Ashar 2 (Taqdim) • Muzdalifah: Maghrib 3 + Isya 2 (Ta'khir)",
    howTo: [
      "Di Padang Arafah (9 Dzulhijjah): sholat Dzuhur (2) dan Ashar (2) digabung di waktu Dzuhur (Jamak Taqdim + Qashar) dengan 1 adzan 2 iqamah.",
      "Di Muzdalifah (malam 10 Dzulhijjah): sholat Maghrib (3) dan Isya (2) digabung saat tiba di Muzdalifah (Jamak Ta'khir + Qashar).",
      "Di Mina (8, 10–13 Dzulhijjah): sholat 4 rakaat diqashar jadi 2 rakaat di waktunya masing-masing (tanpa jamak).",
    ],
  },
];

export const SHOLAT_JENAZAH_STEPS = [
  {
    takbir: "Takbir ke-1",
    title: "Membaca Surat Al-Fatihah",
    arabic: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ ...",
    latin: "Membaca Surat Al-Fatihah secara sirr (pelan) sampai selesai.",
    note: "Jika imam langsung mengangkat tangan usai sholat fardhu, dengarkan panggilan Muadzin: 'Ash-shalaatu 'alal amwaat' (banyak jenazah), 'al-mayyit' (laki-laki), 'al-mayyitah' (perempuan), atau 'ath-thifl' (anak-anak).",
  },
  {
    takbir: "Takbir ke-2",
    title: "Membaca Shalawat Ibrahimiyah",
    arabic:
      "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ",
    latin:
      "Allaahumma shalli 'alaa Muhammad wa 'alaa aali Muhammad, kamaa shallaita 'alaa Ibraahiim wa 'alaa aali Ibraahiim innaka hamiidum majiid...",
    note: "Sama seperti bacaan shalawat pada tasyahud akhir sholat.",
  },
  {
    takbir: "Takbir ke-3",
    title: "Doa Khusus untuk Jenazah",
    arabic:
      "اللَّهُمَّ اغْفِرْ لَهُمْ وَارْحَمْهُمْ وَعَافِهِمْ وَاعْفُ عَنْهُمْ (للأموات) • لَهُ (laki-laki) • لَهَا (perempuan)",
    latin:
      "Allaahummagh-fir lahum warhamhum wa 'aafihim wa'fu 'anhum (untuk banyak jenazah). Ganti 'hum' jadi 'hu' (1 laki-laki) atau 'haa' (1 perempuan).",
    note: "Untuk anak-anak: 'Allaahummaj-'alhu lanaa farathan wa salafan wa ajraa' (Ya Allah, jadikanlah ia pembuka jalan dan pahala bagi kedua orang tuanya).",
  },
  {
    takbir: "Takbir ke-4",
    title: "Doa Singkat lalu Salam",
    arabic:
      "اللَّهُمَّ لَا تَحْرِمْنَا أَجْرَهُمْ وَلَا تَفْتِنَّا بَعْدَهُمْ وَاغْفِرْ لَنَا وَلَهُمْ — السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللهِ",
    latin:
      "Allaahumma laa tahrimnaa ajrahum wa laa taftinnaa ba'dahum waghfir lanaa wa lahum — lalu salam ke kanan (dan kiri).",
    note: "Di Masjidil Haram & Masjid Nabawi, imam biasanya hanya mengucapkan 1 kali salam ke kanan.",
  },
];

export const MUSAFIR_AIRPLANE_GUIDE = [
  {
    title: "1. Aturan Jamak & Qashar Musafir",
    points: [
      "Qashar: Meringkas sholat 4 rakaat (Dzuhur, Ashar, Isya) menjadi 2 rakaat. Subuh (2) dan Maghrib (3) tetap tidak diqashar.",
      "Jamak Taqdim: Menggabungkan Dzuhur + Ashar di waktu Dzuhur, atau Maghrib + Isya di waktu Maghrib.",
      "Jamak Ta'khir: Menggabungkan di waktu sholat kedua (mis. saat masih di pesawat/bus).",
      "Selama di Makkah/Madinah jika bermukim lebih dari 4 hari (pendapat jumhur), sholat disempurnakan seperti biasa (apalagi berjamaah di Masjidil Haram & Nabawi).",
    ],
  },
  {
    title: "2. Cara Tayamum di Kursi Pesawat",
    points: [
      "Boleh berwudhu ringan di toilet pesawat (usahakan tidak membasahi lantai), atau bertayamum jika air terbatas / antrean panjang / kondisi lansia sulit berdiri.",
      "Tepukkan kedua telapak tangan sekali ke sandaran kursi depan atau dinding kabin yang bersih.",
      "Usapkan kedua telapak tangan ke seluruh wajah sekali, lalu usapkan punggung telapak tangan kanan dan kiri.",
    ],
  },
  {
    title: "3. Tata Cara Sholat di Pesawat",
    points: [
      "Sholatlah sambil duduk di kursi jika tidak ada ruang berdiri/musholla pesawat dan lampu sabuk pengaman menyala.",
      "Usahakan menghadap arah kiblat saat takbiratul ihram (lihat layar peta penerbangan ke arah Makkah); jika pesawat berbelok, tetap lanjutkan sholat.",
      "Rukuk dengan menundukkan badan sedikit, dan sujud dengan menundukkan badan lebih rendah daripada rukuk.",
    ],
  },
];

export const RAUDHAH_BAQI_GUIDE = {
  raudhahTips: [
    "Wajib memiliki izin masuk (Tasreh) melalui aplikasi Nusuk atau jadwal rombongan resmi travel.",
    "Datanglah 30–45 menit sebelum jam di izin Nusuk ke titik kumpul pelataran selatan/timur sesuai petunjuk petugas.",
    "Fokuskan waktu yang singkat (biasanya 10–15 menit) untuk sholat sunnah 2 rakaat dan berdoa khusyuk; hindari sibuk berfoto atau mendorong jamaah lain.",
    "Diperbolehkan membawa tas kecil & HP dalam mode senyap.",
  ],
  baqiGreeting: {
    arabic:
      "السَّلَامُ عَلَيْكُمْ دَارَ قَوْمٍ مُؤْمِنِينَ، وَإِنَّا إِنْ شَاءَ اللهُ بِكُمْ لَاحِقُونَ، اللَّهُمَّ اغْفِرْ لِأَهْلِ بَقِيعِ الْغَرْقَدِ",
    latin:
      "Assalaamu 'alaikum daara qaumin mu'miniin, wa innaa insyaa Allaahu bikum laahiquun. Allaahummagh-fir li-ahli Baqii'il Gharqad.",
    meaning:
      "Keselamatan atas kalian wahai penghuni negeri kaum mukminin, dan kami insya Allah akan menyusul kalian. Ya Allah, ampunilah penghuni pemakaman Baqi' Al-Gharqad.",
  },
};

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const MANASIK_QUIZ: QuizQuestion[] = [
  {
    id: "q1",
    question: "Urutan Rukun Umroh yang benar adalah...",
    options: [
      "Ihram/Niat → Tawaf → Sa'i → Tahallul",
      "Tawaf → Ihram → Sa'i → Tahallul",
      "Sa'i → Tawaf → Ihram → Tahallul",
      "Ihram → Sa'i → Tawaf → Wukuf",
    ],
    correctIndex: 0,
    explanation:
      "Rukun Umroh berurutan: Ihram (niat dari Miqat), Tawaf 7 putaran, Sa'i 7 lintasan, Tahallul (potong rambut), dan Tertib.",
  },
  {
    id: "q2",
    question:
      "Saat melakukan Tawaf mengelilingi Ka'bah, posisi Ka'bah harus berada di sebelah...",
    options: ["Kanan kita", "Kiri kita", "Depan kita", "Belakang kita"],
    correctIndex: 1,
    explanation:
      "Tawaf dilakukan berlawanan arah jarum jam dengan posisi Ka'bah selalu berada di sebelah KIRI tubuh kita.",
  },
  {
    id: "q3",
    question:
      "Dalam ibadah Sa'i (7 lintasan), perjalanan dimulai dari bukit apa dan berakhir di bukit apa?",
    options: [
      "Dimulai Marwah, berakhir Shafa",
      "Dimulai Shafa, berakhir Shafa",
      "Dimulai Shafa, berakhir Marwah",
      "Bebas dari mana saja",
    ],
    correctIndex: 2,
    explanation:
      "Sa'i dimulai dari Bukit Shafa (hitungan 1 menuju Marwah) dan berakhir di Bukit Marwah pada hitungan ke-7.",
  },
  {
    id: "q4",
    question:
      "Manakah yang TERMASUK larangan khusus bagi jamaah WANITA saat sedang Ihram?",
    options: [
      "Memakai sandal tertutup",
      "Memakai pakaian berjahit",
      "Memakai cadar/niqab dan sarung tangan",
      "Memakai jilbab menutup kepala",
    ],
    correctIndex: 2,
    explanation:
      "Wanita boleh memakai pakaian berjahit biasa yang menutup aurat, namun dilarang memakai cadar (niqab) dan sarung tangan saat Ihram.",
  },
  {
    id: "q5",
    question:
      "Puncak ibadah Haji yang wajib dihadiri pada tanggal 9 Dzulhijjah adalah...",
    options: [
      "Mabit di Mina",
      "Wukuf di Padang Arafah",
      "Tawaf Wada'",
      "Lempar Jumrah Ula",
    ],
    correctIndex: 1,
    explanation:
      "Rasulullah ﷺ bersabda 'Al-Hajju Arafah' (Haji adalah Wukuf di Arafah) pada 9 Dzulhijjah mulai tergelincir matahari.",
  },
  {
    id: "q6",
    question:
      "Jamaah Indonesia gelombang 1 yang berangkat dari Madinah menuju Makkah mengambil Miqat di...",
    options: [
      "Tan'im",
      "Yalamlam",
      "Dzulhulaifah (Bir Ali)",
      "Dzat Irq",
    ],
    correctIndex: 2,
    explanation:
      "Bir Ali (Dzulhulaifah) adalah Miqat bagi penduduk Madinah dan jamaah yang datang dari arah Madinah.",
  },
  {
    id: "q7",
    question:
      "Doa yang paling dianjurkan dibaca antara Rukun Yamani dan Hajar Aswad di setiap putaran Tawaf adalah...",
    options: [
      "Talbiyah",
      "Rabbanaa aatinaa fid-dunyaa hasanah (Doa Sapu Jagat)",
      "Doa Qunut",
      "Doa Masuk Masjid",
    ],
    correctIndex: 1,
    explanation:
      "Rasulullah ﷺ mencontohkan membaca doa Sapu Jagat (QS. Al-Baqarah: 201) setiap melintas antara Rukun Yamani dan Hajar Aswad.",
  },
  {
    id: "q8",
    question:
      "Jika seseorang tidak sengaja/LUPA memakai parfum atau menutup kepala saat Ihram, apa yang harus dilakukan?",
    options: [
      "Langsung batal umrohnya dan harus pulang",
      "Segera bersihkan/lepaskan saat ingat, dan menurut pendapat kuat tidak terkena dam",
      "Harus mengulang tawaf dari awal",
      "Wajib menyembelih 1 ekor unta",
    ],
    correctIndex: 1,
    explanation:
      "Jika benar-benar lupa atau tidak tahu, segera hentikan/lepaskan larangan tersebut saat ingat; tidak berdosa dan menurut pendapat kuat tidak wajib membayar dam.",
  },
];
