import type {
  Bus,
  BusEta,
  PlanResult,
  RouteSummary,
  RouteTimeline,
  Stop,
  StopArrivals,
} from './types';

export const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? '/api').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

async function request<T>(path: string, signal?: AbortSignal): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      headers: { Accept: 'application/json' },
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    throw new ApiError('Serverga ulanib bo\'lmadi. Backend ishga tushganini tekshiring.', 0);
  }

  if (!res.ok) {
    let message = `Xato: ${res.status}`;
    try {
      const body = (await res.json()) as { message?: string | string[] };
      if (Array.isArray(body.message)) message = body.message.join(', ');
      else if (body.message) message = body.message;
    } catch {
      /* JSON bo'lmagan javob */
    }
    throw new ApiError(message, res.status);
  }

  return (await res.json()) as T;
}

const q = (params: Record<string, string | number | undefined>): string => {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== '') sp.set(k, String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : '';
};

export const api = {
  stops: (search?: string, signal?: AbortSignal) =>
    request<Stop[]>(`/stops${q({ search })}`, signal),
  nearbyStops: (lat: number, lng: number, radius = 1500, signal?: AbortSignal) =>
    request<Stop[]>(`/stops/nearby${q({ lat, lng, radius })}`, signal),
  routes: (signal?: AbortSignal) => request<RouteSummary[]>('/routes', signal),
  busesOnRoute: (routeId: string, signal?: AbortSignal) =>
    request<Bus[]>(`/buses${q({ routeId })}`, signal),
  stopArrivals: (stopId: string, signal?: AbortSignal) =>
    request<StopArrivals>(`/navigation/stops/${stopId}/arrivals?limit=20`, signal),
  busEta: (busId: string, signal?: AbortSignal) =>
    request<BusEta>(`/navigation/buses/${busId}/eta`, signal),
  routeTimeline: (routeId: string, signal?: AbortSignal) =>
    request<RouteTimeline>(`/navigation/routes/${routeId}/timeline`, signal),
  plan: (fromStopId: string, toStopId: string, signal?: AbortSignal) =>
    request<PlanResult>(`/navigation/planner${q({ fromStopId, toStopId })}`, signal),
};
