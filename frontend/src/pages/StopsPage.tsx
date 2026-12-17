import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import type { Stop } from '../api/types';
import { Icon } from '../components/Icon';
import { Empty, ErrorBox, Loading } from '../components/States';
import { useApi } from '../hooks/useApi';
import { useDebounce } from '../hooks/useDebounce';
import { formatDistance } from '../utils/format';

type NearbyState =
  | { status: 'idle' }
  | { status: 'locating' }
  | { status: 'done'; stops: Stop[] }
  | { status: 'error'; message: string };

export function StopsPage() {
  const [search, setSearch] = useState('');
  const debounced = useDebounce(search.trim(), 250);
  const stops = useApi(`stops:${debounced}`, (signal) => api.stops(debounced, signal));
  const [nearby, setNearby] = useState<NearbyState>({ status: 'idle' });

  const findNearby = () => {
    if (!('geolocation' in navigator)) {
      setNearby({ status: 'error', message: 'Brauzeringiz joylashuvni aniqlashni qo\'llamaydi.' });
      return;
    }
    setNearby({ status: 'locating' });
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const result = await api.nearbyStops(pos.coords.latitude, pos.coords.longitude, 1500);
          setNearby({ status: 'done', stops: result });
        } catch (err) {
          setNearby({ status: 'error', message: err instanceof Error ? err.message : 'Xato' });
        }
      },
      (err) =>
        setNearby({
          status: 'error',
          message:
            err.code === err.PERMISSION_DENIED
              ? 'Joylashuvga ruxsat berilmadi. Brauzer sozlamalarida ruxsat bering.'
              : 'Joylashuvni aniqlab bo\'lmadi.',
        }),
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  };

  return (
    <>
      <section className="hero">
        <h1 className="hero__title">Avtobus qachon keladi?</h1>
        <p className="hero__text">Bekatni tanlang — qaysi avtobus necha daqiqada kelishini jonli ko'rasiz.</p>
        <div className="search">
          <Icon name="search" size={20} className="search__icon" />
          <input
            className="search__input"
            type="search"
            placeholder="Bekat nomini yozing, masalan: Chorsu"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Bekat qidirish"
            autoFocus
          />
        </div>
        <button
          type="button"
          className="btn btn--light"
          onClick={findNearby}
          disabled={nearby.status === 'locating'}
        >
          <Icon name="locate" size={18} />
          {nearby.status === 'locating' ? 'Aniqlanmoqda…' : 'Yaqin bekatlar'}
        </button>
      </section>

      {nearby.status === 'error' && <ErrorBox message={nearby.message} />}
      {nearby.status === 'done' && (
        <section className="section">
          <div className="section__head">
            <h2 className="section__title">Sizga yaqin bekatlar</h2>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setNearby({ status: 'idle' })}>
              Yopish
            </button>
          </div>
          {nearby.stops.length === 0 ? (
            <Empty title="1.5 km radiusda bekat topilmadi" />
          ) : (
            <StopList stops={nearby.stops} />
          )}
        </section>
      )}

      <section className="section">
        <h2 className="section__title">{debounced ? `"${debounced}" bo'yicha natijalar` : 'Barcha bekatlar'}</h2>
        {stops.error ? (
          <ErrorBox message={stops.error} onRetry={stops.reload} />
        ) : stops.loading && !stops.data ? (
          <Loading />
        ) : stops.data && stops.data.length === 0 ? (
          <Empty title="Bekat topilmadi">Boshqa nom bilan qidirib ko'ring.</Empty>
        ) : (
          <StopList stops={stops.data ?? []} />
        )}
      </section>
    </>
  );
}

function StopList({ stops }: { stops: Stop[] }) {
  return (
    <ul className="list">
      {stops.map((s) => (
        <li key={s.id}>
          <Link to={`/stops/${s.id}`} className="list-item">
            <span className="list-item__icon">
              <Icon name="pin" size={18} />
            </span>
            <span className="list-item__body">
              <span className="list-item__title">{s.name}</span>
              <span className="list-item__meta">{s.code}</span>
            </span>
            {s.distanceM !== undefined && <span className="chip">{formatDistance(s.distanceM)}</span>}
            <Icon name="chevron" size={18} className="list-item__chevron" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
