import type { PublicLocale } from "./locale.ts";

const idDictionary = {
  shell: {
    skipLink: "Lewati ke konten utama",
    villageLabel: "Desa Karang Bajo",
  },
  navigation: {
    label: "Navigasi publik utama",
    mobileLabel: "Navigasi publik mobile",
    mobileTitle: "Menu jelajah",
    cultureGroup: "Desa & Budaya",
    visitGroup: "Rencana Kunjungan",
    open: "Buka navigasi",
    close: "Tutup navigasi",
    closeButton: "Tutup",
    home: "Beranda",
    profile: "Profil Desa",
    destinations: "Destinasi",
    tourismPackages: "Paket Wisata",
    homestays: "Homestay",
    umkm: "UMKM",
    traditionalHouses: "Rumah Adat",
    culturalEvents: "Acara Budaya",
    tourismMap: "Peta Wisata",
    contact: "Kontak",
  },
  languageSwitcher: {
    label: "Pilihan bahasa",
    checking: "Sedang memeriksa versi bahasa Inggris…",
    missing: "Halaman ini belum tersedia dalam bahasa Inggris.",
    failed: "Ketersediaan versi bahasa Inggris belum bisa dicek.",
    stay: "Tetap di halaman ini",
    openList: "Buka daftar {category} dalam bahasa Inggris",
    current: "Bahasa saat ini",
    id: "Bahasa Indonesia",
    en: "English",
  },
  footer: {
    description:
      "Panduan berkunjung ke Desa Karang Bajo di Bayan, Lombok Utara.",
    navigationHeading: "Jelajahi",
    informationHeading: "Informasi resmi",
    whatsapp: "WhatsApp Desa",
    contact: "Lihat kontak resmi",
    unavailable: "Kontak resmi belum tersedia.",
    copyright: "Informasi Desa Karang Bajo.",
  },
  home: {
    metadataTitle: "Beranda",
    metadataDescription:
      "Jelajahi destinasi, budaya, homestay, UMKM, paket wisata, dan acara di Desa Karang Bajo.",
    hero: {
      title: "Karang Bajo",
      description:
        "Kampung adat beratap alang-alang di Bayan, Lombok Utara. Di sini warga bermusyawarah dan menjalankan rangkaian Maulid Adat.",
      directionsAction: "Buka Google Maps",
      newTab: "di tab baru",
      primaryAction: "Jelajahi Karang Bajo",
      mapAction: "Lihat peta",
    },
    places: {
      title: "Tempat yang bisa dikunjungi",
      action: "Baca tentang tempat ini",
      all: "Semua destinasi",
    },
    // *...* marks the accented words of a heading.
    explore: {
      plan: "Atur kunjungan",
      heroEyebrow: "Kampung adat · Bayan · Lombok Utara",
      heroTitle: "Di Karang Bajo, adat *tetap* dijalani.",
      heroLead:
        "Lihat kampung beratap alang-alang, masjid kuno, dan sungai di Bayan, Lombok Utara.",
      heroPrimary: "Lihat destinasi",
      heroSecondary: "Buka peta wisata",
      heroPlace: "Karang Bajo, Bayan",
      heroNote: "dilihat dari udara",
      heroNoteMore: "atap alang-alang di Kampu",
      ticket: "Tiket masuk",
      villageEyebrow: "Tentang desa",
      villageTitle: "KENALI DESA",
      villageAction: "Baca profil desa",
      villageNote: "mulai dari sini",
      more: "dan {count} lainnya",
      placesEyebrow: "Pilih tempat",
      placesTitle: "Tentukan tempat yang ingin kamu *kunjungi.*",
      placesLead:
        "Buka satu tempat untuk melihat ceritanya, biaya masuk, dan petunjuk arah dari lokasimu.",
      placesAction: "Semua destinasi",
      eventEyebrow: "Acara budaya",
      eventTitle: "Mengenal *{event}*",
      eventAction: "Baca tentang acara ini",
      eventStatus: { held: "Sudah berlangsung", upcoming: "Akan datang" },
      eventNote: "acara adat Bayan",
      eventStart: "Mulai",
      eventEnd: "Selesai",
      eventPlace: "Tempat",
      eventAsk: "Ingin datang?",
      eventAskDetail: "Tanyakan jadwal berikutnya ke desa.",
      housesEyebrow: "Rumah adat",
      housesTitle: "Rumah para pranata *adat Bayan.*",
      housesLead:
        "Lihat bentuk rumahnya, letak dusunnya, dan tokoh adat yang berkaitan dengannya.",
      housesAction: "Semua rumah adat",
      housesTag: "Rumah adat",
      staysEyebrow: "Tempat menginap",
      staysTitle: "Tidur *dekat* kampung adat",
      staysAction: "Semua homestay",
      businessesAction: "Semua UMKM",
      packageEyebrow: "Paket wisata",
      packageNote: "perjalanan {duration}",
      packageAction: "Lihat isi paket",
      routeEyebrow: "Atur kunjungan",
      routeTitle: "Siapkan dalam *tiga langkah*",
      routeLead: "Pilih tempat, lihat letaknya, lalu tanyakan ke desa.",
      stepPlaceTag: "Destinasi",
      stepMapTag: "Peta",
      stepAskTag: "WhatsApp",
      stepPlace: "Pilih tempat",
      stepPlaceDetail: "Baca cerita dan biaya masuk tiap destinasi.",
      stepMap: "Lihat letaknya",
      stepMapDetail: "Pilih titik di peta untuk membuka petunjuk arah.",
      stepAsk: "Tanya ke desa",
      stepAskDetail: "Kirim WhatsApp untuk jadwal dan rombongan.",
      routeNote: "semua ada di satu peta",
      closingNote: "sebelum berangkat",
      closingTitle: "Tanya dulu, baru *berangkat.*",
      closingLead: "Pengelola desa menjawab lewat WhatsApp.",
      footerNote: "sampai jumpa di Bayan",
      footerPlace: "Bayan, Lombok Utara",
      footerAsk: "Tanya desa",
      footerAskDetail:
        "Kirim pertanyaan tentang jadwal, biaya, atau rombongan.",
      footerContact: "Lihat semua kontak",
    },
    map: {
      title: "Di Bayan, Lombok Utara",
      description:
        "Pilih titik di peta untuk melihat lokasi dan petunjuk arah.",
    },
    availability: {
      eyebrow: "Informasi terverifikasi",
      title: "Informasi pariwisata berbahasa Indonesia tersedia lengkap",
      description:
        "Gunakan Bahasa Indonesia untuk membaca informasi desa dan pariwisata yang telah diterbitkan.",
    },
    contact: {
      eyebrow: "Karang Bajo Explore",
      title: "Mulai mengenal Karang Bajo dari informasi yang terverifikasi",
      button: "Hubungi WhatsApp Desa",
      accessibleLabel: "Hubungi desa melalui WhatsApp",
      unavailable: "WhatsApp resmi belum tersedia.",
    },
    externalTourism: {
      eyebrow: "Jelajahi lebih lanjut",
      title: "Temukan Karang Bajo di platform pilihan Anda",
      description:
        "Buka peta wisata melalui Google Maps atau temukan informasi Karang Bajo di Tripadvisor.",
      googleMaps: "Buka di Google Maps",
      googleMapsAccessible:
        "Buka Karang Bajo Explore di Google Maps (tab baru)",
      tripadvisor: "Buka Tripadvisor",
      tripadvisorAccessible:
        "Buka informasi Karang Bajo di Tripadvisor (tab baru)",
    },
  },
  // *...* marks the accented words of a heading.
  pages: {
    breadcrumb: "Jejak halaman",
    facts: "Info kunjungan",
    coordinates: "Koordinat",
    newTab: "di tab baru",
    seeMap: "Lihat peta",
    visitPlace: "Info kunjungan tempat ini",
    houseStory: "Cerita rumah adat",
    contactVillage: "Kontak desa",
    destinations: {
      title: "Tempat yang bisa *dikunjungi.*",
      lead: "Buka satu tempat untuk membaca ceritanya, biaya masuk, dan letaknya.",
    },
    traditionalHouses: {
      title: "Rumah adat di *Karang Bajo.*",
      lead: "Lihat bentuk tiap rumah dan di dusun mana letaknya.",
    },
    culturalEvents: {
      title: "Acara adat dan *jadwalnya.*",
      lead: "Cek tanggal dan tempatnya, lalu pastikan ke desa sebelum datang.",
    },
    tourismPackages: {
      title: "Keliling desa dalam *satu paket.*",
      lead: "Bandingkan lama perjalanan, harga, dan isinya. Pemesanan lewat desa.",
    },
    homestays: {
      title: "Menginap di *Karang Bajo.*",
      lead: "Bandingkan harga per malam dan fasilitasnya.",
    },
    umkm: {
      title: "Usaha *lokal* di Karang Bajo.",
      lead: "Kenali usaha warga dan cara menghubunginya.",
    },
    tourismMap: {
      title: "Cari letaknya *di peta.*",
      lead: "Pilih titik untuk melihat nama tempat dan petunjuk arah.",
    },
    contact: {
      title: "Ada pertanyaan? *Tanya desa.*",
      lead: "Untuk pertanyaan kunjungan ke Karang Bajo, pakai kontak resmi desa di bawah ini.",
      askTitle: "Agar cepat dijawab, tulis:",
      askDate: "Tanggal rencana datang",
      askPeople: "Jumlah orang",
      askPlace: "Tempat yang ingin dikunjungi",
    },
    profile: {
      about: "Tentang desa",
      title: "Adat, warga, dan *lingkungannya.*",
      sections: "Lebih jauh",
    },
    more: {
      eyebrow: "Masih di Karang Bajo",
      title: "Lihat juga *yang lain.*",
    },
    ask: {
      note: "masih ragu?",
      title: "Tanya desa sebelum datang.",
      description:
        "Kirim pesan tentang jadwal, biaya, atau rombongan lewat kontak resmi.",
    },
  },
  states: {
    loadingTitle: "Memuat informasi",
    loadingDescription: "Mohon tunggu sebentar.",
    errorTitle: "Informasi belum dapat dimuat",
    errorDescription: "Silakan coba kembali beberapa saat lagi.",
    retry: "Coba lagi",
    notFoundEyebrow: "Tidak ditemukan",
    notFoundTitle: "Halaman tidak ditemukan",
    notFoundDescription: "Halaman yang Anda cari tidak tersedia.",
    notFoundAction: "Kembali ke beranda",
  },
  villageProfile: {
    metadataTitlePrefix: "Profil Desa",
    metadataUnavailableTitle: "Profil desa belum tersedia",
    metadataUnavailableDescription:
      "Profil resmi Desa Karang Bajo belum tersedia atau belum diterbitkan.",
    eyebrow: "Mengenal desa",
    historyHeading: "Sejarah",
    visionHeading: "Visi",
    missionHeading: "Misi",
    locationHeading: "Lokasi",
    openMap: "Buka lokasi di peta",
  },
} as const;

