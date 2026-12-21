export interface SurahMeta {
  number: number;
  nameAr: string;
  nameId: string;
  meaningId: string;
  ayahCount: number;
  revelation: "Makkiyah" | "Madaniyah";
}

export interface JuzStartMeta {
  juz: number;
  surah: number;
  ayah: number;
  surahName: string;
  page: number;
}

export const SURAH_LIST: SurahMeta[] = [
  {
    "number": 1,
    "nameAr": "الفاتحة",
    "nameId": "Al-Fatihah",
    "meaningId": "Pembukaan",
    "ayahCount": 7,
    "revelation": "Makkiyah"
  },
  {
    "number": 2,
    "nameAr": "البقرة",
    "nameId": "Al-Baqarah",
    "meaningId": "Sapi",
    "ayahCount": 286,
    "revelation": "Madaniyah"
  },
  {
    "number": 3,
    "nameAr": "اٰل عمران",
    "nameId": "Ali 'Imran",
    "meaningId": "Keluarga Imran",
    "ayahCount": 200,
    "revelation": "Madaniyah"
  },
  {
    "number": 4,
    "nameAr": "النساۤء",
    "nameId": "An-Nisa'",
    "meaningId": "Wanita",
    "ayahCount": 176,
    "revelation": "Madaniyah"
  },
  {
    "number": 5,
    "nameAr": "الماۤئدة",
    "nameId": "Al-Ma'idah",
    "meaningId": "Hidangan",
    "ayahCount": 120,
    "revelation": "Madaniyah"
  },
  {
    "number": 6,
    "nameAr": "الانعام",
    "nameId": "Al-An'am",
    "meaningId": "Binatang Ternak",
    "ayahCount": 165,
    "revelation": "Makkiyah"
  },
  {
    "number": 7,
    "nameAr": "الاعراف",
    "nameId": "Al-A'raf",
    "meaningId": "Tempat Tertinggi",
    "ayahCount": 206,
    "revelation": "Makkiyah"
  },
  {
    "number": 8,
    "nameAr": "الانفال",
    "nameId": "Al-Anfal",
    "meaningId": "Rampasan Perang",
    "ayahCount": 75,
    "revelation": "Madaniyah"
  },
  {
    "number": 9,
    "nameAr": "التوبة",
    "nameId": "At-Taubah",
    "meaningId": "Pengampunan",
    "ayahCount": 129,
    "revelation": "Madaniyah"
  },
  {
    "number": 10,
    "nameAr": "يونس",
    "nameId": "Yunus",
    "meaningId": "Yunus",
    "ayahCount": 109,
    "revelation": "Makkiyah"
  },
  {
    "number": 11,
    "nameAr": "هود",
    "nameId": "Hud",
    "meaningId": "Hud",
    "ayahCount": 123,
    "revelation": "Makkiyah"
  },
  {
    "number": 12,
    "nameAr": "يوسف",
    "nameId": "Yusuf",
    "meaningId": "Yusuf",
    "ayahCount": 111,
    "revelation": "Makkiyah"
  },
  {
    "number": 13,
    "nameAr": "الرّعد",
    "nameId": "Ar-Ra'd",
    "meaningId": "Guruh",
    "ayahCount": 43,
    "revelation": "Madaniyah"
  },
  {
    "number": 14,
    "nameAr": "ابرٰهيم",
    "nameId": "Ibrahim",
    "meaningId": "Ibrahim",
    "ayahCount": 52,
    "revelation": "Makkiyah"
  },
  {
    "number": 15,
    "nameAr": "الحجر",
    "nameId": "Al-Hijr",
    "meaningId": "Hijr",
    "ayahCount": 99,
    "revelation": "Makkiyah"
  },
  {
    "number": 16,
    "nameAr": "النحل",
    "nameId": "An-Nahl",
    "meaningId": "Lebah",
    "ayahCount": 128,
    "revelation": "Makkiyah"
  },
  {
    "number": 17,
    "nameAr": "الاسراۤء",
    "nameId": "Al-Isra'",
    "meaningId": "Memperjalankan Malam Hari",
    "ayahCount": 111,
    "revelation": "Makkiyah"
  },
  {
    "number": 18,
    "nameAr": "الكهف",
    "nameId": "Al-Kahf",
    "meaningId": "Goa",
    "ayahCount": 110,
    "revelation": "Makkiyah"
  },
  {
    "number": 19,
    "nameAr": "مريم",
    "nameId": "Maryam",
    "meaningId": "Maryam",
    "ayahCount": 98,
    "revelation": "Makkiyah"
  },
  {
    "number": 20,
    "nameAr": "طٰهٰ",
    "nameId": "Taha",
    "meaningId": "Taha",
    "ayahCount": 135,
    "revelation": "Makkiyah"
  },
  {
    "number": 21,
    "nameAr": "الانبياۤء",
    "nameId": "Al-Anbiya'",
    "meaningId": "Para Nabi",
    "ayahCount": 112,
    "revelation": "Makkiyah"
  },
  {
    "number": 22,
    "nameAr": "الحج",
    "nameId": "Al-Hajj",
    "meaningId": "Haji",
    "ayahCount": 78,
    "revelation": "Madaniyah"
  },
  {
    "number": 23,
    "nameAr": "المؤمنون",
    "nameId": "Al-Mu'minun",
    "meaningId": "Orang-Orang Mukmin",
    "ayahCount": 118,
    "revelation": "Makkiyah"
  },
  {
    "number": 24,
    "nameAr": "النّور",
    "nameId": "An-Nur",
    "meaningId": "Cahaya",
    "ayahCount": 64,
    "revelation": "Madaniyah"
  },
  {
    "number": 25,
    "nameAr": "الفرقان",
    "nameId": "Al-Furqan",
    "meaningId": "Pembeda",
    "ayahCount": 77,
    "revelation": "Makkiyah"
  },
  {
    "number": 26,
    "nameAr": "الشعراۤء",
    "nameId": "Asy-Syu'ara'",
    "meaningId": "Para Penyair",
    "ayahCount": 227,
    "revelation": "Makkiyah"
  },
  {
    "number": 27,
    "nameAr": "النمل",
    "nameId": "An-Naml",
    "meaningId": "Semut-semut",
    "ayahCount": 93,
    "revelation": "Makkiyah"
  },
  {
    "number": 28,
    "nameAr": "القصص",
    "nameId": "Al-Qasas",
    "meaningId": "Kisah-Kisah",
    "ayahCount": 88,
    "revelation": "Makkiyah"
  },
  {
    "number": 29,
    "nameAr": "العنكبوت",
    "nameId": "Al-'Ankabut",
    "meaningId": "Laba-Laba",
    "ayahCount": 69,
    "revelation": "Makkiyah"
  },
  {
    "number": 30,
    "nameAr": "الرّوم",
    "nameId": "Ar-Rum",
    "meaningId": "Romawi",
    "ayahCount": 60,
    "revelation": "Makkiyah"
  },
  {
    "number": 31,
    "nameAr": "لقمٰن",
    "nameId": "Luqman",
    "meaningId": "Luqman",
    "ayahCount": 34,
    "revelation": "Makkiyah"
  },
  {
    "number": 32,
    "nameAr": "السّجدة",
    "nameId": "As-Sajdah",
    "meaningId": "Sajdah",
    "ayahCount": 30,
    "revelation": "Makkiyah"
  },
  {
    "number": 33,
    "nameAr": "الاحزاب",
    "nameId": "Al-Ahzab",
    "meaningId": "Golongan Yang Bersekutu",
    "ayahCount": 73,
    "revelation": "Madaniyah"
  },
  {
    "number": 34,
    "nameAr": "سبأ",
    "nameId": "Saba'",
    "meaningId": "Saba'",
    "ayahCount": 54,
    "revelation": "Makkiyah"
  },
  {
    "number": 35,
    "nameAr": "فاطر",
    "nameId": "Fatir",
    "meaningId": "Maha Pencipta",
    "ayahCount": 45,
    "revelation": "Makkiyah"
  },
  {
    "number": 36,
    "nameAr": "يٰسۤ",
    "nameId": "Yasin",
    "meaningId": "Yasin",
    "ayahCount": 83,
    "revelation": "Makkiyah"
  },
  {
    "number": 37,
    "nameAr": "الصّٰۤفّٰت",
    "nameId": "As-Saffat",
    "meaningId": "Barisan-Barisan",
    "ayahCount": 182,
    "revelation": "Makkiyah"
  },
  {
    "number": 38,
    "nameAr": "ص",
    "nameId": "Sad",
    "meaningId": "Sad",
    "ayahCount": 88,
    "revelation": "Makkiyah"
  },
  {
    "number": 39,
    "nameAr": "الزمر",
    "nameId": "Az-Zumar",
    "meaningId": "Rombongan",
    "ayahCount": 75,
    "revelation": "Makkiyah"
  },
  {
    "number": 40,
    "nameAr": "غافر",
    "nameId": "Ghafir",
    "meaningId": "Maha Pengampun",
    "ayahCount": 85,
    "revelation": "Makkiyah"
  },
  {
    "number": 41,
    "nameAr": "فصّلت",
    "nameId": "Fussilat",
    "meaningId": "Yang Dijelaskan",
    "ayahCount": 54,
    "revelation": "Makkiyah"
  },
  {
    "number": 42,
    "nameAr": "الشورى",
    "nameId": "Asy-Syura",
    "meaningId": "Musyawarah",
    "ayahCount": 53,
    "revelation": "Makkiyah"
  },
  {
    "number": 43,
    "nameAr": "الزخرف",
    "nameId": "Az-Zukhruf",
    "meaningId": "Perhiasan",
    "ayahCount": 89,
    "revelation": "Makkiyah"
  },
  {
    "number": 44,
    "nameAr": "الدخان",
    "nameId": "Ad-Dukhan",
    "meaningId": "Kabut",
    "ayahCount": 59,
    "revelation": "Makkiyah"
  },
  {
    "number": 45,
    "nameAr": "الجاثية",
    "nameId": "Al-Jasiyah",
    "meaningId": "Berlutut",
    "ayahCount": 37,
    "revelation": "Makkiyah"
  },
  {
    "number": 46,
    "nameAr": "الاحقاف",
    "nameId": "Al-Ahqaf",
    "meaningId": "Bukit Pasir",
    "ayahCount": 35,
    "revelation": "Makkiyah"
  },
  {
    "number": 47,
    "nameAr": "محمّد",
    "nameId": "Muhammad",
    "meaningId": "Muhammad",
    "ayahCount": 38,
    "revelation": "Madaniyah"
  },
  {
    "number": 48,
    "nameAr": "الفتح",
    "nameId": "Al-Fath",
    "meaningId": "Kemenangan",
    "ayahCount": 29,
    "revelation": "Madaniyah"
  },
  {
    "number": 49,
    "nameAr": "الحجرٰت",
    "nameId": "Al-Hujurat",
    "meaningId": "Kamar-Kamar",
    "ayahCount": 18,
    "revelation": "Madaniyah"
  },
  {
    "number": 50,
    "nameAr": "ق",
    "nameId": "Qaf",
    "meaningId": "Qaf",
    "ayahCount": 45,
    "revelation": "Makkiyah"
  },
  {
    "number": 51,
    "nameAr": "الذّٰريٰت",
    "nameId": "Az-Zariyat",
    "meaningId": "Angin yang Menerbangkan",
    "ayahCount": 60,
    "revelation": "Makkiyah"
  },
  {
    "number": 52,
    "nameAr": "الطور",
    "nameId": "At-Tur",
    "meaningId": "Bukit Tursina",
    "ayahCount": 49,
    "revelation": "Makkiyah"
  },
  {
    "number": 53,
    "nameAr": "النجم",
    "nameId": "An-Najm",
    "meaningId": "Bintang",
    "ayahCount": 62,
    "revelation": "Makkiyah"
  },
  {
    "number": 54,
    "nameAr": "القمر",
    "nameId": "Al-Qamar",
    "meaningId": "Bulan",
    "ayahCount": 55,
    "revelation": "Makkiyah"
  },
  {
    "number": 55,
    "nameAr": "الرحمن",
    "nameId": "Ar-Rahman",
    "meaningId": "Maha Pengasih",
    "ayahCount": 78,
    "revelation": "Madaniyah"
  },
  {
    "number": 56,
    "nameAr": "الواقعة",
    "nameId": "Al-Waqi'ah",
    "meaningId": "Hari Kiamat",
    "ayahCount": 96,
    "revelation": "Makkiyah"
  },
  {
    "number": 57,
    "nameAr": "الحديد",
    "nameId": "Al-Hadid",
    "meaningId": "Besi",
    "ayahCount": 29,
    "revelation": "Madaniyah"
  },
  {
    "number": 58,
    "nameAr": "المجادلة",
    "nameId": "Al-Mujadilah",
    "meaningId": "Gugatan",
    "ayahCount": 22,
    "revelation": "Madaniyah"
  },
  {
    "number": 59,
    "nameAr": "الحشر",
    "nameId": "Al-Hasyr",
    "meaningId": "Pengusiran",
    "ayahCount": 24,
    "revelation": "Madaniyah"
  },
  {
    "number": 60,
    "nameAr": "الممتحنة",
    "nameId": "Al-Mumtahanah",
    "meaningId": "Wanita Yang Diuji",
    "ayahCount": 13,
    "revelation": "Madaniyah"
  },
  {
    "number": 61,
    "nameAr": "الصّفّ",
    "nameId": "As-Saff",
    "meaningId": "Barisan",
    "ayahCount": 14,
    "revelation": "Madaniyah"
  },
  {
    "number": 62,
    "nameAr": "الجمعة",
    "nameId": "Al-Jumu'ah",
    "meaningId": "Jumat",
    "ayahCount": 11,
    "revelation": "Madaniyah"
  },
  {
    "number": 63,
    "nameAr": "المنٰفقون",
    "nameId": "Al-Munafiqun",
    "meaningId": "Orang-Orang Munafik",
    "ayahCount": 11,
    "revelation": "Madaniyah"
  },
  {
    "number": 64,
    "nameAr": "التغابن",
    "nameId": "At-Tagabun",
    "meaningId": "Pengungkapan Kesalahan",
    "ayahCount": 18,
    "revelation": "Madaniyah"
  },
  {
    "number": 65,
    "nameAr": "الطلاق",
    "nameId": "At-Talaq",
    "meaningId": "Talak",
    "ayahCount": 12,
    "revelation": "Madaniyah"
  },
  {
    "number": 66,
    "nameAr": "التحريم",
    "nameId": "At-Tahrim",
    "meaningId": "Pengharaman",
    "ayahCount": 12,
    "revelation": "Madaniyah"
  },
  {
    "number": 67,
    "nameAr": "الملك",
    "nameId": "Al-Mulk",
    "meaningId": "Kerajaan",
    "ayahCount": 30,
    "revelation": "Makkiyah"
  },
  {
    "number": 68,
    "nameAr": "القلم",
    "nameId": "Al-Qalam",
    "meaningId": "Pena",
    "ayahCount": 52,
    "revelation": "Makkiyah"
  },
  {
    "number": 69,
    "nameAr": "الحاۤقّة",
    "nameId": "Al-Haqqah",
    "meaningId": "Hari Kiamat",
    "ayahCount": 52,
    "revelation": "Makkiyah"
  },
  {
    "number": 70,
    "nameAr": "المعارج",
    "nameId": "Al-Ma'arij",
    "meaningId": "Tempat Naik",
    "ayahCount": 44,
    "revelation": "Makkiyah"
  },
  {
    "number": 71,
    "nameAr": "نوح",
    "nameId": "Nuh",
    "meaningId": "Nuh",
    "ayahCount": 28,
    "revelation": "Makkiyah"
  },
  {
    "number": 72,
    "nameAr": "الجن",
    "nameId": "Al-Jinn",
    "meaningId": "Jin",
    "ayahCount": 28,
    "revelation": "Makkiyah"
  },
  {
    "number": 73,
    "nameAr": "المزّمّل",
    "nameId": "Al-Muzzammil",
    "meaningId": "Orang Yang Berselimut",
    "ayahCount": 20,
    "revelation": "Makkiyah"
  },
  {
    "number": 74,
    "nameAr": "المدّثّر",
    "nameId": "Al-Muddassir",
    "meaningId": "Orang Yang Berkemul",
    "ayahCount": 56,
    "revelation": "Makkiyah"
  },
  {
    "number": 75,
    "nameAr": "القيٰمة",
    "nameId": "Al-Qiyamah",
    "meaningId": "Hari Kiamat",
    "ayahCount": 40,
    "revelation": "Makkiyah"
  },
  {
    "number": 76,
    "nameAr": "الانسان",
    "nameId": "Al-Insan",
    "meaningId": "Manusia",
    "ayahCount": 31,
    "revelation": "Madaniyah"
  },
  {
    "number": 77,
    "nameAr": "المرسلٰت",
    "nameId": "Al-Mursalat",
    "meaningId": "Malaikat Yang Diutus",
    "ayahCount": 50,
    "revelation": "Makkiyah"
  },
  {
    "number": 78,
    "nameAr": "النبأ",
    "nameId": "An-Naba'",
    "meaningId": "Berita Besar",
    "ayahCount": 40,
    "revelation": "Makkiyah"
  },
  {
    "number": 79,
    "nameAr": "النّٰزعٰت",
    "nameId": "An-Nazi'at",
    "meaningId": "Malaikat Yang Mencabut",
    "ayahCount": 46,
    "revelation": "Makkiyah"
  },
  {
    "number": 80,
    "nameAr": "عبس",
    "nameId": "'Abasa",
    "meaningId": "Bermuka Masam",
    "ayahCount": 42,
    "revelation": "Makkiyah"
  },
  {
    "number": 81,
    "nameAr": "التكوير",
    "nameId": "At-Takwir",
    "meaningId": "Penggulungan",
    "ayahCount": 29,
    "revelation": "Makkiyah"
  },
  {
    "number": 82,
    "nameAr": "الانفطار",
    "nameId": "Al-Infitar",
    "meaningId": "Terbelah",
    "ayahCount": 19,
    "revelation": "Makkiyah"
  },
  {
    "number": 83,
    "nameAr": "المطفّفين",
    "nameId": "Al-Mutaffifin",
    "meaningId": "Orang-Orang Curang",
    "ayahCount": 36,
    "revelation": "Makkiyah"
  },
  {
    "number": 84,
    "nameAr": "الانشقاق",
    "nameId": "Al-Insyiqaq",
    "meaningId": "Terbelah",
    "ayahCount": 25,
    "revelation": "Makkiyah"
  },
  {
    "number": 85,
    "nameAr": "البروج",
    "nameId": "Al-Buruj",
    "meaningId": "Gugusan Bintang",
    "ayahCount": 22,
    "revelation": "Makkiyah"
  },
  {
    "number": 86,
    "nameAr": "الطارق",
    "nameId": "At-Tariq",
    "meaningId": "Yang Datang Di Malam Hari",
    "ayahCount": 17,
    "revelation": "Makkiyah"
  },
  {
    "number": 87,
    "nameAr": "الاعلى",
    "nameId": "Al-A'la",
    "meaningId": "Maha Tinggi",
    "ayahCount": 19,
    "revelation": "Makkiyah"
  },
  {
    "number": 88,
    "nameAr": "الغاشية",
    "nameId": "Al-Gasyiyah",
    "meaningId": "Hari Kiamat",
    "ayahCount": 26,
    "revelation": "Makkiyah"
  },
  {
    "number": 89,
    "nameAr": "الفجر",
    "nameId": "Al-Fajr",
    "meaningId": "Fajar",
    "ayahCount": 30,
    "revelation": "Makkiyah"
  },
  {
    "number": 90,
    "nameAr": "البلد",
    "nameId": "Al-Balad",
    "meaningId": "Negeri",
    "ayahCount": 20,
    "revelation": "Makkiyah"
  },
  {
    "number": 91,
    "nameAr": "الشمس",
    "nameId": "Asy-Syams",
    "meaningId": "Matahari",
    "ayahCount": 15,
    "revelation": "Makkiyah"
  },
  {
    "number": 92,
    "nameAr": "الّيل",
    "nameId": "Al-Lail",
    "meaningId": "Malam",
    "ayahCount": 21,
    "revelation": "Makkiyah"
  },
  {
    "number": 93,
    "nameAr": "الضحى",
    "nameId": "Ad-Duha",
    "meaningId": "Duha",
    "ayahCount": 11,
    "revelation": "Makkiyah"
  },
  {
    "number": 94,
    "nameAr": "الشرح",
    "nameId": "Al-Insyirah",
    "meaningId": "Lapang",
    "ayahCount": 8,
    "revelation": "Makkiyah"
  },
  {
    "number": 95,
    "nameAr": "التين",
    "nameId": "At-Tin",
    "meaningId": "Buah Tin",
    "ayahCount": 8,
    "revelation": "Makkiyah"
  },
  {
    "number": 96,
    "nameAr": "العلق",
    "nameId": "Al-'Alaq",
    "meaningId": "Segumpal Darah",
    "ayahCount": 19,
    "revelation": "Makkiyah"
  },
  {
    "number": 97,
    "nameAr": "القدر",
    "nameId": "Al-Qadr",
    "meaningId": "Kemuliaan",
    "ayahCount": 5,
    "revelation": "Makkiyah"
  },
  {
    "number": 98,
    "nameAr": "البيّنة",
    "nameId": "Al-Bayyinah",
    "meaningId": "Bukti Nyata",
    "ayahCount": 8,
    "revelation": "Madaniyah"
  },
  {
    "number": 99,
    "nameAr": "الزلزلة",
    "nameId": "Az-Zalzalah",
    "meaningId": "Guncangan",
    "ayahCount": 8,
    "revelation": "Madaniyah"
  },
  {
    "number": 100,
    "nameAr": "العٰديٰت",
    "nameId": "Al-'Adiyat",
    "meaningId": "Kuda Yang Berlari Kencang",
    "ayahCount": 11,
    "revelation": "Makkiyah"
  },
  {
    "number": 101,
    "nameAr": "القارعة",
    "nameId": "Al-Qari'ah",
    "meaningId": "Hari Kiamat",
    "ayahCount": 11,
    "revelation": "Makkiyah"
  },
  {
    "number": 102,
    "nameAr": "التكاثر",
    "nameId": "At-Takasur",
    "meaningId": "Bermegah-Megahan",
    "ayahCount": 8,
    "revelation": "Makkiyah"
  },
  {
    "number": 103,
    "nameAr": "العصر",
    "nameId": "Al-'Asr",
    "meaningId": "Masa",
    "ayahCount": 3,
    "revelation": "Makkiyah"
  },
  {
    "number": 104,
    "nameAr": "الهمزة",
    "nameId": "Al-Humazah",
    "meaningId": "Pengumpat",
    "ayahCount": 9,
    "revelation": "Makkiyah"
  },
  {
    "number": 105,
    "nameAr": "الفيل",
    "nameId": "Al-Fil",
    "meaningId": "Gajah",
    "ayahCount": 5,
    "revelation": "Makkiyah"
  },
  {
    "number": 106,
    "nameAr": "قريش",
    "nameId": "Quraisy",
    "meaningId": "Quraisy",
    "ayahCount": 4,
    "revelation": "Makkiyah"
  },
  {
    "number": 107,
    "nameAr": "الماعون",
    "nameId": "Al-Ma'un",
    "meaningId": "Barang Yang Berguna",
    "ayahCount": 7,
    "revelation": "Makkiyah"
  },
  {
    "number": 108,
    "nameAr": "الكوثر",
    "nameId": "Al-Kausar",
    "meaningId": "Pemberian Yang Banyak",
    "ayahCount": 3,
    "revelation": "Makkiyah"
  },
  {
    "number": 109,
    "nameAr": "الكٰفرون",
    "nameId": "Al-Kafirun",
    "meaningId": "Orang-Orang kafir",
    "ayahCount": 6,
    "revelation": "Makkiyah"
  },
  {
    "number": 110,
    "nameAr": "النصر",
    "nameId": "An-Nasr",
    "meaningId": "Pertolongan",
    "ayahCount": 3,
    "revelation": "Madaniyah"
  },
  {
    "number": 111,
    "nameAr": "اللهب",
    "nameId": "Al-Lahab",
    "meaningId": "Api Yang Bergejolak",
    "ayahCount": 5,
    "revelation": "Makkiyah"
  },
  {
    "number": 112,
    "nameAr": "الاخلاص",
    "nameId": "Al-Ikhlas",
    "meaningId": "Ikhlas",
    "ayahCount": 4,
    "revelation": "Makkiyah"
  },
  {
    "number": 113,
    "nameAr": "الفلق",
    "nameId": "Al-Falaq",
    "meaningId": "Subuh",
    "ayahCount": 5,
    "revelation": "Madaniyah"
  },
  {
    "number": 114,
    "nameAr": "الناس",
    "nameId": "An-Nas",
    "meaningId": "Manusia",
    "ayahCount": 6,
    "revelation": "Madaniyah"
  }
];

