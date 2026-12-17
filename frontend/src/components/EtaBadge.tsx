import { etaTone, formatEta, formatEtaPrecise } from '../utils/format';

/** Rangli ETA: yashil — juda yaqin, sariq — 10 daqiqagacha, kulrang — keyinroq */
export function EtaBadge({ seconds, precise = false }: { seconds: number; precise?: boolean }) {
  const tone = etaTone(seconds);
  return (
    <span className={`eta eta--${tone}`}>
      {tone === 'now' && <span className="eta__pulse" aria-hidden="true" />}
      {precise && seconds < 600 ? formatEtaPrecise(seconds) : formatEta(seconds)}
    </span>
  );
}
