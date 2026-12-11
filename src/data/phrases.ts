export type PhraseCategory =
  | "Darurat & Tersesat"
  | "Masjid & Ibadah"
  | "Hotel & Transportasi"
  | "Belanja & Makan"
  | "Kesehatan & Apotek";

export interface PhraseItem {
  id: string;
  category: PhraseCategory;
  indonesian: string;
  arabic: string;
  transliteration: string;
}

export const PHRASEBOOK: PhraseItem[] = [
  // Darurat & Tersesat
  {
    id: "em-1",
    category: "Darurat & Tersesat",
    indonesian: "Saya tersesat, saya jamaah dari Indonesia.",
    arabic: "أَنَا تَائِه، أَنَا حَاجّ مِنْ إِنْدُونِيسْيَا",
    transliteration: "Anaa taa-ih, anaa haajj min Induunisiyaa",
  },
  {
    id: "em-2",
    category: "Darurat & Tersesat",
    indonesian: "Tolong bantu saya menghubungi pembimbing saya.",
    arabic: "مِنْ فَضْلِكَ سَاعِدْنِي لِلِاتِّصَالِ بِمُطَوِّفِي",
    transliteration: "Min fadhlika saa'idnii lil-ittishaali bi muthawwifii",
  },
  {
    id: "em-3",
    category: "Darurat & Tersesat",
    indonesian: "Di mana Pintu King Fahd nomor 79?",
    arabic: "أَيْنَ بَابُ المَلِكِ فَهْد رَقْم ٧٩؟",
    transliteration: "Ayna Baabul Maliki Fahd raqm tis'ah wa sab'iin?",
  },
  {
    id: "em-4",
    category: "Darurat & Tersesat",
    indonesian: "Di mana hotel saya ini? (sambil tunjukkan alamat)",
    arabic: "أَيْنَ هَذَا الفُنْدُقُ مِنْ فَضْلِكَ؟",
    transliteration: "Ayna haadzal funduqu min fadhlika?",
  },
  {
    id: "em-5",
    category: "Darurat & Tersesat",
    indonesian: "Tolong, saya butuh kursi roda.",
    arabic: "مِنْ فَضْلِكَ، أَحْتَاجُ إِلَى كُرْسِيٍّ مُتَحَرِّك",
    transliteration: "Min fadhlika, ahtaaju ilaa kursiyyin mutaharrik",
  },

  // Masjid & Ibadah
  {
    id: "ms-1",
    category: "Masjid & Ibadah",
    indonesian: "Di mana tempat wudhu dan toilet?",
    arabic: "أَيْنَ مَكَانُ الوُضُوءِ وَدَوْرَةُ المِيَاه؟",
    transliteration: "Ayna makaanul wudhuu-i wa dauratul miyaah?",
  },
  {
    id: "ms-2",
    category: "Masjid & Ibadah",
    indonesian: "Di mana tempat minum air Zamzam?",
    arabic: "أَيْنَ مَاءُ زَمْزَم؟",
    transliteration: "Ayna maa-u Zamzam?",
  },
  {
    id: "ms-3",
    category: "Masjid & Ibadah",
    indonesian: "Di mana jalur menuju tempat Sa'i (Shafa & Marwah)?",
    arabic: "أَيْنَ الطَّرِيقُ إِلَى المَسْعَى (الصَّفَا وَالمَرْوَة)؟",
    transliteration: "Aynath-thariiqu ilal Mas'aa (Ash-Shafaa wal Marwah)?",
  },
  {
    id: "ms-4",
    category: "Masjid & Ibadah",
    indonesian: "Di mana area sholat untuk wanita?",
    arabic: "أَيْنَ مُصَلَّى النِّسَاء؟",
    transliteration: "Ayna mushallan-nisaa'?",
  },
  {
    id: "ms-5",
    category: "Masjid & Ibadah",
    indonesian: "Di mana pintu keluar terdekat?",
    arabic: "أَيْنَ أَقْرَبُ مَخْرَج؟",
    transliteration: "Ayna aqrabu makhraj?",
  },

  // Hotel & Transportasi
  {
    id: "ht-1",
    category: "Hotel & Transportasi",
    indonesian: "Berapa ongkos taksi ke Masjidil Haram?",
    arabic: "بِكَمِ التَّاكْسِي إِلَى المَسْجِدِ الحَرَام؟",
    transliteration: "Bikamit-taaksii ilal Masjidil Haraam?",
  },
  {
    id: "ht-2",
    category: "Hotel & Transportasi",
    indonesian: "Tolong antar saya ke Masjid Nabawi.",
    arabic: "وَصِّلْنِي إِلَى المَسْجِدِ النَّبَوِيِّ مِنْ فَضْلِك",
    transliteration: "Washshilnii ilal Masjidil Nabawiyyi min fadhlik",
  },
  {
    id: "ht-3",
    category: "Hotel & Transportasi",
    indonesian: "Berhenti di sini, terima kasih.",
    arabic: "تَوَقَّفْ هُنَا، شُكْرًا جَزِيلًا",
    transliteration: "Tawaqqaf hunaa, syukran jaziilan",
  },
  {
    id: "ht-4",
    category: "Hotel & Transportasi",
    indonesian: "Kunci kamar saya tertinggal di dalam.",
    arabic: "نَسِيتُ مِفْتَاحَ الغُرْفَةِ بِالدَّاخِل",
    transliteration: "Nasiitu miftaahal ghurfati bid-daakhil",
  },
  {
    id: "ht-5",
    category: "Hotel & Transportasi",
    indonesian: "Apakah Wi-Fi gratis? Apa kata sandinya?",
    arabic: "هَلِ الوَايْ فَايْ مَجَّانِي؟ مَا كَلِمَةُ السِّرّ؟",
    transliteration: "Halil waay-faay majjaanii? Maa kalimatus-sirr?",
  },

  // Belanja & Makan
  {
    id: "bl-1",
    category: "Belanja & Makan",
    indonesian: "Berapa harga ini?",
    arabic: "بِكَمْ هَذَا؟",
    transliteration: "Bikam haadzaa?",
  },
  {
    id: "bl-2",
    category: "Belanja & Makan",
    indonesian: "Bisa kurang harganya? (Tawar)",
    arabic: "مُمْكِنْ تَخْفِيضٌ قَلِيلًا؟",
    transliteration: "Mumkin takhfiidhun qaliilan?",
  },
  {
    id: "bl-3",
    category: "Belanja & Makan",
    indonesian: "Saya mau beli kurma Ajwa satu kilogram.",
    arabic: "أُرِيدُ كِيلُو تَمْر عَجْوَة مِنْ فَضْلِك",
    transliteration: "Uriidu kiiluu tamr 'Ajwah min fadhlik",
  },
  {
    id: "bl-4",
    category: "Belanja & Makan",
    indonesian: "Saya mau air mineral dingin dan makanan tidak pedas.",
    arabic: "أُرِيدُ مَاءً بَارِدًا وَطَعَامًا بِدُونِ شَطَّة",
    transliteration: "Uriidu maa-an baaridan wa tha'aaman biduuni syaththah",
  },
  {
    id: "bl-5",
    category: "Belanja & Makan",
    indonesian: "Terima kasih banyak, semoga Allah membalas kebaikan Anda.",
    arabic: "شُكْرًا جَزِيلًا، جَزَاكَ اللهُ خَيْرًا",
    transliteration: "Syukran jaziilan, jazaakallaahu khairan",
  },

  // Kesehatan & Apotek
  {
    id: "ks-1",
    category: "Kesehatan & Apotek",
    indonesian: "Saya merasa pusing dan demam.",
    arabic: "أَشْعُرُ بِدُوَارٍ وَحُمَّى",
    transliteration: "Asy'uru biduwaarin wa hummaa",
  },
  {
    id: "ks-2",
    category: "Kesehatan & Apotek",
    indonesian: "Saya butuh obat batuk dan flu.",
    arabic: "أَحْتَاجُ إِلَى دَوَاءٍ لِلسُّعَالِ وَالزُّكَام",
    transliteration: "Ahtaaju ilaa dawaa-in lis-su'aali waz-zukaam",
  },
  {
    id: "ks-3",
    category: "Kesehatan & Apotek",
    indonesian: "Di mana apotek atau rumah sakit terdekat?",
    arabic: "أَيْنَ أَقْرَبُ صَيْدَلِيَّةٍ أَوْ مُسْتَشْفَى؟",
    transliteration: "Ayna aqrabu shaydaliyyatin aw mustasyfaa?",
  },
  {
    id: "ks-4",
    category: "Kesehatan & Apotek",
    indonesian: "Saya butuh plester luka dan obat pegal kaki.",
    arabic: "أَحْتَاجُ لَصْقَةَ جُرُوحٍ وَمَرْهَمًا لِأَلَمِ القَدَم",
    transliteration: "Ahtaaju lashqata juruuhin wa marhaman li-alamil qadam",
  },
];
