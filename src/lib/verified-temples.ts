export type VerifiedTemple = {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  latitude: number;
  longitude: number;
  phone: string | null;
  website: string | null;
  osmUrl: string;
};

/** Real Hindu temples confirmed from OpenStreetMap records. */
export const VERIFIED_TEMPLES: VerifiedTemple[] = [
  {
    id: "osm-node-2037090174",
    name: "Bharatiya Hindu Temple",
    address: "3671 Hyatts Road, Powell, Ohio",
    city: "Powell",
    state: "Ohio",
    country: "United States",
    latitude: 40.2166191,
    longitude: -83.1065921,
    phone: "+1 740-369-0717",
    website: "https://www.columbushindutemple.org",
    osmUrl: "https://www.openstreetmap.org/node/2037090174",
  },
  {
    id: "osm-node-2045357283",
    name: "Sri Sai Baba Mandir",
    address: "2596 Lewis Center Road, Lewis Center, Ohio",
    city: "Lewis Center",
    state: "Ohio",
    country: "United States",
    latitude: 40.1973285,
    longitude: -82.9916154,
    phone: null,
    website: "https://srisaimandir.org/",
    osmUrl: "https://www.openstreetmap.org/node/2045357283",
  },
  {
    id: "osm-way-553690145",
    name: "BAPS Shri Swaminarayan Mandir Columbus",
    address: "5419 East Broad Street, Columbus, Ohio",
    city: "Columbus",
    state: "Ohio",
    country: "United States",
    latitude: 39.9771977,
    longitude: -82.8560006,
    phone: "+1-614-873-7300",
    website: "https://www.baps.org/columbus",
    osmUrl: "https://www.openstreetmap.org/way/553690145",
  },
  {
    id: "osm-way-776932234",
    name: "ISKCON Columbus",
    address: "379 West Eighth Avenue, Columbus, Ohio",
    city: "Columbus",
    state: "Ohio",
    country: "United States",
    latitude: 39.9920904,
    longitude: -83.0169329,
    phone: null,
    website: null,
    osmUrl: "https://www.openstreetmap.org/way/776932234",
  },
  {
    id: "osm-way-913170315",
    name: "Pashupatinath Temple",
    address: "Pashupati Sadak, Kathmandu, Nepal",
    city: "Kathmandu",
    state: "Bagmati",
    country: "Nepal",
    latitude: 27.7104647,
    longitude: 85.3486653,
    phone: null,
    website: null,
    osmUrl: "https://www.openstreetmap.org/way/913170315",
  },
  {
    id: "osm-node-1955888995",
    name: "Sri Ayyappan Kovil",
    address: "36 Masons Avenue, Harrow, United Kingdom",
    city: "Harrow",
    state: "England",
    country: "United Kingdom",
    latitude: 51.5919903,
    longitude: -0.3321382,
    phone: null,
    website: "https://www.londonayyappan.org/ayyappan/",
    osmUrl: "https://www.openstreetmap.org/node/1955888995",
  },
  {
    id: "osm-node-3359160199",
    name: "Shree Ghanapathy Temple",
    address: "125-133 Effra Road, London, United Kingdom",
    city: "London",
    state: "England",
    country: "United Kingdom",
    latitude: 51.4233648,
    longitude: -0.1891293,
    phone: null,
    website: null,
    osmUrl: "https://www.openstreetmap.org/node/3359160199",
  },
  {
    id: "osm-node-6419359785",
    name: "Sri Karpaga Vinayagar Kovil",
    address: "2-4 Bedford Road, London, United Kingdom",
    city: "London",
    state: "England",
    country: "United Kingdom",
    latitude: 51.5909175,
    longitude: -0.0189991,
    phone: "+44 20 8527 3819",
    website: "http://katpakapathi.co.uk",
    osmUrl: "https://www.openstreetmap.org/node/6419359785",
  },
];
