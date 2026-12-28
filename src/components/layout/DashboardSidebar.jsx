import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useEffect, useState } from 'react';
import { messageService } from '../../services/messageService';
import {
  Home,
  LayoutGrid,
  Package,
  PlusCircle,
  ShoppingBag,
  ShoppingCart,
  Heart,
  MessageSquare,
  User,
  Users,
  ShieldCheck,
  Tag,
  Folder,
  Send,
  BarChart3,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  ChevronDown,
} from 'lucide-react';

function SidebarIcon({ name, size = 18 }) {
  const iconMap = {
    home: Home,
    grid: LayoutGrid,
    package: Package,
    'plus-circle': PlusCircle,
    'shopping-bag': ShoppingBag,
    'shopping-cart': ShoppingCart,
    heart: Heart,
    'message-square': MessageSquare,
    user: User,
    users: Users,
    shield: ShieldCheck,
    tag: Tag,
    folder: Folder,
    send: Send,
    'bar-chart': BarChart3,
  };

  const IconComponent = iconMap[name] || Folder;
  return <IconComponent size={size} strokeWidth={1.85} style={{ flexShrink: 0 }} aria-hidden="true" />;
}

export default function DashboardSidebar({ title, subtitle, navItems }) {
  const { user, logout } = useAuth();
  const [unread, setUnread] = useState(0);
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem('soukna_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('soukna_sidebar_collapsed', String(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  useEffect(() => {
    const fetchUnread = () => {
      messageService
        .getUnreadCount()
        .then(({ data }) => setUnread(data.count ?? data.unread_count ?? 0))
        .catch(() => {});
    };
    fetchUnread();
    const id = setInterval(fetchUnread, 30000);
    return () => clearInterval(id);
  }, []);

  const getRoleBadge = () => {
    const t = (title || '').toLowerCase();
    const sub = (subtitle || '').toLowerCase();
    if (user?.role === 'seller' || t.includes('vendeur') || sub.includes('vendeur')) return 'Vendeur';
    if (user?.role === 'admin' || t.includes('admin') || sub.includes('admin')) return 'Admin';
    return 'Acheteur';
  };

  return (
    <>
      {/* ── Desktop Sidebar (Theme-Aware) ── */}
      <aside
        className="dashboard-sidebar"
        aria-label="Navigation de l'espace"
        style={{
          width: collapsed ? 72 : 256,
          minWidth: collapsed ? 72 : 256,
          flexShrink: 0,
          position: 'sticky',
          top: 84,
          alignSelf: 'flex-start',
          height: 'fit-content',
          maxHeight: 'calc(100vh - 104px)',
          background: 'var(--surface)',
          border: '1px solid var(--border-color)',
          borderRadius: 20,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 30,
        }}
      >
        {/* En-tête Utilisateur */}
        <div
          style={{
            padding: collapsed ? '16px 8px' : '18px 16px',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'space-between',
            background: 'var(--surface-alt)',
            gap: 8,
            minHeight: 74,
          }}
        >
          {!collapsed ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 11, minWidth: 0, flex: 1 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 999,
                  background: 'var(--pill-bg)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--pill-fg)',
                  fontWeight: 700,
                  fontSize: 14,
                  flexShrink: 0,
                }}
              >
                {user?.name?.[0]?.toUpperCase() ?? 'U'}
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div
                  style={{
                    fontSize: 13.5,
                    fontWeight: 700,
                    color: 'var(--fg)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {user?.name || 'Utilisateur'}
                </div>
                {user?.email && (
                  <div
                    style={{
                      fontSize: 11.5,
                      color: 'var(--fg-muted)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      marginBottom: 4,
                    }}
                  >
                    {user.email}
                  </div>
                )}
                <span
                  style={{
                    display: 'inline-block',
                    background: 'var(--pill-bg)',
                    color: 'var(--pill-fg)',
                    borderRadius: 999,
                    padding: '2px 8px',
                    fontSize: 9.5,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.07em',
                    lineHeight: 1.3,
                  }}
                >
                  {getRoleBadge()}
                </span>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={toggleCollapsed}
              title={`${user?.name || ''} — ${getRoleBadge()}`}
              aria-label="Agrandir le menu"
              style={{
                width: 36,
                height: 36,
                background: '#080808',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: 14,
                cursor: 'pointer',
              }}
            >
              {user?.name?.[0]?.toUpperCase() ?? 'U'}
            </button>
          )}

          <button
            type="button"
            onClick={toggleCollapsed}
            title={collapsed ? 'Agrandir le menu' : 'Réduire le menu'}
            aria-label={collapsed ? 'Agrandir le menu' : 'Réduire le menu'}
            style={{
              background: 'transparent',
              border: '1px solid transparent',
              padding: 6,
              color: '#626262',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#ffffff';
              e.currentTarget.style.color = '#080808';
              e.currentTarget.style.borderColor = '#cecece';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.color = '#626262';
              e.currentTarget.style.borderColor = 'transparent';
            }}
          >
            {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          </button>
        </div>

        {/* Liens de navigation */}
        <nav className="brevo-sidebar-nav" style={{ padding: '10px 8px', flex: 1, overflowY: 'auto' }}>
          {navItems.map((item, idx) => (
            <SidebarItem
              key={item.to || item.label || idx}
              item={item}
              collapsed={collapsed}
              unread={item.label === 'Messages' || item.label === 'Messages globaux' ? unread : 0}
            />
          ))}
        </nav>

        {/* Pied de menu Déconnexion */}
        <div
          style={{
            padding: collapsed ? '10px 8px' : '12px',
            borderTop: '1px solid var(--border-color)',
            background: 'var(--surface)',
          }}
        >
          <button
            type="button"
            onClick={logout}
            title="Déconnexion"
            aria-label="Déconnexion"
            style={{
              width: '100%',
              height: 38,
              borderRadius: 999,
              fontSize: 12.5,
              fontWeight: 600,
              cursor: 'pointer',
              background: 'var(--surface-alt)',
              color: 'var(--fg)',
              fontFamily: 'inherit',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              transition: 'all 0.15s ease',
              border: '1px solid var(--border-color)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = 'var(--accent-coral)';
              e.currentTarget.style.borderColor = 'var(--accent-coral)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'var(--fg)';
              e.currentTarget.style.borderColor = 'var(--border-color)';
            }}
          >
            <LogOut size={14} strokeWidth={2} aria-hidden="true" />
            {!collapsed && <span>Déconnexion</span>}
          </button>
        </div>
      </aside>

      {/* ── Navigation Mobile ── */}
      <nav
        className="dashboard-mobile-nav"
        aria-label="Navigation mobile de l'espace"
        style={{
          display: 'none',
          gap: 6,
          overflowX: 'auto',
          padding: 8,
          marginBottom: 14,
          background: 'var(--surface)',
          border: '1px solid var(--border-color)',
          borderRadius: 14,
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {navItems
          .filter((item) => item.type !== 'section')
          .map((item, idx) => (
            <MobileSidebarItem
              key={item.to || idx}
              item={item}
              unread={item.label === 'Messages' || item.label === 'Messages globaux' ? unread : 0}
            />
          ))}
      </nav>
    </>
  );
}

function SidebarItem({ item, collapsed, unread = 0 }) {
  const location = useLocation();
  const [open, setOpen] = useState(() => {
    if (!item.children) return false;
    return item.children.some(
      (ch) => location.pathname === ch.to || location.pathname.startsWith(ch.to + '/')
    );
  });

  if (item.type === 'section') {
    if (collapsed) {
      return <div style={{ height: 1, background: '#e5e5e2', margin: '10px 6px' }} />;
    }
    return (
      <div
        style={{
          fontSize: 10,
          fontWeight: 700,
          color: '#626262',
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
          padding: '14px 12px 6px',
          userSelect: 'none',
        }}
      >
        {item.label}
      </div>
    );
  }

  if (item.children && item.children.length > 0) {
    const isParentOrChildActive =
      (item.to && (location.pathname === item.to || location.pathname.startsWith(item.to + '/'))) ||
      item.children.some((ch) => location.pathname === ch.to || location.pathname.startsWith(ch.to + '/'));

    return (
      <div style={{ marginBottom: 2 }}>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'space-between',
            padding: collapsed ? '10px 0' : '10px 12px',
            background: isParentOrChildActive ? '#080808' : 'transparent',
            color: isParentOrChildActive ? '#ffffff' : '#080808',
            fontWeight: isParentOrChildActive ? 600 : 500,
            fontSize: 13.5,
            border: 'none',
            cursor: 'pointer',
            fontFamily: 'inherit',
            transition: 'background-color 0.15s ease',
          }}
          title={collapsed ? item.label : undefined}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <SidebarIcon name={item.icon || 'folder'} size={17} />
            {!collapsed && (
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {item.label}
              </span>
            )}
          </span>
          {!collapsed && (
            <ChevronDown
              size={14}
              strokeWidth={2}
              style={{
                transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.2s ease',
                flexShrink: 0,
              }}
            />
          )}
        </button>

        {open && !collapsed && (
          <div style={{ marginTop: 2, display: 'flex', flexDirection: 'column', borderLeft: '1px solid #cecece', marginLeft: 20 }}>
            {item.children.map((ch) => {
              const active =
                location.pathname === ch.to ||
                (!ch.end && location.pathname.startsWith(ch.to + '/'));
              return (
                <NavLink
                  key={ch.to}
                  to={ch.to}
                  end={ch.end}
                  style={{
                    padding: '7px 12px',
                    textDecoration: 'none',
                    fontSize: 13,
                    color: active ? '#080808' : '#626262',
                    fontWeight: active ? 700 : 500,
                    background: active ? '#f5f5f3' : 'transparent',
                  }}
                >
                  {ch.label}
                </NavLink>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  const isItemActive = item.isActive
    ? item.isActive(null, location)
    : item.end
      ? location.pathname === item.to
      : location.pathname === item.to || location.pathname.startsWith(item.to + '/');

  return (
    <NavLink
      to={item.to}
      end={item.end}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: collapsed ? 'center' : 'space-between',
        padding: collapsed ? '10px 0' : '10px 12px',
        borderRadius: 10,
        background: isItemActive ? 'var(--pill-bg)' : 'transparent',
        color: isItemActive ? 'var(--pill-fg)' : 'var(--fg)',
        fontWeight: isItemActive ? 600 : 500,
        fontSize: 13.5,
        marginBottom: 2,
        textDecoration: 'none',
        position: 'relative',
        transition: 'background-color 0.15s ease',
      }}
      title={collapsed ? item.label : undefined}
      onMouseEnter={(e) => {
        if (!isItemActive) e.currentTarget.style.background = 'var(--surface-alt)';
      }}
      onMouseLeave={(e) => {
        if (!isItemActive) e.currentTarget.style.background = 'transparent';
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: 1 }}>
        <SidebarIcon name={item.icon || 'folder'} size={17} />
        {!collapsed && (
          <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {item.label}
          </span>
        )}
      </div>

      {unread > 0 && (
        <span
          style={{
            minWidth: 18,
            height: 18,
            padding: '0 5px',
            background: '#e12a12',
            color: '#ffffff',
            fontSize: 10,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            position: collapsed ? 'absolute' : 'relative',
            top: collapsed ? 2 : 'auto',
            right: collapsed ? 4 : 'auto',
          }}
        >
          {unread > 9 ? '9+' : unread}
        </span>
      )}
    </NavLink>
  );
}

function MobileSidebarItem({ item, unread = 0 }) {
  const location = useLocation();
  const isItemActive = item.isActive
    ? item.isActive(null, location)
    : item.end
      ? location.pathname === item.to
      : location.pathname === item.to || location.pathname.startsWith(item.to + '/');

  return (
    <NavLink
      to={item.to}
      end={item.end}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '7px 14px',
        borderRadius: 999,
        fontSize: 12.5,
        fontWeight: isItemActive ? 700 : 500,
        textDecoration: 'none',
        whiteSpace: 'nowrap',
        background: isItemActive ? 'var(--pill-bg)' : 'var(--surface-alt)',
        color: isItemActive ? 'var(--pill-fg)' : 'var(--fg)',
        border: `1px solid ${isItemActive ? 'var(--pill-bg)' : 'var(--border-color)'}`,
        flexShrink: 0,
      }}
    >
      <SidebarIcon name={item.icon || 'folder'} size={15} />
      <span>{item.label}</span>
      {unread > 0 && (
        <span
          style={{
            minWidth: 16,
            height: 16,
            padding: '0 4px',
            background: '#e12a12',
            color: '#ffffff',
            fontSize: 10,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {unread}
        </span>
      )}
    </NavLink>
  );
}
