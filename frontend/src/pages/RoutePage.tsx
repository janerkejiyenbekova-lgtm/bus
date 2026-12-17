import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { EtaBadge } from '../components/EtaBadge';
import { PageHeader } from '../components/PageHeader';
import { RouteBadge } from '../components/RouteBadge';
import { ErrorBox, LiveIndicator, Loading } from '../components/States';
import { useApi } from '../hooks/useApi';
import { useNow } from '../hooks/useNow';
import { formatClock, liveSeconds, routeColor } from '../utils/format';

const REFRESH_SEC = 10;

export function RoutePage() {
  const { routeId = '' } = useParams();
  const timeline = useApi(`timeline:${routeId}`, (s) => api.routeTimeline(routeId, s), REFRESH_SEC * 1000);
  const buses = useApi(`buses:${routeId}`, (s) => api.busesOnRoute(routeId, s), 30_000);
  const now = useNow();

  const { data, error, loading, fetchedAt, reload } = timeline;
  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;
  if (loading || !data) return <Loading />;

  const color = routeColor(data.route.code);

  return (
    <>
      <PageHeader
        backTo="/routes"
        backLabel="Yo'nalishlar"
        title={
          <span className="title-with-badge">
            <RouteBadge code={data.route.code} large /> {data.route.name}
          </span>
        }
        subtitle={`${data.stops.length} ta bekat · aylana yo'nalish`}
      />
      <LiveIndicator fetchedAt={fetchedAt} now={now} intervalSec={REFRESH_SEC} />

      {buses.data && buses.data.length > 0 && (
        <div className="bus-chips">
          <span className="bus-chips__label">Yo'nalishdagi avtobuslar:</span>
          {buses.data.map((b) => (
            <Link key={b.id} to={`/buses/${b.id}`} className="chip chip--link">
              <span className="plate">{b.plateNumber}</span>
              {b.source === 'gps' && <span className="chip__tag">GPS</span>}
            </Link>
          ))}
        </div>
      )}

      <ol className="timeline" style={{ ['--route-color' as string]: color }}>
        {data.stops.map((s) => {
          const next = s.nextArrival;
          const secs = next ? liveSeconds(next.etaSeconds, fetchedAt, now) : null;
          return (
            <li key={s.stop.id} className="timeline__item">
              <span className="timeline__dot" aria-hidden="true" />
              <div className="timeline__content">
                <Link to={`/stops/${s.stop.id}`} className="timeline__stop">
                  {s.stop.name}
                </Link>
                <span className="timeline__code">{s.stop.code}</span>
              </div>
              <div className="timeline__eta">
                {next && secs !== null ? (
                  <>
                    <EtaBadge seconds={secs} />
                    <span className="timeline__sub">
                      {next.plateNumber} · {formatClock(next.arrivalAt)}
                    </span>
                  </>
                ) : (
                  <span className="muted">Avtobus yo'q</span>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}
