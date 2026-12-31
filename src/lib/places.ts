export type Place = {
  id: string;
  country: string;
  countryNe: string;
  city: string;
  cityNe: string;
  cityHi?: string;
  latitude: number;
  longitude: number;
  elevationMeters: number;
  timeZone: string;
};

/** Practice location. Coordinates are for 112 Princess St, Etna, Ohio 43062. */
export const DEFAULT_PLACE_ID = "etna-oh";

export const PLACES: Place[] = [
  {
    "id": "etna-oh",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Ohio",
    "cityNe": "ओहायो",
    "latitude": 39.966687,
    "longitude": -82.734094,
    "elevationMeters": 320,
    "timeZone": "America/New_York"
  },
  {
    "id": "us-al",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Alabama",
    "cityNe": "अलाबामा",
    "latitude": 32.3668,
    "longitude": -86.3,
    "elevationMeters": 73,
    "timeZone": "America/Chicago"
  },
  {
    "id": "us-ak",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Alaska",
    "cityNe": "अलास्का",
    "latitude": 58.3019,
    "longitude": -134.4197,
    "elevationMeters": 17,
    "timeZone": "America/Anchorage"
  },
  {
    "id": "us-az",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Arizona",
    "cityNe": "एरिजोना",
    "latitude": 33.4484,
    "longitude": -112.074,
    "elevationMeters": 331,
    "timeZone": "America/Phoenix"
  },
  {
    "id": "us-ar",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Arkansas",
    "cityNe": "अरकन्सास",
    "latitude": 34.7465,
    "longitude": -92.2896,
    "elevationMeters": 102,
    "timeZone": "America/Chicago"
  },
  {
    "id": "us-ca",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "California",
    "cityNe": "क्यालिफोर्निया",
    "latitude": 38.5816,
    "longitude": -121.4944,
    "elevationMeters": 9,
    "timeZone": "America/Los_Angeles"
  },
  {
    "id": "us-co",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Colorado",
    "cityNe": "कोलोराडो",
    "latitude": 39.7392,
    "longitude": -104.9903,
    "elevationMeters": 1609,
    "timeZone": "America/Denver"
  },
  {
    "id": "us-ct",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Connecticut",
    "cityNe": "कनेक्टिकट",
    "latitude": 41.7658,
    "longitude": -72.6734,
    "elevationMeters": 18,
    "timeZone": "America/New_York"
  },
  {
    "id": "us-de",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Delaware",
    "cityNe": "डेलावेयर",
    "latitude": 39.1582,
    "longitude": -75.5244,
    "elevationMeters": 11,
    "timeZone": "America/New_York"
  },
  {
    "id": "us-dc",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "District of Columbia",
    "cityNe": "कोलम्बिया जिल्ला",
    "latitude": 38.9072,
    "longitude": -77.0369,
    "elevationMeters": 7,
    "timeZone": "America/New_York"
  },
  {
    "id": "us-fl",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Florida",
    "cityNe": "फ्लोरिडा",
    "latitude": 30.4383,
    "longitude": -84.2807,
    "elevationMeters": 62,
    "timeZone": "America/New_York"
  },
  {
    "id": "us-ga",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Georgia",
    "cityNe": "जर्जिया",
    "latitude": 33.749,
    "longitude": -84.388,
    "elevationMeters": 320,
    "timeZone": "America/New_York"
  },
  {
    "id": "us-hi",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Hawaii",
    "cityNe": "हवाई",
    "latitude": 21.3069,
    "longitude": -157.8583,
    "elevationMeters": 6,
    "timeZone": "Pacific/Honolulu"
  },
  {
    "id": "us-id",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Idaho",
    "cityNe": "इडाहो",
    "latitude": 43.615,
    "longitude": -116.2023,
    "elevationMeters": 824,
    "timeZone": "America/Boise"
  },
  {
    "id": "us-il",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Illinois",
    "cityNe": "इलिनोइस",
    "latitude": 39.7817,
    "longitude": -89.6501,
    "elevationMeters": 182,
    "timeZone": "America/Chicago"
  },
  {
    "id": "us-in",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Indiana",
    "cityNe": "इन्डियाना",
    "latitude": 39.7684,
    "longitude": -86.1581,
    "elevationMeters": 218,
    "timeZone": "America/Indiana/Indianapolis"
  },
  {
    "id": "us-ia",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Iowa",
    "cityNe": "आयोवा",
    "latitude": 41.5868,
    "longitude": -93.625,
    "elevationMeters": 291,
    "timeZone": "America/Chicago"
  },
  {
    "id": "us-ks",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Kansas",
    "cityNe": "कान्सास",
    "latitude": 39.0473,
    "longitude": -95.6752,
    "elevationMeters": 285,
    "timeZone": "America/Chicago"
  },
  {
    "id": "us-ky",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Kentucky",
    "cityNe": "केन्टकी",
    "latitude": 38.2009,
    "longitude": -84.8733,
    "elevationMeters": 154,
    "timeZone": "America/New_York"
  },
  {
    "id": "us-la",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Louisiana",
    "cityNe": "लुइजियाना",
    "latitude": 30.4515,
    "longitude": -91.1871,
    "elevationMeters": 17,
    "timeZone": "America/Chicago"
  },
  {
    "id": "us-me",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Maine",
    "cityNe": "मेन",
    "latitude": 44.3106,
    "longitude": -69.7795,
    "elevationMeters": 23,
    "timeZone": "America/New_York"
  },
  {
    "id": "us-md",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Maryland",
    "cityNe": "मेरिल्यान्ड",
    "latitude": 38.9784,
    "longitude": -76.4922,
    "elevationMeters": 12,
    "timeZone": "America/New_York"
  },
  {
    "id": "us-ma",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Massachusetts",
    "cityNe": "म्यासाचुसेट्स",
    "latitude": 42.3601,
    "longitude": -71.0589,
    "elevationMeters": 43,
    "timeZone": "America/New_York"
  },
  {
    "id": "us-mi",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Michigan",
    "cityNe": "मिशिगन",
    "latitude": 42.7325,
    "longitude": -84.5555,
    "elevationMeters": 263,
    "timeZone": "America/Detroit"
  },
  {
    "id": "us-mn",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Minnesota",
    "cityNe": "मिनेसोटा",
    "latitude": 44.9537,
    "longitude": -93.09,
    "elevationMeters": 241,
    "timeZone": "America/Chicago"
  },
  {
    "id": "us-ms",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Mississippi",
    "cityNe": "मिसिसिपी",
    "latitude": 32.2988,
    "longitude": -90.1848,
    "elevationMeters": 85,
    "timeZone": "America/Chicago"
  },
  {
    "id": "us-mo",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Missouri",
    "cityNe": "मिसौरी",
    "latitude": 38.5767,
    "longitude": -92.1735,
    "elevationMeters": 192,
    "timeZone": "America/Chicago"
  },
  {
    "id": "us-mt",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Montana",
    "cityNe": "मोन्टाना",
    "latitude": 46.5891,
    "longitude": -112.0391,
    "elevationMeters": 1187,
    "timeZone": "America/Denver"
  },
  {
    "id": "us-ne",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Nebraska",
    "cityNe": "नेब्रास्का",
    "latitude": 40.8136,
    "longitude": -96.7026,
    "elevationMeters": 358,
    "timeZone": "America/Chicago"
  },
  {
    "id": "us-nv",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Nevada",
    "cityNe": "नेभाडा",
    "latitude": 39.1638,
    "longitude": -119.7674,
    "elevationMeters": 1463,
    "timeZone": "America/Los_Angeles"
  },
  {
    "id": "us-nh",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "New Hampshire",
    "cityNe": "न्यु ह्याम्पशायर",
    "latitude": 43.2081,
    "longitude": -71.5376,
    "elevationMeters": 88,
    "timeZone": "America/New_York"
  },
  {
    "id": "us-nj",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "New Jersey",
    "cityNe": "न्यु जर्सी",
    "latitude": 40.2206,
    "longitude": -74.7597,
    "elevationMeters": 16,
    "timeZone": "America/New_York"
  },
  {
    "id": "us-nm",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "New Mexico",
    "cityNe": "न्यु मेक्सिको",
    "latitude": 35.687,
    "longitude": -105.9378,
    "elevationMeters": 2195,
    "timeZone": "America/Denver"
  },
  {
    "id": "us-ny",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "New York",
    "cityNe": "न्युयोर्क",
    "latitude": 42.6526,
    "longitude": -73.7562,
    "elevationMeters": 60,
    "timeZone": "America/New_York"
  },
  {
    "id": "us-nc",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "North Carolina",
    "cityNe": "उत्तर क्यारोलिना",
    "latitude": 35.7796,
    "longitude": -78.6382,
    "elevationMeters": 96,
    "timeZone": "America/New_York"
  },
  {
    "id": "us-nd",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "North Dakota",
    "cityNe": "उत्तर डाकोटा",
    "latitude": 46.8083,
    "longitude": -100.7837,
    "elevationMeters": 512,
    "timeZone": "America/Chicago"
  },
  {
    "id": "us-ok",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Oklahoma",
    "cityNe": "ओक्लाहोमा",
    "latitude": 35.4676,
    "longitude": -97.5164,
    "elevationMeters": 366,
    "timeZone": "America/Chicago"
  },
  {
    "id": "us-or",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Oregon",
    "cityNe": "ओरेगन",
    "latitude": 44.9429,
    "longitude": -123.0351,
    "elevationMeters": 47,
    "timeZone": "America/Los_Angeles"
  },
  {
    "id": "us-pa",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Pennsylvania",
    "cityNe": "पेन्सिलभेनिया",
    "latitude": 40.2732,
    "longitude": -76.8867,
    "elevationMeters": 110,
    "timeZone": "America/New_York"
  },
  {
    "id": "us-ri",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Rhode Island",
    "cityNe": "रोड आइल्यान्ड",
    "latitude": 41.824,
    "longitude": -71.4128,
    "elevationMeters": 9,
    "timeZone": "America/New_York"
  },
  {
    "id": "us-sc",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "South Carolina",
    "cityNe": "दक्षिण क्यारोलिना",
    "latitude": 34.0007,
    "longitude": -81.0348,
    "elevationMeters": 89,
    "timeZone": "America/New_York"
  },
  {
    "id": "us-sd",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "South Dakota",
    "cityNe": "दक्षिण डाकोटा",
    "latitude": 44.3683,
    "longitude": -100.351,
    "elevationMeters": 442,
    "timeZone": "America/Chicago"
  },
  {
    "id": "us-tn",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Tennessee",
    "cityNe": "टेनेसी",
    "latitude": 36.1627,
    "longitude": -86.7816,
    "elevationMeters": 182,
    "timeZone": "America/Chicago"
  },
  {
    "id": "us-tx",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Texas",
    "cityNe": "टेक्सास",
    "latitude": 30.2672,
    "longitude": -97.7431,
    "elevationMeters": 149,
    "timeZone": "America/Chicago"
  },
  {
    "id": "us-ut",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Utah",
    "cityNe": "युटा",
    "latitude": 40.7608,
    "longitude": -111.891,
    "elevationMeters": 1288,
    "timeZone": "America/Denver"
  },
  {
    "id": "us-vt",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Vermont",
    "cityNe": "भर्मन्ट",
    "latitude": 44.2601,
    "longitude": -72.5754,
    "elevationMeters": 157,
    "timeZone": "America/New_York"
  },
  {
    "id": "us-va",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Virginia",
    "cityNe": "भर्जिनिया",
    "latitude": 37.5407,
    "longitude": -77.436,
    "elevationMeters": 50,
    "timeZone": "America/New_York"
  },
  {
    "id": "us-wa",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Washington",
    "cityNe": "वासिङ्टन",
    "latitude": 47.0379,
    "longitude": -122.9007,
    "elevationMeters": 58,
    "timeZone": "America/Los_Angeles"
  },
  {
    "id": "us-wv",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "West Virginia",
    "cityNe": "पश्चिम भर्जिनिया",
    "latitude": 38.3498,
    "longitude": -81.6326,
    "elevationMeters": 186,
    "timeZone": "America/New_York"
  },
  {
    "id": "us-wi",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Wisconsin",
    "cityNe": "विस्कन्सिन",
    "latitude": 43.0731,
    "longitude": -89.4012,
    "elevationMeters": 266,
    "timeZone": "America/Chicago"
  },
  {
    "id": "us-wy",
    "country": "United States",
    "countryNe": "संयुक्त राज्य अमेरिका",
    "city": "Wyoming",
    "cityNe": "वायोमिङ",
    "latitude": 41.14,
    "longitude": -104.8202,
    "elevationMeters": 1848,
    "timeZone": "America/Denver"
  },
  {
    "id": "in-ap",
    "country": "India",
    "countryNe": "भारत",
    "city": "Andhra Pradesh",
    "cityNe": "आन्ध्र प्रदेश",
    "latitude": 16.5062,
    "longitude": 80.648,
    "elevationMeters": 20,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "in-ar",
    "country": "India",
    "countryNe": "भारत",
    "city": "Arunachal Pradesh",
    "cityNe": "अरुणाचल प्रदेश",
    "latitude": 27.0844,
    "longitude": 93.6053,
    "elevationMeters": 320,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "in-as",
    "country": "India",
    "countryNe": "भारत",
    "city": "Assam",
    "cityNe": "असम",
    "latitude": 26.1445,
    "longitude": 91.7362,
    "elevationMeters": 55,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "in-br",
    "country": "India",
    "countryNe": "भारत",
    "city": "Bihar",
    "cityNe": "बिहार",
    "latitude": 25.5941,
    "longitude": 85.1376,
    "elevationMeters": 53,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "in-cg",
    "country": "India",
    "countryNe": "भारत",
    "city": "Chhattisgarh",
    "cityNe": "छत्तीसगढ",
    "latitude": 21.2514,
    "longitude": 81.6296,
    "elevationMeters": 298,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "in-ga",
    "country": "India",
    "countryNe": "भारत",
    "city": "Goa",
    "cityNe": "गोवा",
    "latitude": 15.4909,
    "longitude": 73.8278,
    "elevationMeters": 7,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "in-gj",
    "country": "India",
    "countryNe": "भारत",
    "city": "Gujarat",
    "cityNe": "गुजरात",
    "latitude": 23.2156,
    "longitude": 72.6369,
    "elevationMeters": 81,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "in-hr",
    "country": "India",
    "countryNe": "भारत",
    "city": "Haryana",
    "cityNe": "हरियाणा",
    "latitude": 30.7333,
    "longitude": 76.7794,
    "elevationMeters": 321,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "in-hp",
    "country": "India",
    "countryNe": "भारत",
    "city": "Himachal Pradesh",
    "cityNe": "हिमाचल प्रदेश",
    "latitude": 31.1048,
    "longitude": 77.1734,
    "elevationMeters": 2276,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "in-jh",
    "country": "India",
    "countryNe": "भारत",
    "city": "Jharkhand",
    "cityNe": "झारखण्ड",
    "latitude": 23.3441,
    "longitude": 85.3096,
    "elevationMeters": 651,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "in-ka",
    "country": "India",
    "countryNe": "भारत",
    "city": "Karnataka",
    "cityNe": "कर्नाटक",
    "latitude": 12.9716,
    "longitude": 77.5946,
    "elevationMeters": 920,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "in-kl",
    "country": "India",
    "countryNe": "भारत",
    "city": "Kerala",
    "cityNe": "केरल",
    "latitude": 8.5241,
    "longitude": 76.9366,
    "elevationMeters": 10,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "in-mp",
    "country": "India",
    "countryNe": "भारत",
    "city": "Madhya Pradesh",
    "cityNe": "मध्य प्रदेश",
    "latitude": 23.2599,
    "longitude": 77.4126,
    "elevationMeters": 527,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "in-mh",
    "country": "India",
    "countryNe": "भारत",
    "city": "Maharashtra",
    "cityNe": "महाराष्ट्र",
    "latitude": 19.076,
    "longitude": 72.8777,
    "elevationMeters": 14,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "in-mn",
    "country": "India",
    "countryNe": "भारत",
    "city": "Manipur",
    "cityNe": "मणिपुर",
    "latitude": 24.817,
    "longitude": 93.9368,
    "elevationMeters": 786,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "in-ml",
    "country": "India",
    "countryNe": "भारत",
    "city": "Meghalaya",
    "cityNe": "मेघालय",
    "latitude": 25.5788,
    "longitude": 91.8933,
    "elevationMeters": 1525,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "in-mz",
    "country": "India",
    "countryNe": "भारत",
    "city": "Mizoram",
    "cityNe": "मिजोरम",
    "latitude": 23.7271,
    "longitude": 92.7176,
    "elevationMeters": 1132,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "in-nl",
    "country": "India",
    "countryNe": "भारत",
    "city": "Nagaland",
    "cityNe": "नागाल्यान्ड",
    "latitude": 25.6751,
    "longitude": 94.1086,
    "elevationMeters": 1444,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "in-od",
    "country": "India",
    "countryNe": "भारत",
    "city": "Odisha",
    "cityNe": "ओडिशा",
    "latitude": 20.2961,
    "longitude": 85.8245,
    "elevationMeters": 45,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "in-pb",
    "country": "India",
    "countryNe": "भारत",
    "city": "Punjab",
    "cityNe": "पन्जाब",
    "latitude": 30.7333,
    "longitude": 76.7794,
    "elevationMeters": 321,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "in-rj",
    "country": "India",
    "countryNe": "भारत",
    "city": "Rajasthan",
    "cityNe": "राजस्थान",
    "latitude": 26.9124,
    "longitude": 75.7873,
    "elevationMeters": 431,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "in-sk",
    "country": "India",
    "countryNe": "भारत",
    "city": "Sikkim",
    "cityNe": "सिक्किम",
    "latitude": 27.3389,
    "longitude": 88.6065,
    "elevationMeters": 1650,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "in-tn",
    "country": "India",
    "countryNe": "भारत",
    "city": "Tamil Nadu",
    "cityNe": "तमिलनाडु",
    "latitude": 13.0827,
    "longitude": 80.2707,
    "elevationMeters": 6,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "in-tg",
    "country": "India",
    "countryNe": "भारत",
    "city": "Telangana",
    "cityNe": "तेलङ्गाना",
    "latitude": 17.385,
    "longitude": 78.4867,
    "elevationMeters": 542,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "in-tr",
    "country": "India",
    "countryNe": "भारत",
    "city": "Tripura",
    "cityNe": "त्रिपुरा",
    "latitude": 23.8315,
    "longitude": 91.2868,
    "elevationMeters": 13,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "in-up",
    "country": "India",
    "countryNe": "भारत",
    "city": "Uttar Pradesh",
    "cityNe": "उत्तर प्रदेश",
    "latitude": 26.8467,
    "longitude": 80.9462,
    "elevationMeters": 123,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "in-uk",
    "country": "India",
    "countryNe": "भारत",
    "city": "Uttarakhand",
    "cityNe": "उत्तराखण्ड",
    "latitude": 30.3165,
    "longitude": 78.0322,
    "elevationMeters": 640,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "in-wb",
    "country": "India",
    "countryNe": "भारत",
    "city": "West Bengal",
    "cityNe": "पश्चिम बङ्गाल",
    "latitude": 22.5726,
    "longitude": 88.3639,
    "elevationMeters": 9,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "in-an",
    "country": "India",
    "countryNe": "भारत",
    "city": "Andaman and Nicobar Islands",
    "cityNe": "अण्डमान र निकोबार",
    "latitude": 11.6234,
    "longitude": 92.7265,
    "elevationMeters": 16,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "in-ch",
    "country": "India",
    "countryNe": "भारत",
    "city": "Chandigarh",
    "cityNe": "चण्डीगढ",
    "latitude": 30.7333,
    "longitude": 76.7794,
    "elevationMeters": 321,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "in-dh",
    "country": "India",
    "countryNe": "भारत",
    "city": "Dadra and Nagar Haveli and Daman and Diu",
    "cityNe": "दादरा र नगर हवेली र दमन र दीव",
    "latitude": 20.3974,
    "longitude": 72.8328,
    "elevationMeters": 5,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "in-dl",
    "country": "India",
    "countryNe": "भारत",
    "city": "Delhi",
    "cityNe": "दिल्ली",
    "latitude": 28.6139,
    "longitude": 77.209,
    "elevationMeters": 216,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "in-jk",
    "country": "India",
    "countryNe": "भारत",
    "city": "Jammu and Kashmir",
    "cityNe": "जम्मू र कश्मीर",
    "latitude": 34.0837,
    "longitude": 74.7973,
    "elevationMeters": 1585,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "in-la",
    "country": "India",
    "countryNe": "भारत",
    "city": "Ladakh",
    "cityNe": "लद्दाख",
    "latitude": 34.1526,
    "longitude": 77.5771,
    "elevationMeters": 3500,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "in-ld",
    "country": "India",
    "countryNe": "भारत",
    "city": "Lakshadweep",
    "cityNe": "लक्षद्वीप",
    "latitude": 10.5667,
    "longitude": 72.6417,
    "elevationMeters": 2,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "in-py",
    "country": "India",
    "countryNe": "भारत",
    "city": "Puducherry",
    "cityNe": "पुदुच्चेरी",
    "latitude": 11.9416,
    "longitude": 79.8083,
    "elevationMeters": 3,
    "timeZone": "Asia/Kolkata"
  },
  {
    "id": "np-koshi",
    "country": "Nepal",
    "countryNe": "नेपाल",
    "city": "Koshi",
    "cityNe": "कोशी",
    "latitude": 26.4525,
    "longitude": 87.2718,
    "elevationMeters": 72,
    "timeZone": "Asia/Kathmandu"
  },
  {
    "id": "np-madhesh",
    "country": "Nepal",
    "countryNe": "नेपाल",
    "city": "Madhesh",
    "cityNe": "मधेश",
    "latitude": 26.7288,
    "longitude": 85.9266,
    "elevationMeters": 78,
    "timeZone": "Asia/Kathmandu"
  },
  {
    "id": "np-bagmati",
    "country": "Nepal",
    "countryNe": "नेपाल",
    "city": "Bagmati",
    "cityNe": "बागमती",
    "latitude": 27.4287,
    "longitude": 85.0322,
    "elevationMeters": 474,
    "timeZone": "Asia/Kathmandu"
  },
  {
    "id": "np-gandaki",
    "country": "Nepal",
    "countryNe": "नेपाल",
    "city": "Gandaki",
    "cityNe": "गण्डकी",
    "latitude": 28.2096,
    "longitude": 83.9856,
    "elevationMeters": 822,
    "timeZone": "Asia/Kathmandu"
  },
  {
    "id": "np-lumbini",
    "country": "Nepal",
    "countryNe": "नेपाल",
    "city": "Lumbini",
    "cityNe": "लुम्बिनी",
    "latitude": 27.8667,
    "longitude": 82.55,
    "elevationMeters": 150,
    "timeZone": "Asia/Kathmandu"
  },
  {
    "id": "np-karnali",
    "country": "Nepal",
    "countryNe": "नेपाल",
    "city": "Karnali",
    "cityNe": "कर्णाली",
    "latitude": 28.6,
    "longitude": 81.6333,
    "elevationMeters": 1500,
    "timeZone": "Asia/Kathmandu"
  },
  {
    "id": "np-sudurpashchim",
    "country": "Nepal",
    "countryNe": "नेपाल",
    "city": "Sudurpashchim",
    "cityNe": "सुदूरपश्चिम",
    "latitude": 28.875,
    "longitude": 80.58,
    "elevationMeters": 180,
    "timeZone": "Asia/Kathmandu"
  },
  {
    "id": "bt-thimphu",
    "country": "Bhutan",
    "countryNe": "भुटान",
    "city": "Thimphu",
    "cityNe": "थिम्पु",
    "latitude": 27.473889,
    "longitude": 89.635278,
    "elevationMeters": 2320,
    "timeZone": "Asia/Thimphu"
  },
  {
    "id": "bt-bumthang",
    "country": "Bhutan",
    "countryNe": "भुटान",
    "city": "Bumthang",
    "cityNe": "भुम्थाङ",
    "latitude": 27.549167,
    "longitude": 90.7525,
    "elevationMeters": 2580,
    "timeZone": "Asia/Thimphu"
  },
  {
    "id": "bt-chhukha",
    "country": "Bhutan",
    "countryNe": "भुटान",
    "city": "Chhukha",
    "cityNe": "छुखा",
    "latitude": 27.098889,
    "longitude": 89.536111,
    "elevationMeters": 1900,
    "timeZone": "Asia/Thimphu"
  },
  {
    "id": "bt-dagana",
    "country": "Bhutan",
    "countryNe": "भुटान",
    "city": "Dagana",
    "cityNe": "डगाना",
    "latitude": 27.075278,
    "longitude": 89.876944,
    "elevationMeters": 1460,
    "timeZone": "Asia/Thimphu"
  },
  {
    "id": "bt-gasa",
    "country": "Bhutan",
    "countryNe": "भुटान",
    "city": "Gasa",
    "cityNe": "गासा",
    "latitude": 27.906667,
    "longitude": 89.730278,
    "elevationMeters": 2770,
    "timeZone": "Asia/Thimphu"
  },
  {
    "id": "bt-haa",
    "country": "Bhutan",
    "countryNe": "भुटान",
    "city": "Haa",
    "cityNe": "हा",
    "latitude": 27.368611,
    "longitude": 89.291944,
    "elevationMeters": 2670,
    "timeZone": "Asia/Thimphu"
  },
  {
    "id": "bt-lhuentse",
    "country": "Bhutan",
    "countryNe": "भुटान",
    "city": "Lhuentse",
    "cityNe": "ल्हेन्त्से",
    "latitude": 27.667778,
    "longitude": 91.183889,
    "elevationMeters": 1430,
    "timeZone": "Asia/Thimphu"
  },
  {
    "id": "bt-mongar",
    "country": "Bhutan",
    "countryNe": "भुटान",
    "city": "Mongar",
    "cityNe": "मोङ्गार",
    "latitude": 27.274722,
    "longitude": 91.239722,
    "elevationMeters": 1600,
    "timeZone": "Asia/Thimphu"
  },
  {
    "id": "bt-paro",
    "country": "Bhutan",
    "countryNe": "भुटान",
    "city": "Paro",
    "cityNe": "पारो",
    "latitude": 27.430556,
    "longitude": 89.413333,
    "elevationMeters": 2250,
    "timeZone": "Asia/Thimphu"
  },
  {
    "id": "bt-pemagatshel",
    "country": "Bhutan",
    "countryNe": "भुटान",
    "city": "Pema Gatshel",
    "cityNe": "पेमा गाछेल",
    "latitude": 27.038056,
    "longitude": 91.403056,
    "elevationMeters": 1200,
    "timeZone": "Asia/Thimphu"
  },
  {
    "id": "bt-punakha",
    "country": "Bhutan",
    "countryNe": "भुटान",
    "city": "Punakha",
    "cityNe": "पुनाखा",
    "latitude": 27.583611,
    "longitude": 89.861944,
    "elevationMeters": 1240,
    "timeZone": "Asia/Thimphu"
  },
  {
    "id": "bt-samdrupjongkhar",
    "country": "Bhutan",
    "countryNe": "भुटान",
    "city": "Samdrup Jongkhar",
    "cityNe": "सामद्रुप जोङ्खार",
    "latitude": 26.800556,
    "longitude": 91.505278,
    "elevationMeters": 170,
    "timeZone": "Asia/Thimphu"
  },
  {
    "id": "bt-samtse",
    "country": "Bhutan",
    "countryNe": "भुटान",
    "city": "Samtse",
    "cityNe": "साम्चे",
    "latitude": 26.899167,
    "longitude": 89.099444,
    "elevationMeters": 430,
    "timeZone": "Asia/Thimphu"
  },
  {
    "id": "bt-sarpang",
    "country": "Bhutan",
    "countryNe": "भुटान",
    "city": "Sarpang",
    "cityNe": "सारपाङ",
    "latitude": 26.863889,
    "longitude": 90.2675,
    "elevationMeters": 300,
    "timeZone": "Asia/Thimphu"
  },
  {
    "id": "bt-trashigang",
    "country": "Bhutan",
    "countryNe": "भुटान",
    "city": "Trashigang",
    "cityNe": "ट्राशिगाङ",
    "latitude": 27.333056,
    "longitude": 91.554167,
    "elevationMeters": 1150,
    "timeZone": "Asia/Thimphu"
  },
  {
    "id": "bt-trashiyangtse",
    "country": "Bhutan",
    "countryNe": "भुटान",
    "city": "Trashi Yangtse",
    "cityNe": "ट्राशी याङ्चे",
    "latitude": 27.611667,
    "longitude": 91.498056,
    "elevationMeters": 1730,
    "timeZone": "Asia/Thimphu"
  },
  {
    "id": "bt-trongsa",
    "country": "Bhutan",
    "countryNe": "भुटान",
    "city": "Trongsa",
    "cityNe": "ट्रोङ्सा",
    "latitude": 27.5025,
    "longitude": 90.507222,
    "elevationMeters": 2170,
    "timeZone": "Asia/Thimphu"
  },
  {
    "id": "bt-tsirang",
    "country": "Bhutan",
    "countryNe": "भुटान",
    "city": "Tsirang",
    "cityNe": "चिराङ",
    "latitude": 27.021944,
    "longitude": 90.122778,
    "elevationMeters": 1550,
    "timeZone": "Asia/Thimphu"
  },
  {
    "id": "bt-wangdue",
    "country": "Bhutan",
    "countryNe": "भुटान",
    "city": "Wangdue Phodrang",
    "cityNe": "वाङदुए फोद्राङ",
    "latitude": 27.486111,
    "longitude": 89.899167,
    "elevationMeters": 1300,
    "timeZone": "Asia/Thimphu"
  },
  {
    "id": "bt-zhemgang",
    "country": "Bhutan",
    "countryNe": "भुटान",
    "city": "Zhemgang",
    "cityNe": "झेम्गाङ",
    "latitude": 27.216944,
    "longitude": 90.658056,
    "elevationMeters": 1905,
    "timeZone": "Asia/Thimphu"
  },
  {
    "id": "bd-barishal",
    "country": "Bangladesh",
    "countryNe": "बङ्गलादेश",
    "city": "Barishal",
    "cityNe": "बरिशाल",
    "latitude": 22.701,
    "longitude": 90.3535,
    "elevationMeters": 4,
    "timeZone": "Asia/Dhaka"
  },
  {
    "id": "bd-chattogram",
    "country": "Bangladesh",
    "countryNe": "बङ्गलादेश",
    "city": "Chattogram",
    "cityNe": "चट्टग्राम",
    "latitude": 22.3569,
    "longitude": 91.7832,
    "elevationMeters": 12,
    "timeZone": "Asia/Dhaka"
  },
  {
    "id": "bd-dhaka",
    "country": "Bangladesh",
    "countryNe": "बङ्गलादेश",
    "city": "Dhaka",
    "cityNe": "ढाका",
    "latitude": 23.8103,
    "longitude": 90.4125,
    "elevationMeters": 4,
    "timeZone": "Asia/Dhaka"
  },
  {
    "id": "bd-khulna",
    "country": "Bangladesh",
    "countryNe": "बङ्गलादेश",
    "city": "Khulna",
    "cityNe": "खुलना",
    "latitude": 22.8456,
    "longitude": 89.5403,
    "elevationMeters": 9,
    "timeZone": "Asia/Dhaka"
  },
  {
    "id": "bd-mymensingh",
    "country": "Bangladesh",
    "countryNe": "बङ्गलादेश",
    "city": "Mymensingh",
    "cityNe": "मयमनसिंह",
    "latitude": 24.7471,
    "longitude": 90.4203,
    "elevationMeters": 19,
    "timeZone": "Asia/Dhaka"
  },
  {
    "id": "bd-rajshahi",
    "country": "Bangladesh",
    "countryNe": "बङ्गलादेश",
    "city": "Rajshahi",
    "cityNe": "राजशाही",
    "latitude": 24.3745,
    "longitude": 88.6042,
    "elevationMeters": 23,
    "timeZone": "Asia/Dhaka"
  },
  {
    "id": "bd-rangpur",
    "country": "Bangladesh",
    "countryNe": "बङ्गलादेश",
    "city": "Rangpur",
    "cityNe": "रंगपुर",
    "latitude": 25.7439,
    "longitude": 89.2752,
    "elevationMeters": 34,
    "timeZone": "Asia/Dhaka"
  },
  {
    "id": "bd-sylhet",
    "country": "Bangladesh",
    "countryNe": "बङ्गलादेश",
    "city": "Sylhet",
    "cityNe": "सिलेट",
    "latitude": 24.8949,
    "longitude": 91.8687,
    "elevationMeters": 35,
    "timeZone": "Asia/Dhaka"
  },
  {
    "id": "pk-ba",
    "country": "Pakistan",
    "countryNe": "पाकिस्तान",
    "city": "Balochistan",
    "cityNe": "बलोचिस्तान",
    "latitude": 30.1798,
    "longitude": 66.975,
    "elevationMeters": 1680,
    "timeZone": "Asia/Karachi"
  },
  {
    "id": "pk-kp",
    "country": "Pakistan",
    "countryNe": "पाकिस्तान",
    "city": "Khyber Pakhtunkhwa",
    "cityNe": "खैबर पख्तुनख्वा",
    "latitude": 34.0151,
    "longitude": 71.5249,
    "elevationMeters": 331,
    "timeZone": "Asia/Karachi"
  },
  {
    "id": "pk-pb",
    "country": "Pakistan",
    "countryNe": "पाकिस्तान",
    "city": "Punjab",
    "cityNe": "पन्जाब",
    "latitude": 31.5204,
    "longitude": 74.3587,
    "elevationMeters": 217,
    "timeZone": "Asia/Karachi"
  },
  {
    "id": "pk-sd",
    "country": "Pakistan",
    "countryNe": "पाकिस्तान",
    "city": "Sindh",
    "cityNe": "सिन्ध",
    "latitude": 24.8607,
    "longitude": 67.0011,
    "elevationMeters": 8,
    "timeZone": "Asia/Karachi"
  },
  {
    "id": "pk-is",
    "country": "Pakistan",
    "countryNe": "पाकिस्तान",
    "city": "Islamabad Capital Territory",
    "cityNe": "इस्लामाबाद राजधानी क्षेत्र",
    "latitude": 33.6844,
    "longitude": 73.0479,
    "elevationMeters": 540,
    "timeZone": "Asia/Karachi"
  },
  {
    "id": "pk-jk",
    "country": "Pakistan",
    "countryNe": "पाकिस्तान",
    "city": "Azad Jammu and Kashmir",
    "cityNe": "आजाद जम्मू र कश्मीर",
    "latitude": 34.37,
    "longitude": 73.4711,
    "elevationMeters": 737,
    "timeZone": "Asia/Karachi"
  },
  {
    "id": "pk-gb",
    "country": "Pakistan",
    "countryNe": "पाकिस्तान",
    "city": "Gilgit-Baltistan",
    "cityNe": "गिल्गित-बाल्तिस्तान",
    "latitude": 35.9208,
    "longitude": 74.3144,
    "elevationMeters": 1500,
    "timeZone": "Asia/Karachi"
  },
  {
    "id": "id-ac",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "Aceh",
    "cityNe": "आचेह",
    "latitude": 5.5483,
    "longitude": 95.3238,
    "elevationMeters": 8,
    "timeZone": "Asia/Jakarta"
  },
  {
    "id": "id-ba",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "Bali",
    "cityNe": "बाली",
    "latitude": -8.6705,
    "longitude": 115.2126,
    "elevationMeters": 20,
    "timeZone": "Asia/Makassar"
  },
  {
    "id": "id-bt",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "Banten",
    "cityNe": "बान्तेन",
    "latitude": -6.12,
    "longitude": 106.1503,
    "elevationMeters": 20,
    "timeZone": "Asia/Jakarta"
  },
  {
    "id": "id-be",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "Bengkulu",
    "cityNe": "बेङ्कुलु",
    "latitude": -3.7928,
    "longitude": 102.2608,
    "elevationMeters": 10,
    "timeZone": "Asia/Jakarta"
  },
  {
    "id": "id-jt",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "Central Java",
    "cityNe": "मध्य जाभा",
    "latitude": -6.9932,
    "longitude": 110.4203,
    "elevationMeters": 8,
    "timeZone": "Asia/Jakarta"
  },
  {
    "id": "id-kt",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "Central Kalimantan",
    "cityNe": "मध्य कालिमान्तान",
    "latitude": -2.21,
    "longitude": 113.92,
    "elevationMeters": 20,
    "timeZone": "Asia/Jakarta"
  },
  {
    "id": "id-pt",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "Central Papua",
    "cityNe": "मध्य पापुआ",
    "latitude": -3.3667,
    "longitude": 135.5,
    "elevationMeters": 1550,
    "timeZone": "Asia/Jayapura"
  },
  {
    "id": "id-st",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "Central Sulawesi",
    "cityNe": "मध्य सुलावेसी",
    "latitude": -0.8917,
    "longitude": 119.8707,
    "elevationMeters": 20,
    "timeZone": "Asia/Makassar"
  },
  {
    "id": "id-ji",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "East Java",
    "cityNe": "पूर्वी जाभा",
    "latitude": -7.2575,
    "longitude": 112.7521,
    "elevationMeters": 5,
    "timeZone": "Asia/Jakarta"
  },
  {
    "id": "id-ki",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "East Kalimantan",
    "cityNe": "पूर्वी कालिमान्तान",
    "latitude": -0.5022,
    "longitude": 117.1536,
    "elevationMeters": 5,
    "timeZone": "Asia/Makassar"
  },
  {
    "id": "id-nt",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "East Nusa Tenggara",
    "cityNe": "पूर्वी नुसा तेङ्गारा",
    "latitude": -10.1772,
    "longitude": 123.607,
    "elevationMeters": 50,
    "timeZone": "Asia/Makassar"
  },
  {
    "id": "id-go",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "Gorontalo",
    "cityNe": "गोरोन्तालो",
    "latitude": 0.5435,
    "longitude": 123.0568,
    "elevationMeters": 10,
    "timeZone": "Asia/Makassar"
  },
  {
    "id": "id-pe",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "Highland Papua",
    "cityNe": "हाइल्यान्ड पापुआ",
    "latitude": -4.0833,
    "longitude": 138.95,
    "elevationMeters": 1600,
    "timeZone": "Asia/Jayapura"
  },
  {
    "id": "id-jk",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "Jakarta",
    "cityNe": "जकार्ता",
    "latitude": -6.2088,
    "longitude": 106.8456,
    "elevationMeters": 8,
    "timeZone": "Asia/Jakarta"
  },
  {
    "id": "id-ja",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "Jambi",
    "cityNe": "जाम्बी",
    "latitude": -1.6101,
    "longitude": 103.6131,
    "elevationMeters": 20,
    "timeZone": "Asia/Jakarta"
  },
  {
    "id": "id-la",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "Lampung",
    "cityNe": "लाम्पुङ",
    "latitude": -5.3971,
    "longitude": 105.2668,
    "elevationMeters": 20,
    "timeZone": "Asia/Jakarta"
  },
  {
    "id": "id-ma",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "Maluku",
    "cityNe": "मालुकु",
    "latitude": -3.6954,
    "longitude": 128.1814,
    "elevationMeters": 10,
    "timeZone": "Asia/Jayapura"
  },
  {
    "id": "id-ku",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "North Kalimantan",
    "cityNe": "उत्तर कालिमान्तान",
    "latitude": 2.8375,
    "longitude": 117.3653,
    "elevationMeters": 10,
    "timeZone": "Asia/Makassar"
  },
  {
    "id": "id-mu",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "North Maluku",
    "cityNe": "उत्तर मालुकु",
    "latitude": 0.79,
    "longitude": 127.38,
    "elevationMeters": 10,
    "timeZone": "Asia/Jayapura"
  },
  {
    "id": "id-sa",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "North Sulawesi",
    "cityNe": "उत्तर सुलावेसी",
    "latitude": 1.4748,
    "longitude": 124.8421,
    "elevationMeters": 10,
    "timeZone": "Asia/Makassar"
  },
  {
    "id": "id-su",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "North Sumatra",
    "cityNe": "उत्तर सुमात्रा",
    "latitude": 3.5952,
    "longitude": 98.6722,
    "elevationMeters": 25,
    "timeZone": "Asia/Jakarta"
  },
  {
    "id": "id-pa",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "Papua",
    "cityNe": "पापुआ",
    "latitude": -2.5337,
    "longitude": 140.7181,
    "elevationMeters": 10,
    "timeZone": "Asia/Jayapura"
  },
  {
    "id": "id-ri",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "Riau",
    "cityNe": "रियाउ",
    "latitude": 0.5071,
    "longitude": 101.4478,
    "elevationMeters": 10,
    "timeZone": "Asia/Jakarta"
  },
  {
    "id": "id-kr",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "Riau Islands",
    "cityNe": "रियाउ टापु",
    "latitude": 0.9167,
    "longitude": 104.45,
    "elevationMeters": 10,
    "timeZone": "Asia/Jakarta"
  },
  {
    "id": "id-ks",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "South Kalimantan",
    "cityNe": "दक्षिण कालिमान्तान",
    "latitude": -3.3194,
    "longitude": 114.5908,
    "elevationMeters": 5,
    "timeZone": "Asia/Makassar"
  },
  {
    "id": "id-ps",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "South Papua",
    "cityNe": "दक्षिण पापुआ",
    "latitude": -8.4932,
    "longitude": 140.4018,
    "elevationMeters": 5,
    "timeZone": "Asia/Jayapura"
  },
  {
    "id": "id-sn",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "South Sulawesi",
    "cityNe": "दक्षिण सुलावेसी",
    "latitude": -5.1477,
    "longitude": 119.4327,
    "elevationMeters": 10,
    "timeZone": "Asia/Makassar"
  },
  {
    "id": "id-ss",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "South Sumatra",
    "cityNe": "दक्षिण सुमात्रा",
    "latitude": -2.9761,
    "longitude": 104.7754,
    "elevationMeters": 8,
    "timeZone": "Asia/Jakarta"
  },
  {
    "id": "id-sg",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "Southeast Sulawesi",
    "cityNe": "दक्षिणपूर्वी सुलावेसी",
    "latitude": -3.9985,
    "longitude": 122.5126,
    "elevationMeters": 10,
    "timeZone": "Asia/Makassar"
  },
  {
    "id": "id-pd",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "Southwest Papua",
    "cityNe": "दक्षिणपश्चिम पापुआ",
    "latitude": -0.8615,
    "longitude": 131.25,
    "elevationMeters": 10,
    "timeZone": "Asia/Jayapura"
  },
  {
    "id": "id-jb",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "West Java",
    "cityNe": "पश्चिम जाभा",
    "latitude": -6.9175,
    "longitude": 107.6191,
    "elevationMeters": 768,
    "timeZone": "Asia/Jakarta"
  },
  {
    "id": "id-kb",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "West Kalimantan",
    "cityNe": "पश्चिम कालिमान्तान",
    "latitude": -0.0263,
    "longitude": 109.3425,
    "elevationMeters": 5,
    "timeZone": "Asia/Jakarta"
  },
  {
    "id": "id-nb",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "West Nusa Tenggara",
    "cityNe": "पश्चिम नुसा तेङ्गारा",
    "latitude": -8.5833,
    "longitude": 116.1167,
    "elevationMeters": 15,
    "timeZone": "Asia/Makassar"
  },
  {
    "id": "id-pb",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "West Papua",
    "cityNe": "पश्चिम पापुआ",
    "latitude": -0.8615,
    "longitude": 134.062,
    "elevationMeters": 10,
    "timeZone": "Asia/Jayapura"
  },
  {
    "id": "id-sr",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "West Sulawesi",
    "cityNe": "पश्चिम सुलावेसी",
    "latitude": -2.677,
    "longitude": 118.888,
    "elevationMeters": 10,
    "timeZone": "Asia/Makassar"
  },
  {
    "id": "id-sb",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "West Sumatra",
    "cityNe": "पश्चिम सुमात्रा",
    "latitude": -0.9471,
    "longitude": 100.4172,
    "elevationMeters": 5,
    "timeZone": "Asia/Jakarta"
  },
  {
    "id": "id-yo",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "Yogyakarta",
    "cityNe": "योग्यकर्ता",
    "latitude": -7.7956,
    "longitude": 110.3695,
    "elevationMeters": 113,
    "timeZone": "Asia/Jakarta"
  },
  {
    "id": "id-bb",
    "country": "Indonesia",
    "countryNe": "इन्डोनेसिया",
    "city": "Bangka Belitung Islands",
    "cityNe": "बाङ्का बेलितुङ टापु",
    "latitude": -2.1316,
    "longitude": 106.1169,
    "elevationMeters": 10,
    "timeZone": "Asia/Jakarta"
  },
  {
    "id": "lk-cp",
    "country": "Sri Lanka",
    "countryNe": "श्रीलङ्का",
    "city": "Central",
    "cityNe": "मध्य",
    "latitude": 7.2906,
    "longitude": 80.6337,
    "elevationMeters": 500,
    "timeZone": "Asia/Colombo"
  },
  {
    "id": "lk-ep",
    "country": "Sri Lanka",
    "countryNe": "श्रीलङ्का",
    "city": "Eastern",
    "cityNe": "पूर्वी",
    "latitude": 8.5874,
    "longitude": 81.2152,
    "elevationMeters": 8,
    "timeZone": "Asia/Colombo"
  },
  {
    "id": "lk-nc",
    "country": "Sri Lanka",
    "countryNe": "श्रीलङ्का",
    "city": "North Central",
    "cityNe": "उत्तर मध्य",
    "latitude": 8.3114,
    "longitude": 80.4037,
    "elevationMeters": 81,
    "timeZone": "Asia/Colombo"
  },
  {
    "id": "lk-np",
    "country": "Sri Lanka",
    "countryNe": "श्रीलङ्का",
    "city": "Northern",
    "cityNe": "उत्तरी",
    "latitude": 9.6615,
    "longitude": 80.0255,
    "elevationMeters": 5,
    "timeZone": "Asia/Colombo"
  },
  {
    "id": "lk-nw",
    "country": "Sri Lanka",
    "countryNe": "श्रीलङ्का",
    "city": "North Western",
    "cityNe": "उत्तर पश्चिम",
    "latitude": 7.4863,
    "longitude": 80.3647,
    "elevationMeters": 116,
    "timeZone": "Asia/Colombo"
  },
  {
    "id": "lk-sg",
    "country": "Sri Lanka",
    "countryNe": "श्रीलङ्का",
    "city": "Sabaragamuwa",
    "cityNe": "सबरागमुवा",
    "latitude": 6.6828,
    "longitude": 80.3992,
    "elevationMeters": 130,
    "timeZone": "Asia/Colombo"
  },
  {
    "id": "lk-sp",
    "country": "Sri Lanka",
    "countryNe": "श्रीलङ्का",
    "city": "Southern",
    "cityNe": "दक्षिणी",
    "latitude": 6.0535,
    "longitude": 80.221,
    "elevationMeters": 10,
    "timeZone": "Asia/Colombo"
  },
  {
    "id": "lk-uv",
    "country": "Sri Lanka",
    "countryNe": "श्रीलङ्का",
    "city": "Uva",
    "cityNe": "उवा",
    "latitude": 6.9934,
    "longitude": 81.055,
    "elevationMeters": 680,
    "timeZone": "Asia/Colombo"
  },
  {
    "id": "lk-wp",
    "country": "Sri Lanka",
    "countryNe": "श्रीलङ्का",
    "city": "Western",
    "cityNe": "पश्चिमी",
    "latitude": 6.9271,
    "longitude": 79.8612,
    "elevationMeters": 7,
    "timeZone": "Asia/Colombo"
  },
  {
    "id": "my-jh",
    "country": "Malaysia",
    "countryNe": "मलेसिया",
    "city": "Johor",
    "cityNe": "जोहोर",
    "latitude": 1.4927,
    "longitude": 103.7414,
    "elevationMeters": 20,
    "timeZone": "Asia/Kuala_Lumpur"
  },
  {
    "id": "my-kd",
    "country": "Malaysia",
    "countryNe": "मलेसिया",
    "city": "Kedah",
    "cityNe": "केदाह",
    "latitude": 6.1248,
    "longitude": 100.3678,
    "elevationMeters": 10,
    "timeZone": "Asia/Kuala_Lumpur"
  },
  {
    "id": "my-kn",
    "country": "Malaysia",
    "countryNe": "मलेसिया",
    "city": "Kelantan",
    "cityNe": "केलान्तान",
    "latitude": 6.1254,
    "longitude": 102.2381,
    "elevationMeters": 10,
    "timeZone": "Asia/Kuala_Lumpur"
  },
  {
    "id": "my-ml",
    "country": "Malaysia",
    "countryNe": "मलेसिया",
    "city": "Malacca (Melaka)",
    "cityNe": "मलक्का",
    "latitude": 2.1896,
    "longitude": 102.2501,
    "elevationMeters": 10,
    "timeZone": "Asia/Kuala_Lumpur"
  },
  {
    "id": "my-ns",
    "country": "Malaysia",
    "countryNe": "मलेसिया",
    "city": "Negeri Sembilan",
    "cityNe": "नेगेरी सेम्बिलान",
    "latitude": 2.7258,
    "longitude": 101.9424,
    "elevationMeters": 50,
    "timeZone": "Asia/Kuala_Lumpur"
  },
  {
    "id": "my-ph",
    "country": "Malaysia",
    "countryNe": "मलेसिया",
    "city": "Pahang",
    "cityNe": "पहाङ",
    "latitude": 3.8077,
    "longitude": 103.326,
    "elevationMeters": 15,
    "timeZone": "Asia/Kuala_Lumpur"
  },
  {
    "id": "my-pn",
    "country": "Malaysia",
    "countryNe": "मलेसिया",
    "city": "Penang",
    "cityNe": "पेनाङ",
    "latitude": 5.4141,
    "longitude": 100.3288,
    "elevationMeters": 10,
    "timeZone": "Asia/Kuala_Lumpur"
  },
  {
    "id": "my-pk",
    "country": "Malaysia",
    "countryNe": "मलेसिया",
    "city": "Perak",
    "cityNe": "पेराक",
    "latitude": 4.5975,
    "longitude": 101.0901,
    "elevationMeters": 40,
    "timeZone": "Asia/Kuala_Lumpur"
  },
  {
    "id": "my-pl",
    "country": "Malaysia",
    "countryNe": "मलेसिया",
    "city": "Perlis",
    "cityNe": "पर्लिस",
    "latitude": 6.4414,
    "longitude": 100.1986,
    "elevationMeters": 10,
    "timeZone": "Asia/Kuala_Lumpur"
  },
  {
    "id": "my-sb",
    "country": "Malaysia",
    "countryNe": "मलेसिया",
    "city": "Sabah",
    "cityNe": "साबाह",
    "latitude": 5.9804,
    "longitude": 116.0735,
    "elevationMeters": 10,
    "timeZone": "Asia/Kuala_Lumpur"
  },
  {
    "id": "my-sr",
    "country": "Malaysia",
    "countryNe": "मलेसिया",
    "city": "Sarawak",
    "cityNe": "सारावाक",
    "latitude": 1.5533,
    "longitude": 110.3592,
    "elevationMeters": 10,
    "timeZone": "Asia/Kuala_Lumpur"
  },
  {
    "id": "my-sl",
    "country": "Malaysia",
    "countryNe": "मलेसिया",
    "city": "Selangor",
    "cityNe": "सेलाङ्गोर",
    "latitude": 3.0733,
    "longitude": 101.5185,
    "elevationMeters": 30,
    "timeZone": "Asia/Kuala_Lumpur"
  },
  {
    "id": "my-tr",
    "country": "Malaysia",
    "countryNe": "मलेसिया",
    "city": "Terengganu",
    "cityNe": "तेरेङ्गानु",
    "latitude": 5.3296,
    "longitude": 103.137,
    "elevationMeters": 10,
    "timeZone": "Asia/Kuala_Lumpur"
  },
  {
    "id": "my-kl",
    "country": "Malaysia",
    "countryNe": "मलेसिया",
    "city": "Kuala Lumpur",
    "cityNe": "कुआलालम्पुर",
    "latitude": 3.139,
    "longitude": 101.6869,
    "elevationMeters": 66,
    "timeZone": "Asia/Kuala_Lumpur"
  },
  {
    "id": "my-lb",
    "country": "Malaysia",
    "countryNe": "मलेसिया",
    "city": "Labuan",
    "cityNe": "लाबुआन",
    "latitude": 5.2831,
    "longitude": 115.2308,
    "elevationMeters": 10,
    "timeZone": "Asia/Kuala_Lumpur"
  },
  {
    "id": "my-pj",
    "country": "Malaysia",
    "countryNe": "मलेसिया",
    "city": "Putrajaya",
    "cityNe": "पुत्रजाया",
    "latitude": 2.9264,
    "longitude": 101.6964,
    "elevationMeters": 40,
    "timeZone": "Asia/Kuala_Lumpur"
  },
  {
    "id": "gb-eng",
    "country": "United Kingdom",
    "countryNe": "बेलायत",
    "city": "England",
    "cityNe": "इङ्ल्यान्ड",
    "latitude": 51.5074,
    "longitude": -0.1278,
    "elevationMeters": 15,
    "timeZone": "Europe/London"
  },
  {
    "id": "gb-sct",
    "country": "United Kingdom",
    "countryNe": "बेलायत",
    "city": "Scotland",
    "cityNe": "स्कटल्यान्ड",
    "latitude": 55.9533,
    "longitude": -3.1883,
    "elevationMeters": 47,
    "timeZone": "Europe/London"
  },
  {
    "id": "gb-wls",
    "country": "United Kingdom",
    "countryNe": "बेलायत",
    "city": "Wales",
    "cityNe": "वेल्स",
    "latitude": 51.4816,
    "longitude": -3.1791,
    "elevationMeters": 10,
    "timeZone": "Europe/London"
  },
  {
    "id": "gb-nir",
    "country": "United Kingdom",
    "countryNe": "बेलायत",
    "city": "Northern Ireland",
    "cityNe": "उत्तर आयरल्यान्ड",
    "latitude": 54.5973,
    "longitude": -5.9301,
    "elevationMeters": 10,
    "timeZone": "Europe/London"
  },
  {
    "id": "ae-az",
    "country": "United Arab Emirates",
    "countryNe": "संयुक्त अरब इमिरेट्स",
    "city": "Abu Dhabi",
    "cityNe": "अबु धाबी",
    "latitude": 24.4539,
    "longitude": 54.3773,
    "elevationMeters": 5,
    "timeZone": "Asia/Dubai"
  },
  {
    "id": "ae-du",
    "country": "United Arab Emirates",
    "countryNe": "संयुक्त अरब इमिरेट्स",
    "city": "Dubai",
    "cityNe": "दुबई",
    "latitude": 25.2048,
    "longitude": 55.2708,
    "elevationMeters": 5,
    "timeZone": "Asia/Dubai"
  },
  {
    "id": "ae-sh",
    "country": "United Arab Emirates",
    "countryNe": "संयुक्त अरब इमिरेट्स",
    "city": "Sharjah",
    "cityNe": "शारजाह",
    "latitude": 25.3463,
    "longitude": 55.4209,
    "elevationMeters": 5,
    "timeZone": "Asia/Dubai"
  },
  {
    "id": "ae-aj",
    "country": "United Arab Emirates",
    "countryNe": "संयुक्त अरब इमिरेट्स",
    "city": "Ajman",
    "cityNe": "अजमान",
    "latitude": 25.4052,
    "longitude": 55.5136,
    "elevationMeters": 5,
    "timeZone": "Asia/Dubai"
  },
  {
    "id": "ae-uq",
    "country": "United Arab Emirates",
    "countryNe": "संयुक्त अरब इमिरेट्स",
    "city": "Umm Al Quwain",
    "cityNe": "उम्म अल कुवैन",
    "latitude": 25.5647,
    "longitude": 55.5552,
    "elevationMeters": 5,
    "timeZone": "Asia/Dubai"
  },
  {
    "id": "ae-rk",
    "country": "United Arab Emirates",
    "countryNe": "संयुक्त अरब इमिरेट्स",
    "city": "Ras Al Khaimah",
    "cityNe": "रास अल खैमाह",
    "latitude": 25.7895,
    "longitude": 55.9432,
    "elevationMeters": 5,
    "timeZone": "Asia/Dubai"
  },
  {
    "id": "ae-fu",
    "country": "United Arab Emirates",
    "countryNe": "संयुक्त अरब इमिरेट्स",
    "city": "Fujairah",
    "cityNe": "फुजैराह",
    "latitude": 25.1288,
    "longitude": 56.3265,
    "elevationMeters": 10,
    "timeZone": "Asia/Dubai"
  },
  {
    "id": "au-nsw",
    "country": "Australia",
    "countryNe": "अस्ट्रेलिया",
    "city": "New South Wales",
    "cityNe": "न्यु साउथ वेल्स",
    "latitude": -33.8688,
    "longitude": 151.2093,
    "elevationMeters": 20,
    "timeZone": "Australia/Sydney"
  },
  {
    "id": "au-vic",
    "country": "Australia",
    "countryNe": "अस्ट्रेलिया",
    "city": "Victoria",
    "cityNe": "भिक्टोरिया",
    "latitude": -37.8136,
    "longitude": 144.9631,
    "elevationMeters": 31,
    "timeZone": "Australia/Melbourne"
  },
  {
    "id": "au-qld",
    "country": "Australia",
    "countryNe": "अस्ट्रेलिया",
    "city": "Queensland",
    "cityNe": "क्विन्सल्यान्ड",
    "latitude": -27.4698,
    "longitude": 153.0251,
    "elevationMeters": 27,
    "timeZone": "Australia/Brisbane"
  },
  {
    "id": "au-wa",
    "country": "Australia",
    "countryNe": "अस्ट्रेलिया",
    "city": "Western Australia",
    "cityNe": "पश्चिमी अस्ट्रेलिया",
    "latitude": -31.9505,
    "longitude": 115.8605,
    "elevationMeters": 15,
    "timeZone": "Australia/Perth"
  },
  {
    "id": "au-sa",
    "country": "Australia",
    "countryNe": "अस्ट्रेलिया",
    "city": "South Australia",
    "cityNe": "दक्षिण अस्ट्रेलिया",
    "latitude": -34.9285,
    "longitude": 138.6007,
    "elevationMeters": 50,
    "timeZone": "Australia/Adelaide"
  },
  {
    "id": "au-tas",
    "country": "Australia",
    "countryNe": "अस्ट्रेलिया",
    "city": "Tasmania",
    "cityNe": "तास्मानिया",
    "latitude": -42.8821,
    "longitude": 147.3272,
    "elevationMeters": 20,
    "timeZone": "Australia/Hobart"
  },
  {
    "id": "au-act",
    "country": "Australia",
    "countryNe": "अस्ट्रेलिया",
    "city": "Australian Capital Territory",
    "cityNe": "अस्ट्रेलियाली राजधानी क्षेत्र",
    "latitude": -35.2809,
    "longitude": 149.13,
    "elevationMeters": 577,
    "timeZone": "Australia/Sydney"
  },
  {
    "id": "au-nt",
    "country": "Australia",
    "countryNe": "अस्ट्रेलिया",
    "city": "Northern Territory",
    "cityNe": "उत्तरी क्षेत्र",
    "latitude": -12.4634,
    "longitude": 130.8456,
    "elevationMeters": 10,
    "timeZone": "Australia/Darwin"
  },
  {
    "id": "ca-ab",
    "country": "Canada",
    "countryNe": "क्यानडा",
    "city": "Alberta",
    "cityNe": "अल्बर्टा",
    "latitude": 53.5461,
    "longitude": -113.4938,
    "elevationMeters": 645,
    "timeZone": "America/Edmonton"
  },
  {
    "id": "ca-bc",
    "country": "Canada",
    "countryNe": "क्यानडा",
    "city": "British Columbia",
    "cityNe": "ब्रिटिश कोलम्बिया",
    "latitude": 48.4284,
    "longitude": -123.3656,
    "elevationMeters": 20,
    "timeZone": "America/Vancouver"
  },
  {
    "id": "ca-mb",
    "country": "Canada",
    "countryNe": "क्यानडा",
    "city": "Manitoba",
    "cityNe": "मानिटोबा",
    "latitude": 49.8951,
    "longitude": -97.1384,
    "elevationMeters": 239,
    "timeZone": "America/Winnipeg"
  },
  {
    "id": "ca-nb",
    "country": "Canada",
    "countryNe": "क्यानडा",
    "city": "New Brunswick",
    "cityNe": "न्यु ब्रन्सविक",
    "latitude": 45.9636,
    "longitude": -66.6431,
    "elevationMeters": 17,
    "timeZone": "America/Moncton"
  },
  {
    "id": "ca-nl",
    "country": "Canada",
    "countryNe": "क्यानडा",
    "city": "Newfoundland and Labrador",
    "cityNe": "न्युफाउन्डल्यान्ड र ल्याब्राडोर",
    "latitude": 47.5615,
    "longitude": -52.7126,
    "elevationMeters": 20,
    "timeZone": "America/St_Johns"
  },
  {
    "id": "ca-ns",
    "country": "Canada",
    "countryNe": "क्यानडा",
    "city": "Nova Scotia",
    "cityNe": "नोभा स्कोशिया",
    "latitude": 44.6488,
    "longitude": -63.5752,
    "elevationMeters": 20,
    "timeZone": "America/Halifax"
  },
  {
    "id": "ca-on",
    "country": "Canada",
    "countryNe": "क्यानडा",
    "city": "Ontario",
    "cityNe": "ओन्टारियो",
    "latitude": 43.6532,
    "longitude": -79.3832,
    "elevationMeters": 76,
    "timeZone": "America/Toronto"
  },
  {
    "id": "ca-pe",
    "country": "Canada",
    "countryNe": "क्यानडा",
    "city": "Prince Edward Island",
    "cityNe": "प्रिन्स एडवर्ड टापु",
    "latitude": 46.2382,
    "longitude": -63.1311,
    "elevationMeters": 10,
    "timeZone": "America/Halifax"
  },
  {
    "id": "ca-qc",
    "country": "Canada",
    "countryNe": "क्यानडा",
    "city": "Quebec",
    "cityNe": "क्युबेक",
    "latitude": 46.8139,
    "longitude": -71.208,
    "elevationMeters": 98,
    "timeZone": "America/Toronto"
  },
  {
    "id": "ca-sk",
    "country": "Canada",
    "countryNe": "क्यानडा",
    "city": "Saskatchewan",
    "cityNe": "सास्काचेवान",
    "latitude": 50.4452,
    "longitude": -104.6189,
    "elevationMeters": 577,
    "timeZone": "America/Regina"
  },
  {
    "id": "ca-nt",
    "country": "Canada",
    "countryNe": "क्यानडा",
    "city": "Northwest Territories",
    "cityNe": "उत्तरपश्चिम क्षेत्र",
    "latitude": 62.454,
    "longitude": -114.3718,
    "elevationMeters": 206,
    "timeZone": "America/Yellowknife"
  },
  {
    "id": "ca-nu",
    "country": "Canada",
    "countryNe": "क्यानडा",
    "city": "Nunavut",
    "cityNe": "नुनावुत",
    "latitude": 63.7467,
    "longitude": -68.517,
    "elevationMeters": 30,
    "timeZone": "America/Iqaluit"
  },
  {
    "id": "ca-yt",
    "country": "Canada",
    "countryNe": "क्यानडा",
    "city": "Yukon",
    "cityNe": "युकोन",
    "latitude": 60.7212,
    "longitude": -135.0568,
    "elevationMeters": 645,
    "timeZone": "America/Whitehorse"
  },
  {
    "id": "dk-84",
    "country": "Denmark",
    "countryNe": "डेनमार्क",
    "city": "Capital Region (Hovedstaden)",
    "cityNe": "राजधानी क्षेत्र",
    "latitude": 55.6761,
    "longitude": 12.5683,
    "elevationMeters": 14,
    "timeZone": "Europe/Copenhagen"
  },
  {
    "id": "dk-82",
    "country": "Denmark",
    "countryNe": "डेनमार्क",
    "city": "Central Denmark (Midtjylland)",
    "cityNe": "मध्य डेनमार्क",
    "latitude": 56.1629,
    "longitude": 10.2039,
    "elevationMeters": 20,
    "timeZone": "Europe/Copenhagen"
  },
  {
    "id": "dk-81",
    "country": "Denmark",
    "countryNe": "डेनमार्क",
    "city": "North Denmark (Nordjylland)",
    "cityNe": "उत्तर डेनमार्क",
    "latitude": 57.0488,
    "longitude": 9.9217,
    "elevationMeters": 10,
    "timeZone": "Europe/Copenhagen"
  },
  {
    "id": "dk-85",
    "country": "Denmark",
    "countryNe": "डेनमार्क",
    "city": "Zealand (Sjælland)",
    "cityNe": "जिल्यान्ड",
    "latitude": 55.6415,
    "longitude": 12.0803,
    "elevationMeters": 10,
    "timeZone": "Europe/Copenhagen"
  },
  {
    "id": "dk-83",
    "country": "Denmark",
    "countryNe": "डेनमार्क",
    "city": "Southern Denmark (Syddanmark)",
    "cityNe": "दक्षिण डेनमार्क",
    "latitude": 55.4038,
    "longitude": 10.4024,
    "elevationMeters": 10,
    "timeZone": "Europe/Copenhagen"
  },
  {
    "id": "nz-auk",
    "country": "New Zealand",
    "countryNe": "न्युजिल्यान्ड",
    "city": "Auckland",
    "cityNe": "अकल्यान्ड",
    "latitude": -36.8485,
    "longitude": 174.7633,
    "elevationMeters": 20,
    "timeZone": "Pacific/Auckland"
  },
  {
    "id": "nz-bop",
    "country": "New Zealand",
    "countryNe": "न्युजिल्यान्ड",
    "city": "Bay of Plenty",
    "cityNe": "बे अफ प्लान्टी",
    "latitude": -37.6878,
    "longitude": 176.1651,
    "elevationMeters": 10,
    "timeZone": "Pacific/Auckland"
  },
  {
    "id": "nz-can",
    "country": "New Zealand",
    "countryNe": "न्युजिल्यान्ड",
    "city": "Canterbury",
    "cityNe": "क्यान्टरबरी",
    "latitude": -43.5321,
    "longitude": 172.6362,
    "elevationMeters": 20,
    "timeZone": "Pacific/Auckland"
  },
  {
    "id": "nz-gis",
    "country": "New Zealand",
    "countryNe": "न्युजिल्यान्ड",
    "city": "Gisborne",
    "cityNe": "गिस्बोर्न",
    "latitude": -38.6623,
    "longitude": 178.0176,
    "elevationMeters": 10,
    "timeZone": "Pacific/Auckland"
  },
  {
    "id": "nz-hkb",
    "country": "New Zealand",
    "countryNe": "न्युजिल्यान्ड",
    "city": "Hawke's Bay",
    "cityNe": "हक्स बे",
    "latitude": -39.4928,
    "longitude": 176.912,
    "elevationMeters": 10,
    "timeZone": "Pacific/Auckland"
  },
  {
    "id": "nz-mwt",
    "country": "New Zealand",
    "countryNe": "न्युजिल्यान्ड",
    "city": "Manawatū-Whanganui",
    "cityNe": "मनवाटु-वङ्गनुई",
    "latitude": -40.3523,
    "longitude": 175.6082,
    "elevationMeters": 30,
    "timeZone": "Pacific/Auckland"
  },
  {
    "id": "nz-mbh",
    "country": "New Zealand",
    "countryNe": "न्युजिल्यान्ड",
    "city": "Marlborough",
    "cityNe": "मार्लबरो",
    "latitude": -41.5134,
    "longitude": 173.9612,
    "elevationMeters": 10,
    "timeZone": "Pacific/Auckland"
  },
  {
    "id": "nz-nsn",
    "country": "New Zealand",
    "countryNe": "न्युजिल्यान्ड",
    "city": "Nelson",
    "cityNe": "नेल्सन",
    "latitude": -41.2706,
    "longitude": 173.284,
    "elevationMeters": 10,
    "timeZone": "Pacific/Auckland"
  },
  {
    "id": "nz-ntl",
    "country": "New Zealand",
    "countryNe": "न्युजिल्यान्ड",
    "city": "Northland",
    "cityNe": "नर्थल्यान्ड",
    "latitude": -35.7275,
    "longitude": 174.3166,
    "elevationMeters": 10,
    "timeZone": "Pacific/Auckland"
  },
  {
    "id": "nz-ota",
    "country": "New Zealand",
    "countryNe": "न्युजिल्यान्ड",
    "city": "Otago",
    "cityNe": "ओटागो",
    "latitude": -45.8788,
    "longitude": 170.5028,
    "elevationMeters": 10,
    "timeZone": "Pacific/Auckland"
  },
  {
    "id": "nz-stl",
    "country": "New Zealand",
    "countryNe": "न्युजिल्यान्ड",
    "city": "Southland",
    "cityNe": "साउथल्यान्ड",
    "latitude": -46.4132,
    "longitude": 168.3538,
    "elevationMeters": 10,
    "timeZone": "Pacific/Auckland"
  },
  {
    "id": "nz-tki",
    "country": "New Zealand",
    "countryNe": "न्युजिल्यान्ड",
    "city": "Taranaki",
    "cityNe": "तारानाकी",
    "latitude": -39.0556,
    "longitude": 174.0752,
    "elevationMeters": 20,
    "timeZone": "Pacific/Auckland"
  },
  {
    "id": "nz-tas",
    "country": "New Zealand",
    "countryNe": "न्युजिल्यान्ड",
    "city": "Tasman",
    "cityNe": "तास्मान",
    "latitude": -41.2706,
    "longitude": 173.284,
    "elevationMeters": 10,
    "timeZone": "Pacific/Auckland"
  },
  {
    "id": "nz-wko",
    "country": "New Zealand",
    "countryNe": "न्युजिल्यान्ड",
    "city": "Waikato",
    "cityNe": "वाइकाटो",
    "latitude": -37.787,
    "longitude": 175.2793,
    "elevationMeters": 40,
    "timeZone": "Pacific/Auckland"
  },
  {
    "id": "nz-wgn",
    "country": "New Zealand",
    "countryNe": "न्युजिल्यान्ड",
    "city": "Wellington",
    "cityNe": "वेलिङ्टन",
    "latitude": -41.2865,
    "longitude": 174.7762,
    "elevationMeters": 20,
    "timeZone": "Pacific/Auckland"
  },
  {
    "id": "nz-wtc",
    "country": "New Zealand",
    "countryNe": "न्युजिल्यान्ड",
    "city": "West Coast",
    "cityNe": "वेस्ट कोस्ट",
    "latitude": -42.4504,
    "longitude": 171.2108,
    "elevationMeters": 10,
    "timeZone": "Pacific/Auckland"
  }
];

