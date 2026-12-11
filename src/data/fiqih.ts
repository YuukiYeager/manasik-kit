export interface FiqihFaqItem {
  id: string;
  category: "Tawaf & Sa'i" | "Ihram & Miqat" | "Haji & Jumrah" | "Umum";
  question: string;
  shortAnswer: string;
  detail: string;
}

export const FIQIH_FAQ: FiqihFaqItem[] = [
  {
    id: "faq-wudhu-tawaf",
    category: "Tawaf & Sa'i",
    question: "Batal wudhu (buang angin/ke toilet) saat sedang Tawaf di putaran ke-4 — ulang dari 1 atau lanjut?",
    shortAnswer: "Keluar untuk berwudhu, lalu LANJUTKAN dari putaran ke-4 (sejajar Hajar Aswad).",
    detail:
      "Menurut pendapat mayoritas ulama (Syafi'iyah, Hanabilah, dan banyak ulama kontemporer seperti Syaikh Ibnu Baz & Ibnu Utsaimin), jika wudhu batal di tengah Tawaf, jamaah cukup keluar mengambil wudhu lalu kembali melanjutkan sisa putaran tanpa harus mengulang dari putaran ke-1. Untuk kehati-hatian, mulai kembali putaran yang terpotong dari garis Hajar Aswad.",
  },
  {
    id: "faq-ragu-putaran",
    category: "Tawaf & Sa'i",
    question: "Ragu/lupa di tengah Tawaf atau Sa'i: ini putaran ke-5 atau ke-6?",
    shortAnswer: "Ambil hitungan yang PALING SEDIKIT (yang diyakini, yaitu 5), lalu genapkan.",
    detail:
      "Kaidah fiqih menetapkan 'Al-yaqin la yazulu bisy-syakk' (keyakinan tidak hilang oleh keraguan). Jika ragu antara 5 atau 6, yang pasti sudah dilakukan adalah 5 — maka jadikan itu putaran ke-5 dan tambahkan 2 putaran lagi. Gunakan Counter Tawaf & Sa'i di Manasik Kit agar tidak ragu.",
  },
  {
    id: "faq-wudhu-sai",
    category: "Tawaf & Sa'i",
    question: "Apakah Sa'i antara Shafa dan Marwah wajib dalam keadaan berwudhu?",
    shortAnswer: "Tidak wajib suci/berwudhu (namun sangat dianjurkan).",
    detail:
      "Berbeda dengan Tawaf, Sa'i tetap sah walau wudhu batal di tengah jalan (bahkan wanita haid yang sudah selesai Tawaf boleh melaksanakan Sa'i). Meski demikian, melakukannya dalam keadaan berwudhu lebih utama.",
  },
  {
    id: "faq-ihram-najis",
    category: "Ihram & Miqat",
    question: "Kain ihram terkena najis atau sobek/kotor — bolehkah diganti kain ihram lain?",
    shortAnswer: "BOLEH mengganti kain ihram kapan saja tanpa membatalkan ihram.",
    detail:
      "Mengganti kain ihram dengan kain ihram lain yang bersih, atau mencuci kain ihram yang kotor, sepenuhnya diperbolehkan dan tidak membatalkan niat ihram maupun terkena dam.",
  },
  {
    id: "faq-badal-jumrah",
    category: "Haji & Jumrah",
    question: "Jamaah lansia, sakit, atau kursi roda tidak kuat ke Jamarat — bolehkah diwakilkan (Badal)?",
    shortAnswer: "BOLEH diwakilkan (Badal) oleh pendamping/keluarga yang juga berhaji.",
    detail:
      "Pendamping melempar jumrah untuk dirinya sendiri terlebih dahulu di satu tiang (7 kerikil), lalu langsung melempar 7 kerikil untuk orang yang diwakilinya di tiang yang sama, sebelum berpindah ke tiang berikutnya.",
  },
  {
    id: "faq-lupa-miqat",
    category: "Ihram & Miqat",
    question: "Tertidur di pesawat dan sadar sudah lewat Miqat tanpa berniat Ihram — bagaimana?",
    shortAnswer: "Segera berniat Ihram saat sadar; jika sudah mendarat di Jeddah/Makkah tanpa kembali ke Miqat, wajib Dam (1 kambing).",
    detail:
      "Jika masih memungkinkan kembali ke batas Miqat sebelum mulai ihram, maka tidak kena dam. Namun jika tidak memungkinkan (seperti sudah mendarat dan ikut rombongan), maka berniat ihram dari tempat sadar lalu menyempurnakannya dengan membayar Dam 1 ekor kambing untuk fakir miskin Makkah.",
  },
  {
    id: "faq-hijr-ismail",
    category: "Tawaf & Sa'i",
    question: "Saat Tawaf tanpa sengaja masuk menerobos ke dalam area Hijr Ismail — apakah putaran itu sah?",
    shortAnswer: "Putaran tersebut TIDAK SAH; ulangi 1 putaran tersebut di luar tembok Hijr Ismail.",
    detail:
      "Sebagian area Hijr Ismail termasuk bagian dalam bangunan Ka'bah. Oleh karena itu Tawaf wajib mengelilingi dari sisi LUAR tembok setengah lingkaran Hijr Ismail.",
  },
];

