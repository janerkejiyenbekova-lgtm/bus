export interface Stop {
  id: string;
  name: string;
  code: string;
  lat: number;
  lng: number;
  /** Faqat "yaqin bekatlar" javobida */
  distanceM?: number;
}

export interface RouteSummary {
  id: string;
  code: string;
  name: string;
  avgSpeedKmh: number;
  dwellSeconds: number;
  stopCount: number;
  lengthM: number;
}

export interface Bus {
  id: string;
  plateNumber: string;
  routeId: string;
  routeCode: string;
  routeDistanceM: number;
  speedKmh: number;
  lat: number | null;
  lng: number | null;
  lastSeenAt: string;
  source: 'simulation' | 'gps';
  isActive: boolean;
}

export interface Arrival {
  busId: string;
  plateNumber: string;
  routeId: string;
  routeCode: string;
  routeName: string;
  etaSeconds: number;
  etaMinutes: number;
  arrivalAt: string;
  stopsBefore: number;
  distanceMeters: number;
  speedKmh: number;
  lastSeenAt: string;
}

export interface StopArrivals {
  stop: Stop;
  generatedAt: string;
  arrivals: Arrival[];
}

export interface BusEta {
  bus: { id: string; plateNumber: string; routeId: string; routeCode: string; speedKmh: number };
  generatedAt: string;
  etas: {
    stop: { id: string; name: string; code: string };
    order: number;
    etaSeconds: number;
    etaMinutes: number;
    arrivalAt: string;
    stopsBefore: number;
    distanceMeters: number;
  }[];
}

export interface RouteTimeline {
  route: { id: string; code: string; name: string };
  generatedAt: string;
  stops: {
    order: number;
    stop: Stop;
    nextArrival: {
      busId: string;
      plateNumber: string;
      etaSeconds: number;
      etaMinutes: number;
      arrivalAt: string;
      stopsBefore: number;
    } | null;
  }[];
}

export interface PlanOption {
  route: { id: string; code: string; name: string };
  distanceMeters: number;
  rideSeconds: number;
  stopsBetween: number;
  waitSeconds: number | null;
  totalSeconds: number | null;
  nextBus: { busId: string; plateNumber: string; arrivalAt: string } | null;
}

export interface PlanResult {
  from: { id: string; name: string; code: string };
  to: { id: string; name: string; code: string };
  generatedAt: string;
  options: PlanOption[];
}
