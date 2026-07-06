import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LeafIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M4 20C4 11 10 4 20 4C20 14 13 20 4 20Z" fill="currentColor" opacity="0.9"/>
    <path d="M4 20C8 16 12 12 18 6" stroke="#24312A" strokeOpacity="0.25" strokeWidth="1.2" strokeLinecap="round"/>
  </svg>
);

const LogoutIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);

const links = [
  { to: '/', label: 'Inicio', icon: '⌂', end: true },
  { to: '/agenda', label: 'Agenda', icon: '◷' },
  { to: '/clientes', label: 'Clientes', icon: '☺' },
  { to: '/tratamientos', label: 'Tratamientos', icon: '✦' },
  { to: '/caja', label: 'Caja', icon: '◆' },
];

export default function Layout() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <LeafIcon className="leaf" />
          Equilibrium
        </div>
        <div className="sidebar-sub">Hola, {usuario?.nombre || usuario?.username}</div>
        <nav className="sidebar-nav">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) => 'sidebar-link' + (isActive ? ' active' : '')}
            >
              <span aria-hidden="true">{l.icon}</span>
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <button className="logout-btn" onClick={handleLogout} title="Cerrar sesión" aria-label="Cerrar sesión">
            <LogoutIcon className="logout-icon" />
            <span className="logout-text">Cerrar sesión</span>
          </button>
        </div>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
