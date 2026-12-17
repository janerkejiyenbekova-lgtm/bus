import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { EtaBadge } from '../components/EtaBadge';
import { PageHeader } from '../components/PageHeader';
import { RouteBadge } from '../components/RouteBadge';
import { ErrorBox, LiveIndicator, Loading } from '../components/States';
import { useApi } from '../hooks/useApi';
import { useNow } from '../hooks/useNow';
import { formatClock, formatDistance, liveSeconds } from '../utils/format';

const REFRESH_SEC = 10;

export function BusPage() {
  const { busId = '' } = useParams();
  const { data, error, loading, fetchedAt, reload } = useApi(
    `bus:${busId}`,
    (s) => api.busEta(busId, s),
    REFRESH_SEC * 1000,
  );
  const now = useNow();

  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;
  if (loading || !data) return <Loading />;

  return (
    <>
      <PageHeader
        backTo={`/routes/${data.bus.routeId}`}
        backLabel="Yo'nalish"
        title={
          <span className="title-with-badge">
            <RouteBadge code={data.bus.routeCode} large /> <span className="plate plate--lg">{data.bus.plateNumber}</span>
          </span>
        }
        subtitle={`Joriy tezlik: ${data.bus.speedKmh} km/soat`}
      />
      <LiveIndicator fetchedAt={fetchedAt} now={now} intervalSec={REFRESH_SEC} />

      <h2 className="section__title">Qaysi bekatga qachon yetib boradi</h2>
      <ul className="list">
        {data.etas.map((e, i) => {
          const secs = liveSeconds(e.etaSeconds, fetchedAt, now);
          return (
            <li key={e.stop.id}>
              <Link to={`/stops/${e.stop.id}`} className={`list-item${i === 0 ? ' list-item--highlight' : ''}`}>
                <span className="list-item__index">{i + 1}</span>
                <span className="list-item__body">
                  <span className="list-item__title">{e.stop.name}</span>
                  <span className="list-item__meta">
                    {i === 0 ? 'Keyingi bekat' : `oldida ${e.stopsBefore} ta bekat`} · {formatDistance(e.distanceMeters)}
                  </span>
                </span>
                <span className="list-item__eta">
                  <EtaBadge seconds={secs} />
                  <span className="list-item__meta">{formatClock(e.arrivalAt)}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
