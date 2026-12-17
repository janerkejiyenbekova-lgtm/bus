import type { ReactNode } from 'react';
import { Icon } from './Icon';

export function Loading({ label = 'Yuklanmoqda…' }: { label?: string }) {
  return (
    <div className="state" role="status">
      <span className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="state state--error" role="alert">
      <strong>Xatolik</strong>
      <span>{message}</span>
      {onRetry && (
        <button type="button" className="btn btn--ghost" onClick={onRetry}>
          <Icon name="refresh" size={16} /> Qayta urinish
        </button>
      )}
    </div>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="state state--empty">
      <Icon name="bus" size={36} className="state__icon" />
      <strong>{title}</strong>
      {children && <span>{children}</span>}
    </div>
  );
}

export function LiveIndicator({ fetchedAt, now, intervalSec }: { fetchedAt: number; now: number; intervalSec: number }) {
  const ago = fetchedAt ? Math.max(0, Math.round((now - fetchedAt) / 1000)) : null;
  return (
    <div className="live">
      <span className="live__dot" aria-hidden="true" />
      Jonli · har {intervalSec} soniyada yangilanadi
      {ago !== null && <span className="live__ago"> · {ago} s oldin</span>}
    </div>
  );
}