const PLACE_ALIASES: Record<string, string> = {
  "columbus-oh": "etna-oh",
  "new-york": "us-ny",
  "chicago": "us-il",
  "houston": "us-tx",
  "los-angeles": "us-ca",
  "kathmandu": "np-bagmati",
  "thimphu": "bt-thimphu",
  "pokhara": "np-gandaki",
  "biratnagar": "np-koshi",
  "lalitpur": "np-bagmati",
  "delhi": "in-dl",
  "mumbai": "in-mh",
  "kolkata": "in-wb",
  "varanasi": "in-up",
  "london": "gb-eng",
  "dubai": "ae-du",
  "toronto": "ca-on",
  "sydney": "au-nsw"
};

export function resolvePlaceId(id: string | undefined | null): string {
  if (!id) return DEFAULT_PLACE_ID;
  return PLACE_ALIASES[id] ?? id;
}

export function isKnownPlace(id: string | undefined | null): boolean {
  if (!id) return false;
  const resolved = resolvePlaceId(id);
  return PLACES.some((place) => place.id === resolved);
}

export function placeById(id: string | undefined | null): Place {
  const resolved = resolvePlaceId(id);
  return PLACES.find((place) => place.id === resolved) ?? PLACES[0];
}

const COUNTRY_HI: Record<string, string> = {
  "United States": "संयुक्त राज्य अमेरिका",
  India: "भारत",
  Nepal: "नेपाल",
  Bhutan: "भूटान",
  Bangladesh: "बांग्लादेश",
  Pakistan: "पाकिस्तान",
  Indonesia: "इंडोनेशिया",
  "Sri Lanka": "श्रीलंका",
  Malaysia: "मलेशिया",
  "United Kingdom": "यूनाइटेड किंगडम",
  "United Arab Emirates": "संयुक्त अरब अमीरात",
  Australia: "ऑस्ट्रेलिया",
  Canada: "कनाडा",
  Denmark: "डेनमार्क",
  "New Zealand": "न्यूज़ीलैंड",
};

export function placeLabel(place: Place, lang: "en" | "ne" | "hi"): string {
  if (lang === "ne") return `${place.cityNe}, ${place.countryNe}`;
  if (lang === "hi") return `${place.cityHi ?? place.cityNe}, ${COUNTRY_HI[place.country] ?? place.countryNe}`;
  return `${place.city}, ${place.country}`;
}

function distanceKm(latitude: number, longitude: number, place: Place) {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const dLat = toRad(place.latitude - latitude);
  const dLon = toRad(place.longitude - longitude);
  const lat1 = toRad(latitude);
  const lat2 = toRad(place.latitude);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function nearestPlace(latitude: number, longitude: number): Place {
  let best = PLACES[0];
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const place of PLACES) {
    const distance = distanceKm(latitude, longitude, place);
    if (distance < bestDistance) {
      best = place;
      bestDistance = distance;
    }
  }
  return best;
}

export function countriesInOrder(): string[] {
  return [...new Set(PLACES.map((place) => place.country))];
}
