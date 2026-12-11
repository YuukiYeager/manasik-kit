export interface ZiarahPlace {
  id: string;
  region: "Wali Songo & Nusantara" | "Umroh Plus (Turki / Aqsha / Mesir)";
  name: string;
  location: string;
  highlight: string;
  description: string;
  tips: string;
  lat: number;
  lng: number;
}

export const ZIARAH_PLACES: ZiarahPlace[] = [
  {
    id: "ws-sunan-ampel",
    region: "Wali Songo & Nusantara",
    name: "Masjid & Makam Sunan Ampel",
    location: "Surabaya, Jawa Timur",
    highlight: "Salah satu pusat dakwah tertua Wali Songo & Kampung Arab Ampel",
    description:
      "Kompleks ziarah Raden Rahmat (Sunan Ampel) dengan masjid bersejarah abad ke-15 dan kawasan kuliner/oleh-oleh khas Timur Tengah.",
    tips: "Datang di pagi hari atau di luar malam Jumat jika ingin suasana lebih tenang.",
    lat: -7.2297,
    lng: 112.7426,
  },
  {
    id: "ws-sunan-demak",
    region: "Wali Songo & Nusantara",
    name: "Masjid Agung Demak & Makam Sunan Kalijaga (Kadilangu)",
    location: "Demak, Jawa Tengah",
    highlight: "Masjid tertua di Pulau Jawa saksi sejarah Kesultanan Demak",
    description:
      "Masjid dengan Saka Tatal legendaris yang berjarak ± 2 km dari kompleks makam Sunan Kalijaga di Kadilangu.",
    tips: "Kunjungi Museum Masjid Agung Demak di sebelah masjid untuk melihat peninggalan sejarah.",
    lat: -6.8946,
    lng: 110.6373,
  },
  {
    id: "ws-sunan-kudus",
    region: "Wali Songo & Nusantara",
    name: "Menara Kudus & Makam Sunan Kudus",
    location: "Kudus, Jawa Tengah",
    highlight: "Akulturasi arsitektur Islam–Jawa yang unik sejak 1549 M",
    description:
      "Masjid Al-Aqsha Menara Kudus dan makam Ja'far Shadiq (Sunan Kudus) yang terkenal dengan toleransi budayanya.",
    tips: "Gunakan angkutan becak/ojek wisata resmi dari terminal parkir Bakalan Krapyak.",
    lat: -6.8042,
    lng: 110.8329,
  },
  {
    id: "ws-sunan-gunung-jati",
    region: "Wali Songo & Nusantara",
    name: "Kompleks Makam Sunan Gunung Jati",
    location: "Cirebon, Jawa Barat",
    highlight: "Pendiri Kesultanan Cirebon & penyebar Islam di Jawa Barat",
    description:
      "Kompleks ziarah Syarif Hidayatullah (Sunan Gunung Jati) di Gunung Sembung dengan arsitektur gerbang berlapis dan keramik kuno.",
    tips: "Siapkan uang pecahan kecil untuk sedekah/kotak amal resmi dan jaga ketertiban antrean.",
    lat: -6.6708,
    lng: 108.5403,
  },
  {
    id: "ws-istiqlal",
    region: "Wali Songo & Nusantara",
    name: "Masjid Istiqlal Jakarta",
    location: "Jakarta Pusat, DKI Jakarta",
    highlight: "Masjid terbesar di Asia Tenggara & ikon persatuan Indonesia",
    description:
      "Destinasi wisata religi utama di ibu kota yang nyaman untuk sholat, iktikaf, dan manasik rombongan sebelum keberangkatan dari Bandara Soekarno-Hatta.",
    tips: "Tersedia layanan tur edukasi resmi gratis di area lobi utama.",
    lat: -6.1702,
    lng: 106.8314,
  },
  {
    id: "plus-aqsha",
    region: "Umroh Plus (Turki / Aqsha / Mesir)",
    name: "Masjidil Aqsha & Kubah Shakhrah (Dome of the Rock)",
    location: "Yerusalem / Al-Quds",
    highlight: "Kiblat pertama umat Islam & lokasi Isra' Mi'raj Rasulullah ﷺ",
    description:
      "Salah satu dari 3 masjid utama yang dianjurkan untuk dikunjungi dalam hadits shahih (bersama Masjidil Haram & Masjid Nabawi).",
    tips: "Pastikan visa & dokumen rombongan diurus lewat biro perjalanan resmi berpengalaman.",
    lat: 31.7761,
    lng: 35.2358,
  },
  {
    id: "plus-hagia-sophia",
    region: "Umroh Plus (Turki / Aqsha / Mesir)",
    name: "Masjid Agung Hagia Sophia & Blue Mosque (Sultanahmet)",
    location: "Istanbul, Turki",
    highlight: "Destinasi terpopuler program Umroh Plus Turki",
    description:
      "Dua masjid ikonik peninggalan Kekhalifahan Utsmaniyah yang berdampingan di pusat sejarah Istanbul, dekat makam sahabat Abu Ayyub Al-Anshari RA.",
    tips: "Bawa jaket hangat jika berkunjung antara November–Maret (suhu bisa di bawah 10°C).",
    lat: 41.0086,
    lng: 28.9802,
  },
  {
    id: "plus-al-azhar",
    region: "Umroh Plus (Turki / Aqsha / Mesir)",
    name: "Masjid & Universitas Al-Azhar Kairo",
    location: "Kairo, Mesir",
    highlight: "Pusat keilmuan Islam tertua di dunia & dekat Makam Imam Syafi'i",
    description:
      "Masjid bersejarah pusat pendidikan ribuan pelajar Indonesia di Mesir, dekat pasar Khan El-Khalili dan makam Imam Syafi'i RA.",
    tips: "Sepakati harga di pasar Khan El-Khalili dan selalu berjalan bersama rombongan.",
    lat: 30.0459,
    lng: 31.2627,
  },
];

