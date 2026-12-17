/** Server javobidan beri o'tgan vaqtni hisobga olgan holda qolgan soniyalar */
export function liveSeconds(etaSeconds: number, fetchedAt: number, now: number): number {
  if (!fetchedAt) return etaSeconds;
  return Math.max(0, etaSeconds - Math.floor((now - fetchedAt) / 1000));
}

export function formatEta(seconds: number): string {
  if (seconds < 30) return 'Hozir';
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} daq`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} soat ${m} daq` : `${h} soat`;
}

export function formatEtaPrecise(seconds: number): string {
  if (seconds < 30) return 'Hozir keladi';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m >= 60) return formatEta(seconds);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export type EtaTone = 'now' | 'soon' | 'later';

export function etaTone(seconds: number): EtaTone {
  if (seconds < 90) return 'now';
  if (seconds < 600) return 'soon';
  return 'later';
}

export function formatClock(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

export function formatStopsBefore(n: number): string {
  if (n === 0) return 'keyingi bekat';
  return `oldida ${n} ta bekat`;
}

export function timeAgo(iso: string, now: number): string {
  const s = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  if (s < 60) return `${s} s oldin`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m} daq oldin`;
  return `${Math.round(m / 60)} soat oldin`;
}

/** Yo'nalish raqamidan barqaror rang */
export function routeColor(code: string): string {
  let hash = 0;
  for (const ch of code) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  const palette = ['#2563eb', '#16a34a', '#dc2626', '#9333ea', '#ea580c', '#0891b2', '#c026d3', '#4f46e5'];
  return palette[hash % palette.length];
}