export interface MuslimahScenario {
  id: string;
  stage: string;
  rulingTitle: string;
  allowed: string[];
  postponedOrWaived: string[];
  advice: string;
}

export const MUSLIMAH_HAID_SCENARIOS: MuslimahScenario[] = [
  {
    id: "haid-sebelum-miqat",
    stage: "Haid sebelum mengambil Miqat (di pesawat / Madinah / Bir Ali)",
    rulingTitle: "TETAP mandi sunnah & berniat Ihram dari Miqat!",
    allowed: [
      "Mandi sunnah ihram, memakai pembalut, berniat Ihram Umroh/Haji dari Miqat.",
      "Membaca Talbiyah, dzikir, doa, dan mendengar kajian selama di hotel.",
      "Untuk Haji: tetap boleh ikut Wukuf di Arafah, Mabit di Muzdalifah & Mina, serta Lempar Jumrah.",
    ],
    postponedOrWaived: [
      "Tawaf (dan sholat di masjid) DITUNDA sampai suci dan mandi wajib.",
      "Selama menunggu suci di hotel, seluruh larangan ihram tetap dijaga.",
    ],
    advice:
      "Jangan melewati Miqat tanpa niat hanya karena sedang haid! Sebagaimana tuntunan Nabi ﷺ kepada Aisyah RA dan Asma' binti Umais RA.",
  },
  {
    id: "haid-setelah-tawaf",
    stage: "Haid datang SETELAH selesai Tawaf 7 putaran, sebelum Sa'i",
    rulingTitle: "BOLEH langsung melanjutkan Sa'i & Tahallul!",
    allowed: [
      "Melanjutkan Sa'i 7 lintasan di Masa'a (Shafa–Marwah) karena Sa'i tidak mensyaratkan suci dari hadats.",
      "Melakukan Tahallul (memotong ujung rambut ± 1 ruas jari) agar umroh selesai dan lepas dari larangan ihram.",
    ],
    postponedOrWaived: [
      "Sholat sunnah 2 rakaat setelah Tawaf gugur/ditunda karena haid.",
    ],
    advice:
      "Umroh Anda sah sempurna! Pastikan pembalut aman dan tidak mengotori area Masa'a.",
  },
  {
    id: "haid-sebelum-wada",
    stage: "Haid datang menjelang kepulangan (sebelum Tawaf Wada')",
    rulingTitle: "Tawaf Wada' GUGUR dan TIDAK kena Dam!",
    allowed: [
      "Langsung pulang meninggalkan kota Makkah bersama rombongan tanpa rasa bersalah.",
      "Cukup memperbanyak doa kebaikan dari hotel atau pelataran luar sebelum bertolak.",
    ],
    postponedOrWaived: [
      "Tawaf Wada' diringankan (gugur sepenuhnya) khusus bagi wanita haid dan nifas berdasarkan hadits shahih Ibnu Abbas RA.",
    ],
    advice:
      "Ini adalah rukhsah (keringanan) langsung dari syariat. Tidak perlu membayar dam apa pun.",
  },
  {
    id: "haid-pakaian-ihram",
    stage: "Aturan Pakaian Ihram Wanita & Menjaga Aurat",
    rulingTitle: "Pakaian bebas berjahit yang menutup aurat — TANPA cadar & sarung tangan",
    allowed: [
      "Memakai gamis/mukena/pakaian longgar warna apa saja (tidak harus putih), kaos kaki, dan jilbab biasa.",
      "Jika berpapasan dengan laki-laki bukan mahram, wanita yang terbiasa bercadar boleh menjulurkan ujung kerudung dari atas kepala (bukan cadar ikat).",
    ],
    postponedOrWaived: [
      "Dilarang memakai niqab/cadar yang diikat ke wajah dan dilarang memakai sarung tangan saat Ihram.",
    ],
    advice:
      "Pilih bahan katun adem yang tidak menerawang dan siapkan kaos kaki cadangan untuk kenyamanan berjalan di marmer dingin.",
  },
];

