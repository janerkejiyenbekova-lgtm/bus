import { routeColor } from '../utils/format';

export function RouteBadge({ code, large = false }: { code: string; large?: boolean }) {
  return (
    <span
      className={`route-badge${large ? ' route-badge--lg' : ''}`}
      style={{ backgroundColor: routeColor(code) }}
      title={`${code}-yo'nalish`}
    >
      {code}
    </span>
  );
}
