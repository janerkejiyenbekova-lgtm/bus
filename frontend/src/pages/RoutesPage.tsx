import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { RouteBadge } from '../components/RouteBadge';
import { PageHeader } from '../components/PageHeader';
import { Empty, ErrorBox, Loading } from '../components/States';
import { useApi } from '../hooks/useApi';
import { formatDistance } from '../utils/format';

export function RoutesPage() {
  const { data, error, loading, reload } = useApi('routes', (signal) => api.routes(signal));

  return (
    <>
      <PageHeader title="Yo'nalishlar" subtitle="Yo'nalishni tanlab, har bir bekatga keyingi avtobus qachon kelishini ko'ring." />
      {error ? (
        <ErrorBox message={error} onRetry={reload} />
      ) : loading || !data ? (
        <Loading />
      ) : data.length === 0 ? (
        <Empty title="Yo'nalishlar hali qo'shilmagan">Backendda `npm run seed` ni ishga tushiring.</Empty>
      ) : (
        <div className="grid">
          {data.map((r) => (
            <Link key={r.id} to={`/routes/${r.id}`} className="card route-card">
              <RouteBadge code={r.code} large />
              <div>
                <div className="route-card__name">{r.name}</div>
                <div className="route-card__meta">
                  {r.stopCount} ta bekat · {formatDistance(r.lengthM)} · ~{r.avgSpeedKmh} km/soat
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
