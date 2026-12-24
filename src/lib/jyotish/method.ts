/**
 * Calculation method, written so the owner can see what is classical and what is modern.
 *
 * Siddhanta Shiromani (Bhaskara II, 1150 CE), in the Ganitadhyaya and Goladhyaya,
 * defines the astronomical quantities used here:
 * - tithi from the Moon-Sun elongation, one tithi for each 12 degrees;
 * - nakshatra from the Moon's longitude, one nakshatra for each 13 degrees 20 minutes;
 * - yoga from the sum of the Sun and Moon longitudes, one yoga for each 13 degrees 20 minutes;
 * - karana as half a tithi, 6 degrees;
 * - ghadi and pala counted from local sunrise, 60 ghadi in a day, 60 pala in a ghadi,
 *   so one ghadi is 24 minutes and one pala is 24 seconds.
 *
 * Siddhanta Shiromani computes planetary longitudes with its own mean motions,
 * equations, and precession. Those medieval parameters are not used. Apparent
 * geocentric ecliptic longitudes come from astronomy-engine, then the Lahiri
 * (Chitrapaksha) ayanamsa is subtracted to give sidereal longitudes. The limb
 * definitions above stay the Siddhanta ones.
 *
 * Lahiri ayanamsa: mean value 23.857092 degrees at J2000, advanced with the IAU 2006
 * precession polynomial and nutation in longitude. This matches published Swiss
 * Ephemeris Lahiri values to a few arcseconds. It is an approximation of
 * SE_SIDM_LAHIRI, not the Swiss Ephemeris binary.
 *
 * Rahu and Ketu are the mean lunar nodes, treated as always retrograde.
 * Sunrise and sunset use astronomy-engine SearchRiseSet with the city's latitude,
 * longitude, and a stated elevation, including standard refraction.
 *
 * Civil Bikram Sambat dates use the published month-length table from
 * nepali-date-converter 3.4.2, epoch 1 Baisakh 2000 BS = 14 April 1943.
 * Shaka dates use the Indian national calendar. Nepal Sambat uses the lunar month
 * and tithi at local sunrise, with the year counted from 879 CE and the new year
 * at Kartik Shukla Pratipada.
 *
 * Festivals and vratas use the tithi at local sunrise and the Purnimanta lunar
 * month shown on the patro. Ekadashi names follow the month and paksha, such as
 * Saphala Ekadashi on Pausha Krishna Ekadashi. Sankranti is the day the Sun
 * enters the next sidereal rashi before the following sunrise.
 *
 * Chandra gochar houses follow the owner's rule: 1, 3, 6, 7, 10, 11 favourable;
 * 2, 4, 5, 9, 12 caution; 8 Chandrashtama. Other graha houses follow common
 * gochara tables. Rahu kalam, Yamaganda, Gulika, and Abhijit are the usual
 * daytime divisions shown on a patro; they are not planetary calculations from
 * Siddhanta Shiromani.
 */
export const JYOTISH_METHOD = "siddhanta-limbs-modern-ephemeris";
