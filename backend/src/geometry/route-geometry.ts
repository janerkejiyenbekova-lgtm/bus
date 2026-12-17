import { buildPolylineMetrics, LatLng } from '../common/geo';

export interface GeometryStop extends LatLng {
  id: string;
  name: string;
  code: string;
}

/**
 * Yo'nalishning hisoblangan geometriyasi.
 * polyline — bekatlar + oxirida boshlang'ich nuqtaga qaytish nuqtasi.
 * cumulative[i] — i-bekatgacha masofa (metr); cumulative[n] = lengthM.
 */
export interface RouteGeometry {
  id: string;
  code: string;
  name: string;
  avgSpeedKmh: number;
  dwellSeconds: number;
  stops: GeometryStop[];
  polyline: LatLng[];
  cumulative: number[];
  lengthM: number;
}

export function buildRouteGeometry(
  route: {
    id: string;
    code: string;
    name: string;
    avgSpeedKmh: number;
    dwellSeconds: number;
  },
  stops: GeometryStop[],
): RouteGeometry {
  if (stops.length < 2) {
    throw new Error(`Yo'nalish ${route.code} uchun kamida 2 ta bekat kerak`);
  }

  const polyline: LatLng[] = [
    ...stops.map((s) => ({ lat: s.lat, lng: s.lng })),
    { lat: stops[0].lat, lng: stops[0].lng },
  ];
  const { cumulative, lengthM } = buildPolylineMetrics(polyline);

  return { ...route, stops, polyline, cumulative, lengthM };
}

/** Bekatlarning marshrut boshidan masofasi (aylana nuqtasisiz). */
export function stopDistances(geometry: RouteGeometry): number[] {
  return geometry.cumulative.slice(0, geometry.stops.length);
}
