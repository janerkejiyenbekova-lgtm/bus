import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from './Icon';

export function PageHeader({
  title,
  subtitle,
  backTo,
  backLabel = 'Orqaga',
  aside,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  backTo?: string;
  backLabel?: string;
  aside?: ReactNode;
}) {
  return (
    <div className="page-header">
      {backTo && (
        <Link to={backTo} className="back-link">
          <Icon name="back" size={18} /> {backLabel}
        </Link>
      )}
      <div className="page-header__row">
        <div>
          <h1 className="page-title">{title}</h1>
          {subtitle && <p className="page-subtitle">{subtitle}</p>}
        </div>
        {aside}
      </div>
    </div>
  );
}