export interface GlossaryItem {
  term: string;
  arabic: string;
  meaning: string;
}

export const HAJJ_GLOSSARY: GlossaryItem[] = [
  { term: "Ihram", arabic: "إحرام", meaning: "Niat masuk ke dalam ibadah Haji atau Umroh dari Miqat yang diikuti berlakunya larangan-larangan ihram." },
  { term: "Miqat Makani", arabic: "ميقات مكاني", meaning: "Batas wilayah geografis tempat jamaah wajib memulai niat Ihram sebelum memasuki Makkah (seperti Bir Ali, Yalamlam, Qarnul Manazil)." },
  { term: "Idhtiba'", arabic: "اضطباع", meaning: "Sunnah khusus laki-laki saat Tawaf Qudum/Umroh: memasukkan kain ihram atas di bawah ketiak kanan sehingga bahu kanan terbuka, dan ujungnya di atas bahu kiri." },
  { term: "Raml", arabic: "رَمَل", meaning: "Berjalan cepat dengan langkah pendek-pendek (disunnahkan bagi laki-laki pada 3 putaran pertama Tawaf Umroh/Qudum jika kondisi lapang)." },
  { term: "Istilam", arabic: "استلام", meaning: "Menyentuh/mencium Hajar Aswad atau cukup melambaikan tangan kanan dari jauh sambil mengucap 'Bismillahi Allahu Akbar' tiap memulai putaran Tawaf." },
  { term: "Multazam", arabic: "الملتزم", meaning: "Bagian dinding Ka'bah antara Hajar Aswad dan Pintu Ka'bah — salah satu tempat paling mustajab untuk berdoa." },
  { term: "Hijr Ismail (Al-Hatim)", arabic: "حجر إسماعيل", meaning: "Area setengah lingkaran di sisi utara Ka'bah; sholat di dalamnya berpahala seperti sholat di dalam Ka'bah, namun saat Tawaf wajib mengelilingi dari luarnya." },
  { term: "Maqam Ibrahim", arabic: "مقام إبراهيم", meaning: "Batu pijakan Nabi Ibrahim AS saat membangun Ka'bah (tersimpan dalam kubah kaca emas). Disunnahkan sholat 2 rakaat di belakangnya setelah Tawaf." },
  { term: "Mataf", arabic: "المطاف", meaning: "Pelataran marmer putih terbuka yang mengelilingi Ka'bah tempat utama pelaksanaan Tawaf." },
  { term: "Masa'a", arabic: "المسعى", meaning: "Koridor panjang ber-AC (± 394 meter) yang menghubungkan Bukit Shafa dan Bukit Marwah untuk pelaksanaan Sa'i." },
  { term: "Tahallul (Awal & Tsani)", arabic: "التحلل", meaning: "Keadaan keluar dari larangan ihram setelah mencukur/memotong rambut. Pada Haji, Tahallul Awal menghalalkan semua larangan kecuali hubungan suami-istri; Tahallul Tsani menghalalkan seluruhnya." },
  { term: "Wukuf", arabic: "الوقوف بعرفة", meaning: "Berdiam diri, berdoa, dan berdzikir di Padang Arafah pada 9 Dzulhijjah mulai Dzuhur hingga Maghrib — rukun utama Haji." },
  { term: "Mabit", arabic: "المبيت", meaning: "Bermalam/singgah pada malam hari di Muzdalifah (malam 10 Dzulhijjah) dan di tenda Mina (malam-malam Tasyrik 11–13 Dzulhijjah)." },
  { term: "Nafar Awal & Nafar Tsani", arabic: "النفر الأول والثاني", meaning: "Nafar Awal: meninggalkan Mina pada 12 Dzulhijjah sebelum Maghrib (total 49 kerikil). Nafar Tsani: menetap hingga 13 Dzulhijjah setelah melontar 3 jumrah (total 70 kerikil)." },
  { term: "Dam / Hadyu", arabic: "دم / هدي", meaning: "Hewan sembelihan (kambing/domba) atau gantinya sebagai penyempurna Haji Tamattu'/Qiran (Dam Nusuk) atau tebusan pelanggaran wajib haji." },
  { term: "Tasreh / Nusuk", arabic: "تصريح / نسك", meaning: "Izin masuk resmi digital dari Pemerintah Arab Saudi (melalui aplikasi Nusuk) yang wajib dimiliki untuk memasuki area Raudhah di Masjid Nabawi." },
];