type StringDictionary<T> = {
  readonly [Key in keyof T]: T[Key] extends string
    ? string
    : StringDictionary<T[Key]>;
};

export type PublicDictionary = StringDictionary<typeof idDictionary>;

const enDictionary = {
  shell: {
    skipLink: "Skip to main content",
    villageLabel: "Karang Bajo Village",
  },
  navigation: {
    label: "Main public navigation",
    mobileLabel: "Mobile public navigation",
    mobileTitle: "Explore menu",
    cultureGroup: "Village & Culture",
    visitGroup: "Plan Your Visit",
    open: "Open navigation",
    close: "Close navigation",
    closeButton: "Close",
    home: "Home",
    profile: "Village Profile",
    destinations: "Destinations",
    tourismPackages: "Tourism Packages",
    homestays: "Homestays",
    umkm: "Local Businesses",
    traditionalHouses: "Traditional Houses",
    culturalEvents: "Cultural Events",
    tourismMap: "Tourism Map",
    contact: "Contact",
  },
  languageSwitcher: {
    label: "Language selection",
    checking: "Checking the English version…",
    missing: "This page is not yet available in English.",
    failed: "We couldn’t check whether the English version is available.",
    stay: "Stay on this page",
    openList: "Open the {category} list in English",
    current: "Current language",
    id: "Bahasa Indonesia",
    en: "English",
  },
  footer: {
    description:
      "A visitor guide to Karang Bajo Village in Bayan, North Lombok.",
    navigationHeading: "Explore",
    informationHeading: "Official information",
    whatsapp: "Village WhatsApp",
    contact: "View official contacts",
    unavailable: "Official contact information is not available yet.",
    copyright: "Karang Bajo Village information.",
  },
  home: {
    metadataTitle: "Home",
    metadataDescription:
      "Explore Karang Bajo Village, its destinations, cultural places, stays, local businesses, and tourism map.",
    hero: {
      title: "Karang Bajo",
      description:
        "A thatched traditional village in Bayan, North Lombok, where the community meets and carries out the Maulid Adat rituals.",
      directionsAction: "Open Google Maps",
      newTab: "in a new tab",
      primaryAction: "Explore Karang Bajo",
      mapAction: "View map",
    },
    places: {
      title: "Places to visit",
      action: "Read about this place",
      all: "All destinations",
    },
    explore: {
      plan: "Plan a visit",
      heroEyebrow: "Traditional village · Bayan · North Lombok",
      heroTitle: "In Karang Bajo, custom is *lived* daily.",
      heroLead:
        "See a thatched village, an old mosque and a river in Bayan, North Lombok.",
      heroPrimary: "See destinations",
      heroSecondary: "Open the tourism map",
      heroPlace: "Karang Bajo, Bayan",
      heroNote: "seen from above",
      heroNoteMore: "thatched roofs in the Kampu",
      ticket: "Entrance fee",
      villageEyebrow: "About the village",
      villageTitle: "MEET THE VILLAGE",
      villageAction: "Read the village profile",
      villageNote: "start here",
      more: "and {count} more",
      placesEyebrow: "Choose a place",
      placesTitle: "Pick the places you want to *visit.*",
      placesLead:
        "Open a place to read its story, check the entrance fee and get directions from where you are.",
      placesAction: "All destinations",
      eventEyebrow: "Cultural event",
      eventTitle: "About *{event}*",
      eventAction: "Read about this event",
      eventStatus: { held: "Already held", upcoming: "Upcoming" },
      eventNote: "a Bayan tradition",
      eventStart: "Starts",
      eventEnd: "Ends",
      eventPlace: "Place",
      eventAsk: "Want to come?",
      eventAskDetail: "Ask the village about the next date.",
      housesEyebrow: "Traditional houses",
      housesTitle: "Homes of Bayan's *customary leaders.*",
      housesLead:
        "See how each house is built, which hamlet it is in and who it belongs to.",
      housesAction: "All traditional houses",
      housesTag: "House",
      staysEyebrow: "Places to stay",
      staysTitle: "Sleep *close* to the old village",
      staysAction: "All homestays",
      businessesAction: "All local businesses",
      packageEyebrow: "Tour package",
      packageNote: "a {duration} trip",
      packageAction: "See what is included",
      routeEyebrow: "Arrange your visit",
      routeTitle: "Get ready in *three steps*",
      routeLead: "Choose a place, see where it is, then ask the village.",
      stepPlaceTag: "Destinations",
      stepMapTag: "Map",
      stepAskTag: "WhatsApp",
      stepPlace: "Choose a place",
      stepPlaceDetail: "Read the story and entrance fee of each destination.",
      stepMap: "See where it is",
      stepMapDetail: "Select a point on the map to open directions.",
      stepAsk: "Ask the village",
      stepAskDetail: "Send a WhatsApp about dates and groups.",
      routeNote: "everything on one map",
      closingNote: "before you go",
      closingTitle: "Ask first, then *set off.*",
      closingLead: "The village answers on WhatsApp.",
      footerNote: "see you in Bayan",
      footerPlace: "Bayan, North Lombok",
      footerAsk: "Ask the village",
      footerAskDetail: "Send a question about dates, fees or groups.",
      footerContact: "See all contacts",
    },
    map: {
      title: "In Bayan, North Lombok",
      description:
        "Select a point on the map to see the place and get directions.",
    },
    availability: {
      eyebrow: "Published English information",
      title: "Explore Karang Bajo",
      description:
        "Browse approved English information about the village and supported tourism areas.",
    },
    contact: {
      eyebrow: "Karang Bajo Explore",
      title: "Planning a visit?",
      button: "Contact Village WhatsApp",
      accessibleLabel: "Contact Karang Bajo Village through WhatsApp",
      unavailable: "The official WhatsApp channel is not available yet.",
    },
    externalTourism: {
      eyebrow: "Explore further",
      title: "Find Karang Bajo on recognized platforms",
      description:
        "Open the recognized Google Maps or Tripadvisor listing when available.",
      googleMaps: "Open Google Maps",
      googleMapsAccessible: "Open Karang Bajo Explore on Google Maps (new tab)",
      tripadvisor: "Open Tripadvisor",
      tripadvisorAccessible:
        "Open Karang Bajo information on Tripadvisor (new tab)",
    },
  },
  pages: {
    breadcrumb: "Breadcrumb",
    facts: "Visitor information",
    coordinates: "Coordinates",
    newTab: "in a new tab",
    seeMap: "View map",
    visitPlace: "Visitor details for this place",
    houseStory: "Traditional house story",
    contactVillage: "Contact the village",
    destinations: {
      title: "Places you can *visit.*",
      lead: "Open a place to read its story, entrance fee and location.",
    },
    traditionalHouses: {
      title: "Traditional houses in *Karang Bajo.*",
      lead: "See how each house is built and which hamlet it is in.",
    },
    culturalEvents: {
      title: "Village events and *their dates.*",
      lead: "Check the date and place, then confirm with the village before you come.",
    },
    tourismPackages: {
      title: "See the village in *one package.*",
      lead: "Compare the length, price and what is included. Book through the village.",
    },
    homestays: {
      title: "Stay in *Karang Bajo.*",
      lead: "Compare the price per night and the facilities.",
    },
    umkm: {
      title: "*Local* businesses in Karang Bajo.",
      lead: "Find out what villagers make and how to reach them.",
    },
    tourismMap: {
      title: "Find places *on the map.*",
      lead: "Select a point to see its name and get directions.",
    },
    contact: {
      title: "Have a question? *Ask the village.*",
      lead: "For questions about visiting Karang Bajo, use the village's official channels below.",
      askTitle: "For a quick answer, include:",
      askDate: "The date you plan to come",
      askPeople: "How many people",
      askPlace: "The places you want to visit",
    },
    profile: {
      about: "About the village",
      title: "Its customs, people and *surroundings.*",
      sections: "Read more",
    },
    more: {
      eyebrow: "Also in Karang Bajo",
      title: "Keep *exploring.*",
    },
    ask: {
      note: "not sure yet?",
      title: "Ask the village before you come.",
      description:
        "Send a message about dates, fees or groups through the official channel.",
    },
  },
  states: {
    loadingTitle: "Loading information",
    loadingDescription: "Please wait a moment.",
    errorTitle: "Information could not be loaded",
    errorDescription: "Please try again in a moment.",
    retry: "Try again",
    notFoundEyebrow: "Not found",
    notFoundTitle: "Page not found",
    notFoundDescription: "The page you requested is not available.",
    notFoundAction: "Back to homepage",
  },
  villageProfile: {
    metadataTitlePrefix: "Village Profile",
    metadataUnavailableTitle: "Village profile not available",
    metadataUnavailableDescription:
      "The approved English Village Profile is not available yet.",
    eyebrow: "Village profile",
    historyHeading: "History",
    visionHeading: "Vision",
    missionHeading: "Mission",
    locationHeading: "Location",
    openMap: "Open location in maps",
  },
} as const satisfies PublicDictionary;

export const PUBLIC_DICTIONARIES: Readonly<
  Record<PublicLocale, PublicDictionary>
> = {
  id: idDictionary,
  en: enDictionary,
};

export function getPublicDictionary(locale: PublicLocale): PublicDictionary {
  return PUBLIC_DICTIONARIES[locale];
}
