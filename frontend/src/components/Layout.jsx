import { Orbit, LayoutDashboard, CalendarDays, Ticket, CreditCard, Sparkles, ShieldCheck, LogIn, LogOut, Moon, Sun } from 'lucide-react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { clearSession, updateSessionMember } from '../store/authSlice';
import { useEffect } from 'react';
import { api } from '../api';
import { useTheme } from './Theme';

const publicLinks = [
  ['/', 'Vue d’ensemble', LayoutDashboard],
  ['/evenements', 'Événements', CalendarDays],
];

export default function Layout() {
  const { token, member } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    if (!token) return undefined;
    const controller = new AbortController();
    api.get('/auth/me', { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) dispatch(updateSessionMember(data));
      })
      .catch(() => {});
    return () => controller.abort();
  }, [token, dispatch]);

  const privateLinks = [
    ['/inscriptions', 'Mes inscriptions', Ticket],
    ['/compte', 'Ma carte', CreditCard],
    ['/assistant', 'Assistant atelier', Sparkles],
  ];

  function logout() {
    dispatch(clearSession());
    navigate('/');
  }

  function nav([path, label, Icon]) {
    return <NavLink to={path} key={path} end={path === '/'}>
      <Icon size={19} aria-hidden="true" /><span>{label}</span>
    </NavLink>;
  }

  return <div className="shell">
    <aside className="sidebar">
      <Link to="/" className="brand"><div className="brand-icon"><Orbit size={24} /></div><div>Club Orbite<small>Portail étudiant</small></div></Link>
      <nav aria-label="Navigation principale">
        <p className="nav-label">Club</p>
        {publicLinks.map(nav)}
        {member && <>
          <p className="nav-label">Mon espace</p>
          {privateLinks.map(nav)}
          {member.role === 'admin' && <>
            <p className="nav-label">Gestion</p>
            {nav(['/admin', 'Administration', ShieldCheck])}
          </>}
        </>}
      </nav>
      <div className="sidebar-bottom">
        {member ? <><div className="sidebar-account"><div className="avatar">{member.name.charAt(0).toUpperCase()}</div>
          <div><strong>{member.name}</strong><small>{member.role === 'admin' ? 'Administration' : 'Membre'}</small></div></div>
          <button className="quiet-button" onClick={logout}><LogOut size={17} /> Se déconnecter</button></>
          : <Link className="quiet-button" to="/connexion"><LogIn size={17} /> Se connecter</Link>}
      </div>
    </aside>
    <div className="main">
      <header className="topbar">
        <span><span className="topbar-club">Club Orbite</span><span className="topbar-slash">/</span><strong>
          {location.pathname === '/' ? 'Vue d’ensemble' : location.pathname.startsWith('/evenements') ? 'Événements' : 'Portail étudiant'}
        </strong></span>
        <div className="topbar-actions">
          <button className="icon-button" type="button" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Activer le thème clair' : 'Activer le thème sombre'}>
            {theme === 'dark' ? <Sun size={19} /> : <Moon size={18} />}
          </button>
          {!member && <Link className="button button-small" to="/inscription">Rejoindre le club</Link>}
        </div>
      </header>
      <main className="content"><Outlet /></main>
    </div>
  </div>;
}