export const HAJJ_TIMELINE_DAYS = [
  {
    day: "8 Dzulhijjah",
    name: "Hari Tarwiyah",
    location: "Makkah → Mina",
    tasks: [
      "Mandi sunnah, pakai kain ihram di hotel Makkah, niat Haji ('Labbaikallaahumma hajjan').",
      "Berangkat menuju tenda Mina, perbanyak Talbiyah.",
      "Sholat Dzuhur, Ashar, Maghrib, Isya & Subuh diqashar (2 rakaat) pada waktunya masing-masing.",
    ],
  },
  {
    day: "9 Dzulhijjah",
    name: "Hari Arafah (Wukuf)",
    location: "Padang Arafah",
    tasks: [
      "Menuju Padang Arafah setelah matahari terbit.",
      "Dengarkan khutbah Wukuf, sholat Dzuhur & Ashar Jamak Taqdim + Qashar.",
      "Perbanyak doa, dzikir, istighfar menghadap kiblat hingga matahari terbenam (Maghrib).",
    ],
  },
  {
    day: "Malam 10 Dzulhijjah",
    name: "Mabit di Muzdalifah",
    location: "Muzdalifah",
    tasks: [
      "Bergerak dari Arafah setelah Maghrib menuju Muzdalifah.",
      "Sholat Maghrib & Isya secara Jamak Ta'khir + Qashar.",
      "Mabit melewati tengah malam & kumpulkan kerikil (7 untuk besok, atau langsung 49/70 kerikil).",
    ],
  },
  {
    day: "10 Dzulhijjah",
    name: "Hari Nahar (Idul Adha)",
    location: "Mina (Jamarat) & Masjidil Haram",
    tasks: [
      "Melontar 7 kerikil ke Jumrah Aqabah saja sambil bertakbir.",
      "Bayar Dam/Hadyu (bagi Haji Tamattu'/Qiran) & potong/cukur rambut (Tahallul Awal).",
      "Melaksanakan Tawaf Ifadhah & Sa'i Haji di Masjidil Haram (boleh di hari Tasyrik).",
    ],
  },
  {
    day: "11–13 Dzulhijjah",
    name: "Hari-hari Tasyrik",
    location: "Mina & Jembatan Jamarat",
    tasks: [
      "Mabit (bermalam) di tenda Mina.",
      "Setelah Dzuhur setiap hari: melontar 3 Jumrah berurutan — Ula (7), Wustha (7), Aqabah (7).",
      "Nafar Awal selesai 12 Dzulhijjah sebelum Maghrib; Nafar Tsani selesai 13 Dzulhijjah.",
      "Tutup rangkaian ibadah di Makkah dengan Tawaf Wada' sebelum kepulangan.",
    ],
  },
];

export interface AskarRuleItem {
  id: string;
  title: string;
  severity: "larangan" | "perhatian";
  detail: string;
}

