import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

export default function Layout() {
  const location = useLocation();

  const isDashboardSpace =
    location.pathname.startsWith('/buyer') ||
    location.pathname.startsWith('/seller') ||
    location.pathname.startsWith('/admin');

  const isHome = location.pathname === '/';

  // L'accueil utilise le thème sombre fidèle à la maquette ; les pages internes gardent une lisibilité optimale
  const bg = isHome ? '#000000' : '#f8f8f6';
  const fg = isHome ? '#ffffff' : '#080808';

  return (
    <div style={{ display: 'flex', minHeight: '100vh', flexDirection: 'column', background: bg, color: fg }}>
      <Navbar />
      <main
        id="main-content"
        style={
          isHome
            ? { flex: 1, width: '100%', padding: 0, boxSizing: 'border-box', background: '#000000', color: '#ffffff' }
            : {
                flex: 1,
                maxWidth: isDashboardSpace ? 1320 : 1440,
                width: '100%',
                margin: '0 auto',
                padding: 'clamp(20px, 2.5vw, 36px) var(--edge)',
                boxSizing: 'border-box',
                background: '#f8f8f6',
                color: '#080808',
              }
        }
      >
        <Outlet />
      </main>
      {!isDashboardSpace && <Footer />}
    </div>
  );
}