export const ZIARAH_KUBUR_GUIDE = {
  etiquette: [
    "Dalam keadaan suci (dianjurkan berwudhu) & berpakaian sopan menutup aurat.",
    "Mengucapkan salam ziarah kubur ketika memasuki area pemakaman.",
    "Menghadap kiblat saat mendoakan ahli kubur (memohonkan ampunan dan rahmat Allah bagi mereka).",
    "Tidak duduk, menginjak, atau melangkahi bagian atas pusara makam.",
    "Mengingat kematian dan kehidupan akhirat untuk melembutkan hati.",
  ],
  salamArabic:
    "السَّلَامُ عَلَيْكُمْ أَهْلَ الدِّيَارِ مِنَ الْمُؤْمِنِينَ وَالْمُسْلِمِينَ، وَإِنَّا إِنْ شَاءَ اللهُ بِكُمْ لَلَاحِقُونَ، نَسْأَلُ اللهَ لَنَا وَلَكُمُ الْعَافِيَةَ",
  salamLatin:
    "Assalaamu 'alaikum ahlad-diyaari minal mu'miniina wal muslimiin, wa innaa insyaa Allaahu bikum lalaahiquun, nas-alullaaha lanaa wa lakumul 'aafiyah.",
  salamMeaning:
    "Keselamatan semoga tercurah atas kalian penghuni kubur dari kalangan mukminin dan muslimin. Kami insya Allah akan menyusul kalian. Kami memohon kepada Allah keselamatan bagi kami dan kalian.",
  tahlilShort: [
    { label: "Istighfar (3x)", arabic: "أَسْتَغْفِرُ اللهَ الْعَظِيمَ", latin: "Astaghfirullaahal 'azhiim" },
    { label: "Al-Fatihah, Al-Ikhlas (3x), Al-Falaq, An-Nas & Ayat Kursi", arabic: "قُلْ هُوَ اللَّهُ أَحَدٌ ...", latin: "Membaca surat-surat pendek dan menghadiahkan doa kebaikan." },
    { label: "Tahlil (33x / 100x)", arabic: "لَا إِلَهَ إِلَّا اللهُ", latin: "Laa ilaaha illallaah" },
    { label: "Doa Arwah Ringkas", arabic: "اللَّهُمَّ اغْفِرْ لَهُمْ وَارْحَمْهُمْ وَعَافِهِمْ وَاعْفُ عَنْهُمْ وَأَكْرِمْ نُزُلَهُمْ وَوَسِّعْ مَدْخَلَهُمْ", latin: "Allaahummagh-fir lahum warhamhum wa 'aafihim wa'fu 'anhum wa akrim nuzulahum wa wassi' madkhalahum." },
  ],
};

