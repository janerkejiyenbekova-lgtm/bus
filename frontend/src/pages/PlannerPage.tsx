import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import { Icon } from '../components/Icon';
import { PageHeader } from '../components/PageHeader';
import { RouteBadge } from '../components/RouteBadge';
import { Empty, ErrorBox, LiveIndicator, Loading } from '../components/States';
import { useApi } from '../hooks/useApi';
import { useNow } from '../hooks/useNow';
import { formatClock, formatDistance, formatEta, liveSeconds } from '../utils/format';

const REFRESH_SEC = 15;

export function PlannerPage() {
  const [params, setParams] = useSearchParams();
  const from = params.get('from') ?? '';
  const to = params.get('to') ?? '';

  const stops = useApi('stops:all', (s) => api.stops(undefined, s));
  const ready = from !== '' && to !== '' && from !== to;
  const plan = useApi(ready ? `plan:${from}:${to}` : null, (s) => api.plan(from, to, s), REFRESH_SEC * 1000);
  const now = useNow();

  const update = (key: 'from' | 'to', value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const swap = () => {
    const next = new URLSearchParams();
    if (to) next.set('from', to);
    if (from) next.set('to', from);
    setParams(next, { replace: true });
  };

  return (
    <>
      <PageHeader title="Yo'l rejalash" subtitle="Qayerdan qayerga borishingizni tanlang — eng tez avtobusni topamiz." />

      <div className="card planner-form">
        {stops.error ? (
          <ErrorBox message={stops.error} onRetry={stops.reload} />
        ) : (
          <>
            <label className="field">
              <span className="field__label">Qayerdan</span>
              <select className="field__input" value={from} onChange={(e) => update('from', e.target.value)}>
                <option value="">Bekatni tanlang…</option>
                {stops.data?.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" className="btn btn--icon" onClick={swap} aria-label="Almashtirish" title="Almashtirish">
              <Icon name="swap" size={20} />
            </button>
            <label className="field">
              <span className="field__label">Qayerga</span>
              <select className="field__input" value={to} onChange={(e) => update('to', e.target.value)}>
                <option value="">Bekatni tanlang…</option>
                {stops.data?.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
          </>
        )}
      </div>

      {from && to && from === to && <p className="warning">Boshlang'ich va manzil bekat bir xil bo'lmasligi kerak.</p>}

      {ready &&
        (plan.error && !plan.data ? (
          <ErrorBox message={plan.error} onRetry={plan.reload} />
        ) : plan.loading || !plan.data ? (
          <Loading label="Variantlar qidirilmoqda…" />
        ) : plan.data.options.length === 0 ? (
          <Empty title="To'g'ridan-to'g'ri yo'nalish topilmadi">
            Bu ikki bekatni bitta avtobus bilan bog'laydigan yo'nalish yo'q.
          </Empty>
        ) : (
          <>
            <LiveIndicator fetchedAt={plan.fetchedAt} now={now} intervalSec={REFRESH_SEC} />
            <ul className="options">
              {plan.data.options.map((o, i) => {
                const wait = o.waitSeconds !== null ? liveSeconds(o.waitSeconds, plan.fetchedAt, now) : null;
                const total = wait !== null ? wait + o.rideSeconds : null;
                return (
                  <li key={o.route.id} className={`card option${i === 0 && total !== null ? ' option--best' : ''}`}>
                    {i === 0 && total !== null && <span className="option__tag">Eng tez</span>}
                    <div className="option__head">
                      <RouteBadge code={o.route.code} large />
                      <div>
                        <Link to={`/routes/${o.route.id}`} className="option__name">
                          {o.route.name}
                        </Link>
                        <div className="option__meta">
                          {o.stopsBetween} ta oraliq bekat · {formatDistance(o.distanceMeters)}
                        </div>
                      </div>
                      <div className="option__total">
                        <span className="option__total-value">{total !== null ? formatEta(total) : '—'}</span>
                        <span className="option__total-label">jami</span>
                      </div>
                    </div>
                    <div className="option__steps">
                      <div className="step">
                        <Icon name="clock" size={16} />
                        {o.nextBus && wait !== null ? (
                          <span>
                            Avtobus kelishiga: <strong>{formatEta(wait)}</strong> ({o.nextBus.plateNumber},{' '}
                            {formatClock(o.nextBus.arrivalAt)} da)
                          </span>
                        ) : (
                          <span className="muted">Hozir faol avtobus yo'q</span>
                        )}
                      </div>
                      <div className="step">
                        <Icon name="bus" size={16} />
                        <span>
                          Yo'lda taxminan <strong>{formatEta(o.rideSeconds)}</strong>
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        ))}
    </>
  );
}
