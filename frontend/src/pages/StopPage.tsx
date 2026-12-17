import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { EtaBadge } from '../components/EtaBadge';
import { Icon } from '../components/Icon';
import { PageHeader } from '../components/PageHeader';
import { RouteBadge } from '../components/RouteBadge';
import { Empty, ErrorBox, LiveIndicator, Loading } from '../components/States';
import { useApi } from '../hooks/useApi';
import { useNow } from '../hooks/useNow';
import { formatClock, formatDistance, formatStopsBefore, liveSeconds } from '../utils/format';

const REFRESH_SEC = 10;

export function StopPage() {
  const { stopId = '' } = useParams();
  const { data, error, loading, fetchedAt, reload } = useApi(
    `arrivals:${stopId}`,
    (signal) => api.stopArrivals(stopId, signal),
    REFRESH_SEC * 1000,
  );
  const now = useNow();

  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;
  if (loading || !data) return <Loading label="Kelish vaqtlari hisoblanmoqda…" />;

  return (
    <>
      <PageHeader
        backTo="/"
        backLabel="Bekatlar"
        title={data.stop.name}
        subtitle={<>Bekat kodi: {data.stop.code}</>}
        aside={
          <Link to={`/planner?from=${data.stop.id}`} className="btn btn--primary">
            <Icon name="swap" size={18} /> Shu yerdan yo'l
          </Link>
        }
      />
      <LiveIndicator fetchedAt={fetchedAt} now={now} intervalSec={REFRESH_SEC} />
      {error && <p className="warning">Yangilashda xato: {error}. Oxirgi ma'lumot ko'rsatilmoqda.</p>}

      {data.arrivals.length === 0 ? (
        <Empty title="Hozircha faol avtobus yo'q">
          Bu bekatdan o'tadigan avtobuslardan signal kelmayapti.
        </Empty>
      ) : (
        <ul className="arrivals">
          {data.arrivals.map((a) => {
            const secs = liveSeconds(a.etaSeconds, fetchedAt, now);
            return (
              <li key={a.busId}>
                <Link to={`/buses/${a.busId}`} className="arrival">
                  <RouteBadge code={a.routeCode} large />
                  <div className="arrival__body">
                    <div className="arrival__title">{a.routeName}</div>
                    <div className="arrival__meta">
                      <span className="plate">{a.plateNumber}</span>
                      <span>{formatStopsBefore(a.stopsBefore)}</span>
                      <span>{formatDistance(a.distanceMeters)}</span>
                    </div>
                  </div>
                  <div className="arrival__eta">
                    <EtaBadge seconds={secs} precise />
                    <span className="arrival__clock">
                      <Icon name="clock" size={14} /> {formatClock(a.arrivalAt)}
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
