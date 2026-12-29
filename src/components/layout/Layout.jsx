import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import SouknaHelpWidget from '../ui/SouknaHelpWidget';

export default function Layout() {
  const location = useLocation();

  const isDashboardSpace =
    location.pathname.startsWith('/buyer') ||
    location.pathname.startsWith('/seller') ||
    location.pathname.startsWith('/admin');

  const isHome = location.pathname === '/';

  return (
    <div
      style={{
        display: 'flex',
        minHeight: '100vh',
        flexDirection: 'column',
        background: 'var(--bg)',
        color: 'var(--fg)',
        transition: 'background-color 0.2s ease, color 0.2s ease',
      }}
    >
      <Navbar />
      <main
        id="main-content"
        style={
          isHome
            ? { flex: 1, width: '100%', padding: 0, boxSizing: 'border-box' }
            : {
                flex: 1,
                maxWidth: isDashboardSpace ? 1320 : 1440,
                width: '100%',
                margin: '0 auto',
                padding: 'clamp(20px, 2.5vw, 36px) var(--edge)',
                boxSizing: 'border-box',
              }
        }
      >
        <Outlet />
      </main>
      {!isDashboardSpace && <Footer />}
      <SouknaHelpWidget />
    </div>
  );
}
