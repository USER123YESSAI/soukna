import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import { useState, useEffect } from 'react';
import { messageService } from '../../services/messageService';
import NotificationCenter from './NotificationCenter';
import { Menu, X, Search, MessageSquare, User, LogOut, ShoppingBag } from 'lucide-react';

const BrandMark = () => (
  <Link to="/" className="ed-brand-link" aria-label="Soukna Accueil">
    <img src="/soukna-mark.svg" alt="" width="28" height="28" className="ed-brand-mark" />
    <span className="ed-brand-text">SOUKNA</span>
  </Link>
);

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

function PublicNavbar({ menuOpen, setMenuOpen }) {
  const isScrolled = useScrolled(8);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, setMenuOpen]);

  return (
    <header className={`ed-header ${isScrolled ? 'ed-header-scrolled' : ''}`}>
      <div className="ed-header-inner">
        <div className="ed-header-left">
          <BrandMark />
        </div>

        <nav className="ed-header-nav ed-desktop-only" aria-label="Navigation principale">
          <NavLink to="/" end className={({ isActive }) => `ed-nav-link ${isActive ? 'is-active' : ''}`}>
            Accueil
          </NavLink>
          <NavLink to="/products" className={({ isActive }) => `ed-nav-link ${isActive ? 'is-active' : ''}`}>
            Catalogue
          </NavLink>
          <NavLink to="/products?discount=true" className="ed-nav-link">
            Promos
          </NavLink>
        </nav>

        <div className="ed-header-right">
          <Link to="/search" className="ed-icon-link ed-desktop-only" aria-label="Rechercher">
            <Search size={18} strokeWidth={1.8} />
            <span className="ed-search-label">Recherche</span>
          </Link>
          <NavLink to="/login" className={({ isActive }) => `ed-nav-link ed-desktop-only ${isActive ? 'is-active' : ''}`}>
            Connexion
          </NavLink>
          <Link to="/register" className="ed-cta-btn ed-desktop-only">
            S&apos;inscrire
          </Link>

          <Link to="/search" className="ed-mobile-icon ed-mobile-only" aria-label="Rechercher">
            <Search size={20} strokeWidth={1.8} />
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="ed-mobile-icon ed-mobile-only"
            aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={22} strokeWidth={1.8} /> : <Menu size={22} strokeWidth={1.8} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="ed-drawer">
          <nav className="ed-drawer-nav" aria-label="Menu mobile">
            <NavLink to="/" end className={({ isActive }) => `ed-drawer-link ${isActive ? 'is-active' : ''}`}>
              Accueil
            </NavLink>
            <NavLink to="/products" className={({ isActive }) => `ed-drawer-link ${isActive ? 'is-active' : ''}`}>
              Catalogue
            </NavLink>
            <NavLink to="/products?discount=true" className="ed-drawer-link">
              Promos
            </NavLink>
            <NavLink to="/search" className="ed-drawer-link">
              Recherche
            </NavLink>
          </nav>
          <div className="ed-drawer-actions">
            <Link to="/login" className="figma-btn-white" style={{ width: '100%' }}>
              Connexion
            </Link>
            <Link to="/register" className="figma-btn-dark" style={{ width: '100%' }}>
              S&apos;inscrire
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

function AuthNavbar({ user, isBuyer, isSeller, isAdmin, itemCount, unreadCount, logout, menuOpen, setMenuOpen }) {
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
    <header className={`ed-header ${isScrolled ? 'ed-header-scrolled' : ''}`}>
      <div className="ed-header-inner">
        <div className="ed-header-left">
          <BrandMark />
        </div>

        <nav className="ed-header-nav ed-desktop-only" aria-label="Navigation principale">
          <NavLink to="/" end className={({ isActive }) => `ed-nav-link ${isActive ? 'is-active' : ''}`}>
            Accueil
          </NavLink>
          <NavLink to="/products" className={({ isActive }) => `ed-nav-link ${isActive ? 'is-active' : ''}`}>
            Catalogue
          </NavLink>
          <NavLink to={dashboardLink} className={({ isActive }) => `ed-nav-link ${isActive ? 'is-active' : ''}`}>
            {dashboardLabel}
          </NavLink>
        </nav>

        <div className="ed-header-right">
          {isBuyer && (
            <Link to="/buyer/cart" className="ed-icon-link" aria-label="Voir mon panier">
              <ShoppingBag size={18} strokeWidth={1.8} />
              <span className="ed-desktop-only" style={{ fontVariantNumeric: 'tabular-nums' }}>
                Panier ({itemCount})
              </span>
              {itemCount > 0 && <span className="ed-mobile-only ed-count-dot">{itemCount > 9 ? '9+' : itemCount}</span>}
            </Link>
          )}

          <div className="ed-desktop-only" style={{ display: 'inline-flex', alignItems: 'center' }}>
            <NotificationCenter />
          </div>

          <Link to={messagesLink} className="ed-icon-link ed-desktop-only" aria-label="Messages" style={{ position: 'relative' }}>
            <MessageSquare size={18} strokeWidth={1.8} />
            {unreadCount > 0 && <span className="ed-count-dot">{unreadCount > 9 ? '9+' : unreadCount}</span>}
          </Link>

          <div style={{ position: 'relative' }} className="ed-desktop-only">
            <button
              type="button"
              onClick={() => setProfileMenuOpen((v) => !v)}
              className="ed-avatar-btn"
              aria-label="Menu profil"
              aria-expanded={profileMenuOpen}
            >
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </button>

            {profileMenuOpen && (
              <div className="ed-dropdown">
                <div className="ed-dropdown-head">
                  <div className="ed-dropdown-name">{user?.name}</div>
                  <div className="ed-dropdown-email">{user?.email}</div>
                  <span className="ed-dropdown-role">{roleLabel}</span>
                </div>
                <div className="ed-dropdown-list">
                  <Link to={dashboardLink} className="ed-dropdown-item">
                    <User size={15} /> {dashboardLabel}
                  </Link>
                  <Link to="/profile" className="ed-dropdown-item">
                    <User size={15} /> Mon profil
                  </Link>
                  <button type="button" onClick={logout} className="ed-dropdown-item ed-dropdown-danger">
                    <LogOut size={15} /> Déconnexion
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="ed-mobile-icon ed-mobile-only"
            aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={22} strokeWidth={1.8} /> : <Menu size={22} strokeWidth={1.8} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="ed-drawer">
          <div style={{ paddingBottom: 14, marginBottom: 10, borderBottom: '1px solid var(--rule)' }}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>{user?.name}</div>
            <div style={{ fontSize: 13, color: 'var(--muted)' }}>{user?.email} · {roleLabel}</div>
          </div>
          <nav className="ed-drawer-nav" aria-label="Menu mobile">
            <NavLink to="/" end className={({ isActive }) => `ed-drawer-link ${isActive ? 'is-active' : ''}`}>
              Accueil
            </NavLink>
            <NavLink to="/products" className={({ isActive }) => `ed-drawer-link ${isActive ? 'is-active' : ''}`}>
              Catalogue
            </NavLink>
            <NavLink to={dashboardLink} className={({ isActive }) => `ed-drawer-link ${isActive ? 'is-active' : ''}`}>
              {dashboardLabel}
            </NavLink>
            <NavLink to={messagesLink} className="ed-drawer-link">
              Messages {unreadCount > 0 ? `(${unreadCount})` : ''}
            </NavLink>
            <NavLink to="/profile" className="ed-drawer-link">
              Mon profil
            </NavLink>
          </nav>
          <div className="ed-drawer-actions">
            <button type="button" onClick={logout} className="figma-btn-white" style={{ width: '100%', color: 'var(--red)', borderColor: 'var(--red)' }}>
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
        />
      ) : (
        <PublicNavbar menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      )}
      <style>{`
        html {
          scroll-padding-top: calc(var(--bar) + 12px);
        }

        .ed-header {
          position: sticky;
          top: 0;
          z-index: 50;
          background: var(--paper);
          border-bottom: 1px solid var(--rule);
          transition: border-color 0.2s ease;
        }

        .ed-header-scrolled {
          border-bottom-color: var(--ink);
        }

        .ed-header-inner {
          padding: 0 var(--edge);
          height: var(--bar);
          display: grid;
          grid-template-columns: 1fr auto 1fr;
          align-items: center;
          gap: 16px;
        }

        .ed-header-left {
          display: flex;
          align-items: center;
          justify-content: flex-start;
        }

        .ed-brand-link {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
          color: var(--ink);
          min-height: 44px;
        }

        .ed-brand-mark {
          width: 28px;
          height: 28px;
          display: block;
          flex-shrink: 0;
        }

        .ed-brand-text {
          font-family: 'Archivo', sans-serif;
          font-weight: 900;
          font-size: 18px;
          letter-spacing: -0.06em;
          line-height: 1;
        }

        .ed-header-nav {
          display: flex;
          align-items: center;
          gap: clamp(18px, 2.4vw, 38px);
        }

        .ed-header-right {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: clamp(10px, 1.4vw, 22px);
        }

        .ed-nav-link {
          position: relative;
          display: inline-flex;
          align-items: center;
          min-height: 44px;
          font-size: 14.5px;
          font-weight: 560;
          letter-spacing: -0.025em;
          color: var(--ink);
          text-decoration: none;
          white-space: nowrap;
        }

        .ed-nav-link::after {
          content: '';
          position: absolute;
          bottom: 10px;
          left: 0;
          width: 100%;
          height: 1.5px;
          background: var(--ink);
          transform: scaleX(0);
          transform-origin: right;
          transition: transform 0.35s var(--curve);
        }

        .ed-nav-link:hover::after,
        .ed-nav-link.is-active::after {
          transform: scaleX(1);
          transform-origin: left;
        }

        .ed-nav-link.is-active {
          font-weight: 700;
        }

        .ed-icon-link {
          position: relative;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          min-height: 44px;
          font-size: 14px;
          font-weight: 560;
          color: var(--ink);
          text-decoration: none;
          white-space: nowrap;
        }

        .ed-icon-link:hover {
          color: var(--muted);
        }

        .ed-cta-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 38px;
          padding: 0 18px;
          background: var(--ink);
          color: #ffffff;
          font-size: 13.5px;
          font-weight: 600;
          letter-spacing: -0.015em;
          text-decoration: none;
          transition: background-color 0.2s ease;
          white-space: nowrap;
        }

        .ed-cta-btn:hover {
          background: #2c2c2b;
        }

        .ed-count-dot {
          position: absolute;
          top: 6px;
          right: -8px;
          min-width: 16px;
          height: 16px;
          padding: 0 4px;
          background: var(--red);
          color: #ffffff;
          font-size: 10px;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          line-height: 1;
        }

        .ed-avatar-btn {
          width: 34px;
          height: 34px;
          background: var(--ink);
          color: #ffffff;
          border: none;
          font-weight: 700;
          font-size: 13px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background-color 0.2s ease;
        }

        .ed-avatar-btn:hover {
          background: var(--red);
        }

        .ed-dropdown {
          position: absolute;
          top: calc(100% + 10px);
          right: 0;
          width: 240px;
          background: var(--paper);
          border: 1px solid var(--ink);
          z-index: 100;
        }

        .ed-dropdown-head {
          padding: 14px 16px;
          border-bottom: 1px solid var(--rule);
          background: var(--light);
        }

        .ed-dropdown-name {
          font-size: 14px;
          font-weight: 700;
          color: var(--ink);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .ed-dropdown-email {
          font-size: 12px;
          color: var(--muted);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .ed-dropdown-role {
          display: inline-block;
          margin-top: 8px;
          padding: 2px 8px;
          background: var(--ink);
          color: #ffffff;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }

        .ed-dropdown-list {
          display: flex;
          flex-direction: column;
        }

        .ed-dropdown-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 11px 16px;
          font-size: 13.5px;
          font-weight: 560;
          color: var(--ink);
          text-decoration: none;
          background: transparent;
          border: none;
          border-bottom: 1px solid var(--light);
          width: 100%;
          text-align: left;
          cursor: pointer;
          font-family: inherit;
        }

        .ed-dropdown-item:hover {
          background: var(--light);
        }

        .ed-dropdown-danger {
          color: var(--red);
          border-bottom: none;
        }

        .ed-mobile-only {
          display: none;
        }

        .ed-mobile-icon {
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          color: var(--ink);
          background: transparent;
          border: none;
          cursor: pointer;
          text-decoration: none;
          padding: 0;
        }

        .ed-drawer {
          border-top: 1px solid var(--ink);
          background: var(--paper);
          padding: 18px var(--edge) 24px;
        }

        .ed-drawer-nav {
          display: flex;
          flex-direction: column;
        }

        .ed-drawer-link {
          display: flex;
          align-items: center;
          min-height: 52px;
          font-size: 24px;
          font-weight: 600;
          letter-spacing: -0.04em;
          color: var(--ink);
          text-decoration: none;
          border-bottom: 1px solid var(--rule);
        }

        .ed-drawer-link.is-active {
          color: var(--red);
        }

        .ed-drawer-actions {
          margin-top: 20px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        @media (max-width: 860px) {
          .ed-header-inner {
            display: flex;
            justify-content: space-between;
          }
          .ed-desktop-only {
            display: none !important;
          }
          .ed-mobile-only {
            display: inline-flex !important;
          }
        }
      `}</style>
    </>
  );
}
