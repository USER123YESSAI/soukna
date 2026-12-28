import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useState, useEffect } from 'react';
import { messageService } from '../../services/messageService';
import NotificationCenter from './NotificationCenter';
import { Menu, X, MessageSquare, User, LogOut, ShoppingBag, Sun, Moon } from 'lucide-react';

const BrandMark = () => (
  <Link to="/" className="dk-brand-link" aria-label="Soukna Accueil">
    <img src="/soukna-mark.svg" alt="" width="28" height="28" className="dk-brand-mark" />
    <span className="dk-brand-text">
      soukna<span style={{ color: 'var(--accent-coral)' }}>.</span>
    </span>
  </Link>
);

function ThemeToggle({ isDark, toggleTheme }) {
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="dk-theme-btn"
      aria-label={isDark ? 'Passer en mode clair' : 'Passer en mode sombre'}
      title={isDark ? 'Mode clair' : 'Mode sombre'}
    >
      {isDark ? <Sun size={17} strokeWidth={1.9} aria-hidden="true" /> : <Moon size={17} strokeWidth={1.9} aria-hidden="true" />}
    </button>
  );
}

function useScrolled(threshold = 8) {
  const [isScrolled, setIsScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > threshold);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [threshold]);
  return isScrolled;
}

function PublicNavbar({ menuOpen, setMenuOpen, isDark, toggleTheme }) {
  const isScrolled = useScrolled(8);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, setMenuOpen]);

  return (
    <header className={`dk-header ${isScrolled ? 'dk-header-scrolled' : ''}`}>
      <div className="dk-header-inner">
        <div className="dk-header-left">
          <BrandMark />
        </div>

        <nav className="dk-header-nav dk-desktop-only" aria-label="Navigation principale">
          <NavLink to="/" end className={({ isActive }) => `dk-nav-link ${isActive ? 'is-active' : ''}`}>
            Accueil
          </NavLink>
          <NavLink to="/products" className={({ isActive }) => `dk-nav-link ${isActive ? 'is-active' : ''}`}>
            Catalogue
          </NavLink>
          <a href="/#fonctionnalites" className="dk-nav-link">
            Fonctionnalités
          </a>
          <a href="/#comment-ca-marche" className="dk-nav-link">
            Comment ça marche
          </a>
        </nav>

        <div className="dk-header-right">
          <ThemeToggle isDark={isDark} toggleTheme={toggleTheme} />
          <NavLink to="/login" className={({ isActive }) => `dk-nav-link dk-desktop-only ${isActive ? 'is-active' : ''}`}>
            Connexion
          </NavLink>
          <Link to="/register" className="dk-cta-pill dk-desktop-only">
            S&apos;inscrire
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="dk-mobile-icon dk-mobile-only"
            aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={22} strokeWidth={1.8} /> : <Menu size={22} strokeWidth={1.8} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="dk-drawer">
          <nav className="dk-drawer-nav" aria-label="Menu mobile">
            <NavLink to="/" end className={({ isActive }) => `dk-drawer-link ${isActive ? 'is-active' : ''}`}>
              Accueil
            </NavLink>
            <NavLink to="/products" className={({ isActive }) => `dk-drawer-link ${isActive ? 'is-active' : ''}`}>
              Catalogue
            </NavLink>
            <a href="/#fonctionnalites" className="dk-drawer-link" onClick={() => setMenuOpen(false)}>
              Fonctionnalités
            </a>
            <a href="/#comment-ca-marche" className="dk-drawer-link" onClick={() => setMenuOpen(false)}>
              Comment ça marche
            </a>
            <NavLink to="/search" className="dk-drawer-link">
              Recherche
            </NavLink>
          </nav>
          <div className="dk-drawer-actions">
            <Link to="/login" className="dk-drawer-btn-secondary">
              Connexion
            </Link>
            <Link to="/register" className="dk-drawer-btn-primary">
              S&apos;inscrire
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

function AuthNavbar({ user, isBuyer, isSeller, isAdmin, itemCount, unreadCount, logout, menuOpen, setMenuOpen, isDark, toggleTheme }) {
  const isScrolled = useScrolled(8);
  const location = useLocation();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const dashboardLink = isAdmin ? '/admin' : isSeller ? '/seller' : '/buyer';
  const dashboardLabel = isAdmin ? 'Administration' : isSeller ? 'Espace Vendeur' : 'Mon espace';
  const messagesLink = isBuyer ? '/buyer/messages' : isSeller ? '/seller/messages' : '/admin/messages';
  const roleLabel = isAdmin ? 'Admin' : isSeller ? 'Vendeur' : 'Acheteur';

  useEffect(() => {
    setMenuOpen(false);
    setProfileMenuOpen(false);
  }, [location.pathname, setMenuOpen]);

  return (
    <header className={`dk-header ${isScrolled ? 'dk-header-scrolled' : ''}`}>
      <div className="dk-header-inner">
        <div className="dk-header-left">
          <BrandMark />
        </div>

        <nav className="dk-header-nav dk-desktop-only" aria-label="Navigation principale">
          <NavLink to="/" end className={({ isActive }) => `dk-nav-link ${isActive ? 'is-active' : ''}`}>
            Accueil
          </NavLink>
          <NavLink to="/products" className={({ isActive }) => `dk-nav-link ${isActive ? 'is-active' : ''}`}>
            Catalogue
          </NavLink>
          <NavLink to={dashboardLink} className={({ isActive }) => `dk-nav-link ${isActive ? 'is-active' : ''}`}>
            {dashboardLabel}
          </NavLink>
        </nav>

        <div className="dk-header-right">
          <ThemeToggle isDark={isDark} toggleTheme={toggleTheme} />

          {isBuyer && (
            <Link to="/buyer/cart" className="dk-icon-link" aria-label="Voir mon panier">
              <ShoppingBag size={18} strokeWidth={1.8} />
              <span className="dk-desktop-only" style={{ fontVariantNumeric: 'tabular-nums' }}>
                Panier ({itemCount})
              </span>
              {itemCount > 0 && <span className="dk-mobile-only dk-count-dot">{itemCount > 9 ? '9+' : itemCount}</span>}
            </Link>
          )}

          <div className="dk-desktop-only" style={{ display: 'inline-flex', alignItems: 'center', color: 'var(--fg)' }}>
            <NotificationCenter />
          </div>

          <Link to={messagesLink} className="dk-icon-link dk-desktop-only" aria-label="Messages" style={{ position: 'relative' }}>
            <MessageSquare size={18} strokeWidth={1.8} />
            {unreadCount > 0 && <span className="dk-count-dot">{unreadCount > 9 ? '9+' : unreadCount}</span>}
          </Link>

          <div style={{ position: 'relative' }} className="dk-desktop-only">
            <button
              type="button"
              onClick={() => setProfileMenuOpen((v) => !v)}
              className="dk-avatar-btn"
              aria-label="Menu profil"
              aria-expanded={profileMenuOpen}
            >
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </button>

            {profileMenuOpen && (
              <div className="dk-dropdown">
                <div className="dk-dropdown-head">
                  <div className="dk-dropdown-name">{user?.name}</div>
                  <div className="dk-dropdown-email">{user?.email}</div>
                  <span className="dk-dropdown-role">{roleLabel}</span>
                </div>
                <div className="dk-dropdown-list">
                  <Link to={dashboardLink} className="dk-dropdown-item">
                    <User size={15} /> {dashboardLabel}
                  </Link>
                  <Link to="/profile" className="dk-dropdown-item">
                    <User size={15} /> Mon profil
                  </Link>
                  <button type="button" onClick={logout} className="dk-dropdown-item dk-dropdown-danger">
                    <LogOut size={15} /> Déconnexion
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="dk-mobile-icon dk-mobile-only"
            aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={22} strokeWidth={1.8} /> : <Menu size={22} strokeWidth={1.8} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="dk-drawer">
          <div style={{ paddingBottom: 14, marginBottom: 10, borderBottom: '1px solid var(--border-color)' }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--fg)' }}>{user?.name}</div>
            <div style={{ fontSize: 13, color: 'var(--fg-muted)' }}>{user?.email} · {roleLabel}</div>
          </div>
          <nav className="dk-drawer-nav" aria-label="Menu mobile">
            <NavLink to="/" end className={({ isActive }) => `dk-drawer-link ${isActive ? 'is-active' : ''}`}>
              Accueil
            </NavLink>
            <NavLink to="/products" className={({ isActive }) => `dk-drawer-link ${isActive ? 'is-active' : ''}`}>
              Catalogue
            </NavLink>
            <NavLink to={dashboardLink} className={({ isActive }) => `dk-drawer-link ${isActive ? 'is-active' : ''}`}>
              {dashboardLabel}
            </NavLink>
            <NavLink to={messagesLink} className="dk-drawer-link">
              Messages {unreadCount > 0 ? `(${unreadCount})` : ''}
            </NavLink>
            <NavLink to="/profile" className="dk-drawer-link">
              Mon profil
            </NavLink>
          </nav>
          <div className="dk-drawer-actions">
            <button type="button" onClick={logout} className="dk-drawer-btn-secondary" style={{ color: 'var(--accent-coral)', borderColor: 'var(--accent-coral)' }}>
              <LogOut size={16} /> Déconnexion
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

export default function Navbar() {
  const { user, isAuthenticated, isBuyer, isSeller, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const { isDark, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!isAuthenticated) return;
    const fetchUnread = () => {
      messageService
        .getUnreadCount()
        .then(({ data }) => setUnreadCount(data.count ?? data.unread_count ?? 0))
        .catch(() => {});
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  return (
    <>
      {isAuthenticated ? (
        <AuthNavbar
          user={user}
          isBuyer={isBuyer}
          isSeller={isSeller}
          isAdmin={isAdmin}
          itemCount={itemCount}
          unreadCount={unreadCount}
          logout={logout}
          menuOpen={menuOpen}
          setMenuOpen={setMenuOpen}
          isDark={isDark}
          toggleTheme={toggleTheme}
        />
      ) : (
        <PublicNavbar
          menuOpen={menuOpen}
          setMenuOpen={setMenuOpen}
          isDark={isDark}
          toggleTheme={toggleTheme}
        />
      )}
      <style>{`
        html {
          scroll-padding-top: 80px;
        }

        .dk-header {
          position: sticky;
          top: 0;
          z-index: 50;
          background: var(--header-bg);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          border-bottom: 1px solid var(--border-color);
          transition: background-color 0.2s ease, border-color 0.2s ease;
        }

        .dk-header-scrolled {
          border-bottom-color: var(--border-strong);
        }

        .dk-header-inner {
          max-width: 1360px;
          margin: 0 auto;
          padding: 0 var(--edge);
          height: 68px;
          display: grid;
          grid-template-columns: 1fr auto 1fr;
          align-items: center;
          gap: 16px;
        }

        .dk-header-left {
          display: flex;
          align-items: center;
          justify-content: flex-start;
        }

        .dk-brand-link {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
          color: var(--fg);
          min-height: 44px;
        }

        .dk-brand-mark {
          width: 28px;
          height: 28px;
          display: block;
          border-radius: 6px;
          flex-shrink: 0;
        }

        .dk-brand-text {
          font-family: 'Archivo', sans-serif;
          font-weight: 800;
          font-size: 19px;
          letter-spacing: -0.04em;
          line-height: 1;
          color: var(--fg);
        }

        .dk-header-nav {
          display: flex;
          align-items: center;
          gap: clamp(18px, 2.5vw, 34px);
        }

        .dk-header-right {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: clamp(10px, 1.3vw, 18px);
        }

        .dk-theme-btn {
          width: 36px;
          height: 36px;
          border-radius: 999px;
          border: 1px solid var(--border-color);
          background: var(--surface);
          color: var(--fg);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: border-color 0.15s ease, background-color 0.15s ease;
          flex-shrink: 0;
        }

        .dk-theme-btn:hover {
          border-color: var(--border-strong);
          background: var(--surface-alt);
        }

        .dk-nav-link {
          position: relative;
          display: inline-flex;
          align-items: center;
          min-height: 40px;
          font-size: 13.5px;
          font-weight: 500;
          color: var(--nav-link);
          text-decoration: underline;
          text-decoration-color: var(--nav-underline);
          text-underline-offset: 4px;
          white-space: nowrap;
          transition: color 0.15s ease, text-decoration-color 0.15s ease;
        }

        .dk-nav-link:hover,
        .dk-nav-link.is-active {
          color: var(--fg);
          text-decoration-color: var(--fg);
        }

        .dk-icon-link {
          position: relative;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          min-height: 40px;
          font-size: 13.5px;
          font-weight: 500;
          color: var(--fg);
          text-decoration: none;
          white-space: nowrap;
        }

        .dk-icon-link:hover {
          color: var(--fg-muted);
        }

        .dk-cta-pill {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          height: 38px;
          padding: 0 20px;
          border-radius: 999px;
          background: var(--pill-bg);
          color: var(--pill-fg);
          font-size: 13.5px;
          font-weight: 600;
          text-decoration: none;
          transition: opacity 0.2s ease, transform 0.15s ease;
          white-space: nowrap;
        }

        .dk-cta-pill:hover {
          opacity: 0.88;
          transform: translateY(-1px);
        }

        .dk-count-dot {
          position: absolute;
          top: 4px;
          right: -8px;
          min-width: 16px;
          height: 16px;
          padding: 0 4px;
          border-radius: 999px;
          background: var(--accent-coral);
          color: #ffffff;
          font-size: 10px;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
          line-height: 1;
        }

        .dk-avatar-btn {
          width: 34px;
          height: 34px;
          border-radius: 999px;
          background: var(--pill-bg);
          color: var(--pill-fg);
          border: none;
          font-weight: 800;
          font-size: 13px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }

        .dk-dropdown {
          position: absolute;
          top: calc(100% + 10px);
          right: 0;
          width: 240px;
          background: var(--surface);
          border: 1px solid var(--border-color);
          border-radius: 16px;
          overflow: hidden;
          z-index: 100;
        }

        .dk-dropdown-head {
          padding: 14px 16px;
          border-bottom: 1px solid var(--border-color);
          background: var(--surface-alt);
        }

        .dk-dropdown-name {
          font-size: 14px;
          font-weight: 700;
          color: var(--fg);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .dk-dropdown-email {
          font-size: 12px;
          color: var(--fg-muted);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .dk-dropdown-role {
          display: inline-block;
          margin-top: 8px;
          padding: 2px 10px;
          border-radius: 999px;
          background: var(--pill-bg);
          color: var(--pill-fg);
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
        }

        .dk-dropdown-list {
          display: flex;
          flex-direction: column;
          padding: 6px;
        }

        .dk-dropdown-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 12px;
          border-radius: 10px;
          font-size: 13.5px;
          font-weight: 500;
          color: var(--fg);
          text-decoration: none;
          background: transparent;
          border: none;
          width: 100%;
          text-align: left;
          cursor: pointer;
          font-family: inherit;
        }

        .dk-dropdown-item:hover {
          background: var(--surface-alt);
        }

        .dk-dropdown-danger {
          color: var(--accent-coral);
        }

        .dk-mobile-only {
          display: none;
        }

        .dk-mobile-icon {
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          color: var(--fg);
          background: transparent;
          border: none;
          cursor: pointer;
          padding: 0;
        }

        .dk-drawer {
          border-top: 1px solid var(--border-color);
          background: var(--surface);
          padding: 18px var(--edge) 24px;
        }

        .dk-drawer-nav {
          display: flex;
          flex-direction: column;
        }

        .dk-drawer-link {
          display: flex;
          align-items: center;
          min-height: 48px;
          font-size: 18px;
          font-weight: 600;
          color: var(--fg);
          text-decoration: none;
          border-bottom: 1px solid var(--border-color);
        }

        .dk-drawer-link.is-active {
          color: var(--accent-coral);
        }

        .dk-drawer-actions {
          margin-top: 18px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .dk-drawer-btn-primary,
        .dk-drawer-btn-secondary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          height: 44px;
          border-radius: 999px;
          font-size: 14px;
          font-weight: 600;
          text-decoration: none;
          cursor: pointer;
          font-family: inherit;
        }

        .dk-drawer-btn-primary {
          background: var(--pill-bg);
          color: var(--pill-fg);
          border: none;
        }

        .dk-drawer-btn-secondary {
          background: var(--surface-alt);
          color: var(--fg);
          border: 1px solid var(--border-color);
        }

        @media (max-width: 860px) {
          .dk-header-inner {
            display: flex;
            justify-content: space-between;
          }
          .dk-desktop-only {
            display: none !important;
          }
          .dk-mobile-only {
            display: inline-flex !important;
          }
        }
      `}</style>
    </>
  );
}
