export type PublicMapCopy = Readonly<{
  loading: string;
  filterEyebrow: string;
  title: string;
  description: string;
  categoryFilterLabel: string;
  allCategories: string;
  emptyTitle: string;
  emptyDescription: string;
  listEyebrow: string;
  listTitle: string;
  countLabel: (count: number) => string;
  noListItems: string;
  detailsAction: string;
  traditionalHouseAction: string;
  mapsAction: string;
  newTab: string;
  mapAriaLabel: string;
  multipleLocationsLabel: (count: number) => string;
  baseMapFailure: string;
  baseMapFallback: string;
  entityLabels: Readonly<{
    destination: string;
    traditionalHouse: string;
    homestay: string;
    umkm: string;
    culturalEvent: string;
  }>;
}>;

export const PUBLIC_MAP_COPY_ID: PublicMapCopy = {
  loading: "Memuat peta wisata…",
  filterEyebrow: "Filter lokasi",
  title: "Peta wisata Karang Bajo",
  description:
    "Titik tempat di Karang Bajo. Semua lokasinya juga tercantum di bawah peta.",
  categoryFilterLabel: "Filter kategori pada peta wisata",
  allCategories: "Semua",
  emptyTitle: "Tidak ada lokasi pada kategori ini",
  emptyDescription: "Pilih kategori lain atau tampilkan seluruh lokasi.",
  listEyebrow: "Alternatif peta",
  listTitle: "Daftar lokasi",
  countLabel: (count) => `${count} lokasi ditampilkan`,
  noListItems: "Belum ada lokasi untuk ditampilkan pada daftar ini.",
  detailsAction: "Lihat detail",
  traditionalHouseAction: "Halaman Rumah Adat",
  mapsAction: "Buka Google Maps",
  newTab: "petunjuk arah di tab baru",
  mapAriaLabel: "Peta wisata interaktif Desa Karang Bajo",
  multipleLocationsLabel: (count) => `${count} lokasi pada titik ini`,
  baseMapFailure: "Peta dasar tidak dapat dimuat.",
  baseMapFallback:
    "Gunakan daftar lokasi di bawah untuk membuka detail atau navigasi.",
  entityLabels: {
    destination: "Destinasi",
    traditionalHouse: "Rumah Adat",
    homestay: "Homestay",
    umkm: "UMKM",
    culturalEvent: "Acara Budaya",
  },
};

export const ENGLISH_PUBLIC_MAP_COPY: PublicMapCopy = {
  loading: "Loading the tourism map…",
  filterEyebrow: "Explore locations",
  title: "Karang Bajo tourism map",
  description:
    "Places in Karang Bajo. Every location is also listed below the map.",
  categoryFilterLabel: "Filter locations on the tourism map",
  allCategories: "All locations",
  emptyTitle: "No locations are available",
  emptyDescription: "Choose another category or show all locations.",
  listEyebrow: "Map alternative",
  listTitle: "Location list",
  countLabel: (count) =>
    `${count} ${count === 1 ? "location" : "locations"} shown`,
  noListItems: "There are no locations to show in this list.",
  detailsAction: "View details",
  traditionalHouseAction: "Traditional House page",
  mapsAction: "Open Google Maps",
  newTab: "directions in a new tab",
  mapAriaLabel: "Interactive tourism map of Karang Bajo Village",
  multipleLocationsLabel: (count) =>
    `${count} ${count === 1 ? "location" : "locations"} at this point`,
  baseMapFailure: "The base map could not be loaded.",
  baseMapFallback: "Use the location list below to open details or navigation.",
  entityLabels: {
    destination: "Destination",
    traditionalHouse: "Traditional House",
    homestay: "Homestay",
    umkm: "Local Business",
    culturalEvent: "Cultural Event",
  },
};

export const ENGLISH_TOURISM_MAP_PAGE_COPY = {
  metadataTitle: "Tourism Map",
  metadataDescription:
    "Places to visit in Karang Bajo Village, with directions in Google Maps.",
  title: "Tourism map",
  description:
    "Places in Karang Bajo. Every location is also listed below the map.",
  emptyTitle: "No locations to show yet",
  emptyDescription: "Locations will appear here once they are published.",
} as const;
