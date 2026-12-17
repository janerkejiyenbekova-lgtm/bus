export interface LatLng {
  lat: number;
  lng: number;
}

const EARTH_RADIUS_M = 6_371_000;
const METERS_PER_DEG_LAT = 111_320;

const toRad = (deg: number): number => (deg * Math.PI) / 180;

/** Ikki nuqta orasidagi masofa (metr) — Haversine formulasi. */
export function haversineMeters(a: LatLng, b: LatLng): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

/**
 * Poliliniyaning boshidan har bir nuqtagacha bo'lgan kumulyativ masofani
 * (metrda) hisoblaydi. cumulative[0] = 0, oxirgisi = umumiy uzunlik.
 */
export function buildPolylineMetrics(points: LatLng[]): {
  cumulative: number[];
  lengthM: number;
} {
  const cumulative: number[] = [0];
  for (let i = 1; i < points.length; i++) {
    cumulative.push(
      cumulative[i - 1] + haversineMeters(points[i - 1], points[i]),
    );
  }
  return { cumulative, lengthM: cumulative[cumulative.length - 1] ?? 0 };
}

/**
 * Poliliniyada `distanceM` masofadagi koordinatani qaytaradi.
 * Masofa uzunlikdan oshsa, boshiga qaytadi (aylana marshrut).
 */
export function pointAtDistance(
  points: LatLng[],
  cumulative: number[],
  distanceM: number,
): LatLng {
  const total = cumulative[cumulative.length - 1] ?? 0;
  if (total === 0) return { lat: points[0].lat, lng: points[0].lng };

  const d = ((distanceM % total) + total) % total;

  let i = 1;
  while (i < cumulative.length - 1 && cumulative[i] < d) i++;

  const segStart = cumulative[i - 1];
  const segLen = cumulative[i] - segStart;
  const t = segLen === 0 ? 0 : (d - segStart) / segLen;
  const a = points[i - 1];
  const b = points[i];

  return {
    lat: a.lat + (b.lat - a.lat) * t,
    lng: a.lng + (b.lng - a.lng) * t,
  };
}

export interface SnapResult {
  distanceAlongM: number;
  offsetM: number;
}

/** Shu farqdan kichik bo'lsa ikki segment "teng yaqin" hisoblanadi (metr) */
const SNAP_TIE_TOLERANCE_M = 30;

/**
 * Berilgan GPS nuqtani poliliniyaga "yopishtiradi" (map matching).
 * distanceAlongM — marshrut boshidan shu nuqtagacha masofa,
 * offsetM — nuqtaning marshrutdan eng yaqin masofasi.
 *
 * Avtobus bir ko'chadan borib-qaytsa, nuqta ikkala yo'nalishga ham yaqin
 * bo'ladi. Shunda `previousDistanceM` berilgan bo'lsa, avtobusning oldingi
 * joyidan oldinga eng kam siljigan nomzod tanlanadi (orqaga sakramaydi).
 */
export function snapToPolyline(
  points: LatLng[],
  cumulative: number[],
  p: LatLng,
  previousDistanceM?: number,
): SnapResult {
  const candidates = segmentProjections(points, cumulative, p);
  if (candidates.length === 0) return { distanceAlongM: 0, offsetM: Number.POSITIVE_INFINITY };

  const bestOffset = Math.min(...candidates.map((c) => c.offsetM));
  const close = candidates.filter((c) => c.offsetM <= bestOffset + SNAP_TIE_TOLERANCE_M);

  if (previousDistanceM === undefined || close.length === 1) {
    return close.reduce((a, b) => (b.offsetM < a.offsetM ? b : a));
  }

  const total = cumulative[cumulative.length - 1] ?? 0;
  const forward = (c: SnapResult) =>
    total > 0 ? (((c.distanceAlongM - previousDistanceM) % total) + total) % total : 0;
  return close.reduce((a, b) => (forward(b) < forward(a) ? b : a));
}

/** Nuqtaning har bir segmentga proyeksiyasi */
function segmentProjections(points: LatLng[], cumulative: number[], p: LatLng): SnapResult[] {
  const result: SnapResult[] = [];

  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];

    // Kichik hududlar uchun tekis (local) koordinatalar metrda
    const kx = METERS_PER_DEG_LAT * Math.cos(toRad(a.lat));
    const ky = METERS_PER_DEG_LAT;
    const bx = (b.lng - a.lng) * kx;
    const by = (b.lat - a.lat) * ky;
    const px = (p.lng - a.lng) * kx;
    const py = (p.lat - a.lat) * ky;

    const denom = bx * bx + by * by;
    const t =
      denom === 0
        ? 0
        : Math.min(1, Math.max(0, (px * bx + py * by) / denom));

    result.push({
      distanceAlongM: cumulative[i] + t * (cumulative[i + 1] - cumulative[i]),
      offsetM: Math.hypot(px - t * bx, py - t * by),
    });
  }

  return result;
}