export const JUZ_STARTS: JuzStartMeta[] = [
  {
    "juz": 1,
    "surah": 1,
    "ayah": 1,
    "surahName": "Al-Fatihah",
    "page": 1
  },
  {
    "juz": 2,
    "surah": 2,
    "ayah": 142,
    "surahName": "Al-Baqarah",
    "page": 22
  },
  {
    "juz": 3,
    "surah": 2,
    "ayah": 253,
    "surahName": "Al-Baqarah",
    "page": 42
  },
  {
    "juz": 4,
    "surah": 3,
    "ayah": 93,
    "surahName": "Ali 'Imran",
    "page": 62
  },
  {
    "juz": 5,
    "surah": 4,
    "ayah": 24,
    "surahName": "An-Nisa'",
    "page": 82
  },
  {
    "juz": 6,
    "surah": 4,
    "ayah": 148,
    "surahName": "An-Nisa'",
    "page": 102
  },
  {
    "juz": 7,
    "surah": 5,
    "ayah": 82,
    "surahName": "Al-Ma'idah",
    "page": 121
  },
  {
    "juz": 8,
    "surah": 6,
    "ayah": 111,
    "surahName": "Al-An'am",
    "page": 142
  },
  {
    "juz": 9,
    "surah": 7,
    "ayah": 88,
    "surahName": "Al-A'raf",
    "page": 162
  },
  {
    "juz": 10,
    "surah": 8,
    "ayah": 41,
    "surahName": "Al-Anfal",
    "page": 182
  },
  {
    "juz": 11,
    "surah": 9,
    "ayah": 93,
    "surahName": "At-Taubah",
    "page": 201
  },
  {
    "juz": 12,
    "surah": 11,
    "ayah": 6,
    "surahName": "Hud",
    "page": 222
  },
  {
    "juz": 13,
    "surah": 12,
    "ayah": 53,
    "surahName": "Yusuf",
    "page": 242
  },
  {
    "juz": 14,
    "surah": 15,
    "ayah": 1,
    "surahName": "Al-Hijr",
    "page": 262
  },
  {
    "juz": 15,
    "surah": 17,
    "ayah": 1,
    "surahName": "Al-Isra'",
    "page": 282
  },
  {
    "juz": 16,
    "surah": 18,
    "ayah": 75,
    "surahName": "Al-Kahf",
    "page": 302
  },
  {
    "juz": 17,
    "surah": 21,
    "ayah": 1,
    "surahName": "Al-Anbiya'",
    "page": 322
  },
  {
    "juz": 18,
    "surah": 23,
    "ayah": 1,
    "surahName": "Al-Mu'minun",
    "page": 342
  },
  {
    "juz": 19,
    "surah": 25,
    "ayah": 21,
    "surahName": "Al-Furqan",
    "page": 362
  },
  {
    "juz": 20,
    "surah": 27,
    "ayah": 56,
    "surahName": "An-Naml",
    "page": 382
  },
  {
    "juz": 21,
    "surah": 29,
    "ayah": 46,
    "surahName": "Al-'Ankabut",
    "page": 402
  },
  {
    "juz": 22,
    "surah": 33,
    "ayah": 31,
    "surahName": "Al-Ahzab",
    "page": 422
  },
  {
    "juz": 23,
    "surah": 36,
    "ayah": 28,
    "surahName": "Yasin",
    "page": 442
  },
  {
    "juz": 24,
    "surah": 39,
    "ayah": 32,
    "surahName": "Az-Zumar",
    "page": 462
  },
  {
    "juz": 25,
    "surah": 41,
    "ayah": 47,
    "surahName": "Fussilat",
    "page": 482
  },
  {
    "juz": 26,
    "surah": 46,
    "ayah": 1,
    "surahName": "Al-Ahqaf",
    "page": 502
  },
  {
    "juz": 27,
    "surah": 51,
    "ayah": 31,
    "surahName": "Az-Zariyat",
    "page": 522
  },
  {
    "juz": 28,
    "surah": 58,
    "ayah": 1,
    "surahName": "Al-Mujadilah",
    "page": 542
  },
  {
    "juz": 29,
    "surah": 67,
    "ayah": 1,
    "surahName": "Al-Mulk",
    "page": 562
  },
  {
    "juz": 30,
    "surah": 78,
    "ayah": 1,
    "surahName": "An-Naba'",
    "page": 582
  }
];