export interface SelectedSurah {
  id: string;
  title: string;
  subtitle: string;
  arabic: string;
  latin: string;
  translation: string;
}

export const SELECTED_SURAHS: SelectedSurah[] = [
  {
    id: "al-fatihah",
    title: "QS. Al-Fatihah (1–7)",
    subtitle: "Pembuka Kitab & Rukun Sholat",
    arabic:
      "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ ۝ الرَّحْمَٰنِ الرَّحِيمِ ۝ مَالِكِ يَوْمِ الدِّينِ ۝ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ ۝ اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ ۝ صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ",
    latin:
      "Bismillaahir-rahmaanir-rahiim. Alhamdu lillaahi rabbil 'aalamiin. Ar-rahmaanir-rahiim. Maaliki yaumid-diin. Iyyaaka na'budu wa iyyaaka nasta'iin. Ihdinash-shiraathal mustaqiim. Shiraathal-ladziina an'amta 'alaihim ghairil maghdhuubi 'alaihim wa ladh-dhaalliin.",
    translation:
      "Dengan nama Allah Yang Maha Pengasih, Maha Penyayang. Segala puji bagi Allah Tuhan seluruh alam... Tunjukilah kami jalan yang lurus...",
  },
  {
    id: "al-baqarah-285-286",
    title: "2 Ayat Terakhir QS. Al-Baqarah (285–286)",
    subtitle: "Penjaga di Malam Hari (Dibaca Sebelum Tidur / Menunggu Isya)",
    arabic:
      "آمَنَ الرَّسُولُ بِمَا أُنزِلَ إِلَيْهِ مِن رَّبِّهِ وَالْمُؤْمِنُونَ ۚ كُلٌّ آمَنَ بِاللَّهِ وَمَلَائِكَتِهِ وَكُتُبِهِ وَرُسُلِهِ ... لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا ۚ لَهَا مَا كَسَبَتْ وَعَلَيْهَا مَا اكْتَسَبَتْ ۗ رَبَّنَا لَا تُؤَاخِذْنَا إِن نَّسِينَا أَوْ أَخْطَأْنَا ۚ رَبَّنَا وَلَا تَحْمِلْ عَلَيْنَا إِصْرًا كَمَا حَمَلْتَهُ عَلَى الَّذِينَ مِن قَبْلِنَا ۚ رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِ ۖ وَاعْفُ عَنَّا وَاغْفِرْ لَنَا وَارْحَمْنَا ۚ أَنتَ مَوْلَانَا فَانصُرْنَا عَلَى الْقَوْمِ الْكَافِرِينَ",
    latin:
      "Aamanar-rasuulu bimaa unzila ilaihi mir-rabbihii wal mu'minuun... Laa yukallifullaahu nafsan illaa wus'ahaa... Rabbanaa laa tu-aakhidznaa in nasiinaa au akhtha'naa... Wa'fu 'annaa waghfir lanaa warhamnaa anta maulaanaa fanshurnaa 'alal qaumil kaafiriin.",
    translation:
      "Allah tidak membebani seseorang melainkan sesuai dengan kesanggupannya... Ya Tuhan kami, janganlah Engkau hukum kami jika kami lupa atau bersalah... Maafkanlah kami, ampunilah kami, dan rahmatilah kami.",
  },
  {
    id: "al-kahfi-1-10",
    title: "10 Ayat Pertama QS. Al-Kahfi",
    subtitle: "Keutamaan Hari Jumat & Perlindungan dari Fitnah",
    arabic:
      "الْحَمْدُ لِلَّهِ الَّذِي أَنزَلَ عَلَىٰ عَبْدِهِ الْكِتَابَ وَلَمْ يَجْعَل لَّهُ عِوَجَا ۝ قَيِّمًا لِّيُنذِرَ بَأْسًا شَدِيدًا مِّن لَّدُنْهُ وَيُبَشِّرَ الْمُؤْمِنِينَ الَّذِينَ يَعْمَلُونَ الصَّالِحَاتِ أَنَّ لَهُمْ أَجْرًا حَسَنًا ۝ ... إِذْ أَوَى الْفِتْيَةُ إِلَى الْكَهْفِ فَقَالُوا رَبَّنَا آتِنَا مِن لَّدُنكَ رَحْمَةً وَهَيِّئْ لَنَا مِنْ أَمْرِنَا رَشَدًا",
    latin:
      "Alhamdu lillaahil-ladzii anzala 'alaa 'abdihil kitaaba wa lam yaj'al lahuu 'iwajaa... Rabbanaa aatinaa mil-ladunka rahmataw wa hayyi' lanaa min amrinaa rasyadaa.",
    translation:
      "Segala puji bagi Allah yang telah menurunkan Kitab (Al-Qur'an) kepada hamba-Nya... Ya Tuhan kami, berikanlah rahmat kepada kami dari sisi-Mu dan sempurnakanlah petunjuk yang lurus bagi kami dalam urusan kami.",
  },
  {
    id: "al-mulk-1-5",
    title: "Pembuka QS. Al-Mulk (1–5) & Doa Tidur",
    subtitle: "Penyelamat dari Siksa Kubur",
    arabic:
      "تَبَارَكَ الَّذِي بِيَدِهِ الْمُلْكُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ ۝ الَّذِي خَلَقَ الْمَوْتَ وَالْحَيَاةَ لِيَبْلُوَكُمْ أَيُّكُمْ أَحْسَنُ عَمَلًا ۚ وَهُوَ الْعَزِيزُ الْغَفُورُ",
    latin:
      "Tabaarakal-ladzii biyadihil mulku wa huwa 'alaa kulli syai-in qadiir. Alladzii khalaqal mauta wal hayaata liyabluwakum ayyukum ahsanu 'amalaa, wa huwal 'aziizul ghafuur.",
    translation:
      "Mahasuci Allah yang menguasai segala kerajaan, dan Dia Mahakuasa atas segala sesuatu. Yang menciptakan mati dan hidup untuk menguji kamu, siapa di antara kamu yang lebih baik amalnya.",
  },
  {
    id: "muawwidzat",
    title: "Al-Ikhlas, Al-Falaq & An-Nas (Al-Mu'awwidzat)",
    subtitle: "Dibaca 3x Pagi, Petang & Sebelum Tidur",
    arabic:
      "قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ ۝ قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِن شَرِّ مَا خَلَقَ ... قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ",
    latin:
      "Qul huwallaahu ahad, Allaahush-shamad, lam yalid wa lam yuulad, wa lam yakul-lahuu kufuwan ahad. Qul a'uudzu birabbil falaq... Qul a'uudzu birabbin-naas...",
    translation:
      "Katakanlah: Dialah Allah Yang Maha Esa... Aku berlindung kepada Tuhan yang menguasai subuh... Aku berlindung kepada Tuhan manusia.",
  },
];

