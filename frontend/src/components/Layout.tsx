import { NavLink, Outlet } from 'react-router-dom';
import { API_BASE } from '../api/client';
import { Icon } from './Icon';

const links = [
  { to: '/', label: 'Bekatlar', icon: 'pin' as const, end: true },
  { to: '/routes', label: 'Yo\'nalishlar', icon: 'route' as const, end: false },
  { to: '/planner', label: 'Reja', icon: 'swap' as const, end: false },
];

export function Layout() {
  return (
    <div className="app">
      <header className="topbar">
        <div className="container topbar__inner">
          <NavLink to="/" className="brand">
            <span className="brand__logo">
              <Icon name="bus" size={20} />
            </span>
            Bus Navigator
          </NavLink>
          <nav className="nav" aria-label="Asosiy menyu">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) => `nav__link${isActive ? ' nav__link--active' : ''}`}
              >
                <Icon name={l.icon} size={18} />
                <span>{l.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="container main">
        <Outlet />
      </main>

      <footer className="footer container">
        <span>Kelish vaqtlari taxminiy: avtobus joylashuvi va tezligi asosida hisoblanadi.</span>
        <a href={`${API_BASE}/docs`} target="_blank" rel="noreferrer">
          API hujjatlari (Swagger)
        </a>
      </footer>
    </div>
  );
}
