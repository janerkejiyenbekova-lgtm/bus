import { RouteGeometry, stopDistances } from '../geometry/route-geometry';

/** Shu tezlikdan past bo'lsa avtobus harakatda emas deb hisoblanadi */
const MIN_MOVING_SPEED_KMH = 3;
/** Bu masofadan kam farq — "bekatda turibdi" deb hisoblanadi (metr) */
const ARRIVED_THRESHOLD_M = 0.5;

const kmhToMps = (kmh: number): number => (kmh * 1000) / 3600;

const mod = (x: number, m: number): number => (m > 0 ? ((x % m) + m) % m : 0);

/** Joriy (GPS) tezlikning ETA dagi ulushi; qolgani yo'nalishning o'rtacha tezligi */
const OBSERVED_SPEED_WEIGHT = 0.6;

/**
 * ETA uchun tezlik. Bitta GPS o'lchovi shovqinli bo'lgani uchun joriy tezlik
 * yo'nalishning o'rtacha tezligi bilan aralashtiriladi. Avtobus to'xtab
 * turgan bo'lsa (tirbandlik, svetofor) faqat o'rtacha tezlik ishlatiladi.
 */
export function effectiveSpeedKmh(busSpeedKmh: number, routeAvgSpeedKmh: number): number {
  if (busSpeedKmh < MIN_MOVING_SPEED_KMH) return routeAvgSpeedKmh;
  return OBSERVED_SPEED_WEIGHT * busSpeedKmh + (1 - OBSERVED_SPEED_WEIGHT) * routeAvgSpeedKmh;
}

/**
 * Avtobus pozitsiyasidan KEYIN keladigan birinchi bekat indeksi.
 * Avtobus bekatning ustida turgan bo'lsa, o'sha bekat "orqada" qoladi.
 * Hech bir bekat oldinda bo'lmasa (aylana oxiri), 0-bekat keyingi bo'ladi.
 */
export function firstStopAhead(stopDist: number[], busPos: number): number {
  const i = stopDist.findIndex((d) => d > busPos);
  return i === -1 ? 0 : i;
}

export interface EtaEstimate {
  /** Avtobusdan bekatgacha masofa, metr */
  distanceM: number;
  /** Taxminiy yetib kelish vaqti, soniya (harakat + bekatlarda to'xtash) */
  seconds: number;
  /** Avtobus yo'lida manzilgacha nechta oraliq bekat bor */
  stopsBefore: number;
}

/**
 * Avtobusning hozirgi holatidan `targetIndex`-bekatgacha ETA.
 * Yo'nalish aylana bo'lgani uchun masofa modul bilan hisoblanadi.
 */
export function estimateEta(
  geom: RouteGeometry,
  busPos: number,
  busSpeedKmh: number,
  targetIndex: number,
): EtaEstimate {
  const n = geom.stops.length;
  const stopDist = stopDistances(geom);

  const distanceM = mod(stopDist[targetIndex] - busPos, geom.lengthM);
  if (distanceM < ARRIVED_THRESHOLD_M) {
    return { distanceM: 0, seconds: 0, stopsBefore: 0 };
  }

  const ahead = firstStopAhead(stopDist, busPos);
  const stopsBefore = (targetIndex - ahead + n) % n;

  const speed = effectiveSpeedKmh(busSpeedKmh, geom.avgSpeedKmh);
  const seconds = distanceM / kmhToMps(speed) + stopsBefore * geom.dwellSeconds;

  return {
    distanceM: Math.round(distanceM),
    seconds: Math.round(seconds),
    stopsBefore,
  };
}

/**
 * Yo'nalish bo'yicha `fromIndex` dan `toIndex` gacha yo'l vaqti (yo'lovchi
 * o'tirgan holda). Oraliq bekatlarda to'xtash hisobga olinadi.
 */
export function rideEstimate(
  geom: RouteGeometry,
  fromIndex: number,
  toIndex: number,
): { distanceM: number; seconds: number; stopsBetween: number } {
  const n = geom.stops.length;
  const stopDist = stopDistances(geom);
  const distanceM = mod(stopDist[toIndex] - stopDist[fromIndex], geom.lengthM);
  const stopsBetween = Math.max(0, ((toIndex - fromIndex + n) % n) - 1);
  const seconds =
    distanceM / kmhToMps(geom.avgSpeedKmh) + stopsBetween * geom.dwellSeconds;
  return {
    distanceM: Math.round(distanceM),
    seconds: Math.round(seconds),
    stopsBetween,
  };
}