export const ASKAR_SECURITY_RULES: AskarRuleItem[] = [
  {
    id: "askar-tripod",
    title: "Dilarang Membawa Tripod, Tongsis, & Kamera Profesional",
    severity: "larangan",
    detail:
      "Petugas keamanan (Askar) di Masjidil Haram dan Masjid Nabawi melarang keras tripod, tongkat selfie, gimbal besar, dan kamera DSLR/mirrorless tanpa izin resmi media — barang bisa disita di pintu masuk.",
  },
  {
    id: "askar-banner",
    title: "Dilarang Membentangkan Spanduk, Bendera, atau Poster",
    severity: "larangan",
    detail:
      "Dilarang keras membentangkan spanduk biro travel, bendera negara/organisasi, foto tokoh, atau yel-yel berkelompok di pelataran maupun dalam masjid. Pelanggaran dapat menyebabkan pemeriksaan keamanan serius.",
  },
  {
    id: "askar-tas-besar",
    title: "Tas Ransel Besar Tidak Boleh Masuk Mataf & Raudhah",
    severity: "larangan",
    detail:
      "Gunakan tas selempang kecil atau kantong sandal serut yang ringkas. Tas besar, koper, atau makanan berbau menyengat akan ditolak masuk oleh Askar di gerbang pemeriksaan.",
  },
  {
    id: "askar-foto-orang",
    title: "Hormati Privasi — Jangan Merekam Jamaah Lain / Askar",
    severity: "perhatian",
    detail:
      "Di Arab Saudi, memotret petugas keamanan (Askar) atau wajah jamaah lain (khususnya wanita) tanpa izin melanggar aturan privasi. Saat di depan Ka'bah atau Makam Nabi ﷺ, fokuslah beribadah dan hindari live streaming berlebihan.",
  },
  {
    id: "askar-jalur",
    title: "Jangan Sholat / Duduk di Jalur Lalu Lalang & Eskalator",
    severity: "perhatian",
    detail:
      "Ikuti arahan barikade dan teriakan 'Yalla Hajj / Tariq' (jalan terus) dari Askar. Berhenti mendadak di koridor utama atau tangga eskalator membahayakan keselamatan jamaah lansia.",
  },
  {
    id: "askar-barang",
    title: "Jangan Pernah Memungut Barang Jatuh Tanpa Lapor Askar",
    severity: "perhatian",
    detail:
      "Barang temuan (luqathah) di Tanah Haram hukumnya tidak boleh dimiliki pribadi. Jika melihat tas/dompet/HP tertinggal, segera serahkan ke pos petugas Askar atau bagian Lost & Found masjid.",
  },
];

export const FRIDAY_SUNNAH_HARAMAIN = [
  {
    id: "fri-early",
    label:
      "Berangkat 1,5 – 2 jam sebelum adzan Dzuhur (gerbang utama Haram/Nabawi sering ditutup lebih awal saat penuh).",
  },
  {
    id: "fri-ghusl",
    label:
      "Mandi sunnah Jumat, memotong kuku, memakai pakaian terbaik yang bersih, dan wewangian (khusus laki-laki & bila tidak sedang Ihram).",
  },
  {
    id: "fri-kahfi",
    label: "Membaca Surah Al-Kahfi (boleh dicicil sejak malam Jumat atau sambil menunggu khutbah di masjid).",
  },
  {
    id: "fri-shalawat",
    label:
      "Memperbanyak shalawat kepada Nabi Muhammad ﷺ dan berdoa di waktu mustajab (terutama ba'da Ashar menjelang Maghrib).",
  },
  {
    id: "fri-khutbah",
    label:
      "Mendengarkan khutbah Jumat dengan tenang & tidak mengobrol / bermain HP saat khatib sudah naik mimbar.",
  },
  {
    id: "fri-water",
    label:
      "Bawa botol air Zamzam, payung/topi, serta sajadah lipat jika mendapat shaf di pelataran luar yang terik.",
  },
];

export const SUNNAH_FASTING_ARAFAT = {
  tarwiyah: {
    title: "Puasa Sunnah Tarwiyah (8 Dzulhijjah)",
    who: "Dianjurkan bagi kaum muslimin yang tidak sedang berhaji (dan boleh bagi jamaah umroh/non-haji di tanah air).",
    note: "Menjadi pembuka rangkaian amal shalih 10 hari pertama bulan Dzulhijjah yang sangat dicintai Allah SWT.",
  },
  arafah: {
    title: "Puasa Sunnah Arafah (9 Dzulhijjah)",
    who: "Sangat dianjurkan bagi yang TIDAK sedang Wukuf di Arafah (keutamaan: menghapus dosa 1 tahun lalu & 1 tahun yang akan datang).",
    pilgrimRule:
      "KHUSUS JAMAAH HAJI YANG SEDANG WUKUF DI ARAFAH: Disunnahkan TIDAK berpuasa (sebagaimana contoh Nabi ﷺ yang minum susu di Arafah) agar fisik kuat untuk berdoa dan berdzikir sepanjang hari.",
  },
  dateDifference:
    "Catatan Perbedaan Tanggal Saudi vs Indonesia: Terkadang penetapan 9 Dzulhijjah di Arab Saudi lebih cepat 1 hari dibanding di Indonesia. Jamaah yang berada di Arab Saudi mengikuti ketetapan hari Wukuf Arab Saudi; sementara keluarga di Indonesia mengikuti ketetapan 9 Dzulhijjah di wilayah Indonesia (sesuai keputusan pemerintah/ulama setempat).",
};