export const POST_RETURN_DUAS = [
  {
    title: "Doa Jamaah Saat Tiba Kembali di Rumah",
    arabic: "آيِبُونَ تَائِبُونَ عَابِدُونَ لِرَبِّنَا حَامِدُونَ",
    latin: "Aayibuuna taa-ibuuna 'aabiduuna lirabbinaa haamiduun",
    meaning:
      "Kami kembali dengan selamat, bertaubat, beribadah, dan memuji Tuhan kami.",
  },
  {
    title: "Doa Tamu untuk Jamaah yang Baru Pulang Haji / Umroh",
    arabic: "قَبِلَ اللهُ حَجَّكَ (عُمْرَتَكَ) وَغَفَرَ ذَنْبَكَ وَأَخْلَفَ نَفَقَتَكَ",
    latin: "Qabilallaahu hajjaka ('umrataka) wa ghafara dzanbaka wa akhlafa nafaqatak",
    meaning:
      "Semoga Allah menerima hajimu (umrohmu), mengampuni dosamu, dan mengganti biaya yang telah engkau keluarkan.",
  },
  {
    title: "Doa Jamaah untuk Tamu / Keluarga yang Berkunjung",
    arabic: "اللَّهُمَّ اغْفِرْ لَهُمْ وَبَارِكْ لَهُمْ وَارْزُقْهُمْ زِيَارَةَ بَيْتِكَ الْحَرَامِ",
    latin:
      "Allaahummagh-fir lahum wa baarik lahum warzuqhum ziyaarata baitikal haraam",
    meaning:
      "Ya Allah, ampunilah mereka, berkahilah mereka, dan karuniakanlah mereka rezeki untuk dapat berziarah ke Baitullah Al-Haram.",
  },
];