export interface IhramProductCheck {
  id: string;
  item: string;
  status: "boleh" | "hati-hati" | "dilarang";
  verdict: string;
  detail: string;
}

export const IHRAM_PRODUCT_SAFETY: IhramProductCheck[] = [
  {
    id: "ip-sabun-nonparfum",
    item: "Sabun / Sampo Khusus Ihram (Non-Parfum / Fragrance-Free)",
    status: "boleh",
    verdict: "BOLEH",
    detail:
      "Sabun, sampo, atau handwash tanpa kandungan wewangian (unscented) aman dipakai mandi selama Ihram. Hindari menggosok rambut terlalu keras agar tidak rontok.",
  },
  {
    id: "ip-sabun-wangi",
    item: "Sabun Mandi / Sampo Berparfum Wangi",
    status: "dilarang",
    verdict: "DILARANG",
    detail:
      "Memakai sabun, sampo, atau losion yang sengaja diberi wewangian/parfum saat sudah berniat Ihram termasuk larangan wewangian.",
  },
  {
    id: "ip-lipbalm",
    item: "Lip Balm / Petroleum Jelly (Vaseline) Tanpa Parfum",
    status: "boleh",
    verdict: "BOLEH",
    detail:
      "Sangat dianjurkan untuk mencegah bibir & tumit pecah-pecah di udara kering Saudi. Pastikan pilih yang murni (Original / Unscented, bukan rasa buah beraroma wangi).",
  },
  {
    id: "ip-sunscreen",
    item: "Sunscreen / Tabir Surya Tanpa Pewangi",
    status: "boleh",
    verdict: "BOLEH",
    detail:
      "Boleh dipakai untuk melindungi kulit dari panas terik asalkan bertuliskan 'Fragrance-Free' dan tidak mengandung parfum.",
  },
  {
    id: "ip-tisubasah",
    item: "Tisu Basah Berparfum (Wangi)",
    status: "dilarang",
    verdict: "DILARANG",
    detail:
      "Banyak jamaah tidak sadar tisu basah biasa mengandung parfum! Gunakan HANYA tisu basah bayi 'Non-Perfume / Pure Water 99%'.",
  },
  {
    id: "ip-deodoran",
    item: "Deodoran / Parfum Semprot / Roll-on Wangi",
    status: "dilarang",
    verdict: "DILARANG",
    detail:
      "Dilarang memakai deodoran wangi maupun parfum ke badan atau kain ihram setelah niat Ihram. Boleh dipakai SEBELUM niat Ihram (pada badan, bukan pada kain ihram).",
  },
  {
    id: "ip-minyak-angin",
    item: "Minyak Angin / Balsem / Koyo (Untuk Obat)",
    status: "hati-hati",
    verdict: "BOLEH UNTUK PENGOBATAN",
    detail:
      "Aroma obat (menthol/kayu putih/balsem/koyo) bukan termasuk parfum hiasan, sehingga diperbolehkan saat benar-benar butuh untuk meredakan pusing/pegal. Namun pilih yang tidak mengandung parfum tambahan.",
  },
  {
    id: "ip-odol",
    item: "Pasta Gigi (Odol) & Siwak",
    status: "hati-hati",
    verdict: "BOLEH (RASA MINT BUKAN PARFUM)",
    detail:
      "Siwak sangat disunnahkan. Pasta gigi biasa berasa mint boleh dipakai secukupnya untuk kebersihan mulut (bukan wewangian tubuh), namun memakai siwak atau sikat tanpa odol lebih menenangkan.",
  },
  {
    id: "ip-kacamata",
    item: "Kacamata Hitam, Jam Tangan, Sabuk Ihram & Tas Pinggang",
    status: "boleh",
    verdict: "BOLEH",
    detail:
      "Sepenuhnya diperbolehkan bagi pria maupun wanita saat Ihram untuk melindungi mata dari silau matahari serta menyimpan HP/uang dengan aman.",
  },
  {
    id: "ip-masker",
    item: "Masker Medis (Pria vs Wanita)",
    status: "hati-hati",
    verdict: "PRIA BOLEH • WANITA HINDARI",
    detail:
      "Bagi pria diperbolehkan memakai masker medis untuk kesehatan. Bagi wanita yang sedang Ihram, masker yang menempel menutup wajah menyerupai cadar sehingga sebaiknya dihindari kecuali ada darurat medis/debu ekstrem.",
  },
];
