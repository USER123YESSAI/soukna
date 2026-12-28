import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { sellerService } from '../../services/sellerService';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import StatusBadge from '../../components/ui/StatusBadge';
import { formatPrice, getErrorMessage } from '../../services/api';
import toast from 'react-hot-toast';
import MessagesWidget from '../../components/messages/MessagesWidget';
import SalesChart from '../../components/analytics/SalesChart';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import { Plus, TrendingUp, ShoppingCart, Package, Star, ArrowRight } from 'lucide-react';

function KpiCard({ icon, label, value, sub, accent = '#ff6b4a' }) {
  return (
    <div
      style={{
        background: 'var(--surface)',
        borderRadius: 20,
        border: '1px solid var(--border-color)',
        padding: '22px 24px',
        transition: 'border-color 0.2s ease',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--fg-muted)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
          {label}
        </span>
        {icon && (
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: 'var(--surface-alt)',
              border: '1px solid var(--border-color)',
              color: accent,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {icon}
          </div>
        )}
      </div>
      <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--fg)', fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.03em' }}>
        {value}
      </div>
      {sub && (
        <div style={{ fontSize: 12, color: 'var(--fg-muted)', marginTop: 6, fontWeight: 500 }}>
          {sub}
        </div>
      )}
    </div>
  );
}

function SellerDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [allOrders, setAllOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      sellerService.getDashboard(),
      sellerService.getStatistics(),
      sellerService.getOrders().catch(() => ({ data: { data: [] } })),
    ])
      .then(([dashRes, statsRes, ordersRes]) => {
        setDashboard(dashRes.data);
        setStats(statsRes.data);
        const orders = ordersRes.data?.data ?? ordersRes.data ?? [];
        const orderList = Array.isArray(orders) ? orders : [];
        setAllOrders(orderList);
        setRecentOrders(orderList.slice(0, 5));
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '80px 0' }}>
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const totalRevenue = dashboard?.total_sales ?? 0;
  const totalOrders = dashboard?.total_orders ?? 0;
  const pendingOrders = dashboard?.pending_orders ?? 0;
  const totalProducts = dashboard?.active_products ?? dashboard?.total_products ?? 0;

  return (
    <div>
      <PageHeader
        title="Tableau de bord Vendeur"
        subtitle="Suivez la santé de votre boutique, vos commandes et vos performances de vente"
        actions={
          <Button
            to="/seller/products/new"
            variant="primary"
            size="md"
            iconLeft={<Plus size={16} strokeWidth={2.5} />}
          >
            Ajouter un produit
          </Button>
        }
      />

      {/* KPI Grid */}
      <div className="dashboard-kpi-grid">
        <KpiCard icon={<TrendingUp size={17} />} label="Revenus totaux" value={formatPrice(totalRevenue)} sub="Toutes commandes" accent="#34d399" />
        <KpiCard icon={<ShoppingCart size={17} />} label="Commandes" value={totalOrders} sub={`${pendingOrders} en attente`} accent="#ff6b4a" />
        <KpiCard icon={<Package size={17} />} label="Produits publiés" value={totalProducts} sub="Catalogue actif" accent="#fbbf24" />
        <KpiCard icon={<Star size={17} />} label="Note moyenne" value={stats?.average_rating ? `${parseFloat(stats.average_rating).toFixed(1)} / 5` : '—'} sub="Avis vérifiés" accent="#f472b6" />
      </div>

      {/* Graphique des ventes */}
      <div style={{ marginTop: 28 }}>
        <SalesChart data={allOrders} title="Évolution des ventes" />
      </div>

      {/* Main grid */}
      <div className="dashboard-split-grid-seller" style={{ marginTop: 28 }}>
        {/* Recent orders */}
        <div
          style={{
            background: 'var(--surface)',
            borderRadius: 20,
            border: '1px solid var(--border-color)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              padding: '18px 24px',
              borderBottom: '1px solid var(--border-color)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--fg)' }}>Commandes récentes</h2>
            <Link
              to="/seller/orders"
              style={{
                fontSize: 13,
                color: 'var(--fg-muted)',
                textDecoration: 'none',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              Voir tout <ArrowRight size={14} />
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <div style={{ padding: '48px 24px', textAlign: 'center', color: 'var(--fg-muted)' }}>
              <p style={{ margin: 0, fontWeight: 500 }}>Aucune commande reçue</p>
            </div>
          ) : (
            <div>
              {recentOrders.map((order, i) => (
                <div
                  key={order.id}
                  style={{
                    padding: '16px 24px',
                    borderBottom: i < recentOrders.length - 1 ? '1px solid var(--border-color)' : 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <div>
                    <p style={{ margin: '0 0 2px', fontWeight: 600, fontSize: 14, color: 'var(--fg)' }}>
                      Commande #{order.id}
                    </p>
                    <p style={{ margin: 0, fontSize: 12, color: 'var(--fg-muted)' }}>
                      {order.created_at ? new Date(order.created_at).toLocaleDateString('fr-FR') : '—'}
                      {' · '}{order.items?.length ?? 0} article(s)
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
                    <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--fg)', fontVariantNumeric: 'tabular-nums' }}>
                      {formatPrice(order.total_amount ?? 0)}
                    </span>
                    <StatusBadge status={order.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Side stats */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div
            style={{
              background: 'var(--surface)',
              borderRadius: 20,
              border: '1px solid var(--border-color)',
              padding: 24,
            }}
          >
            <h3 style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 700, color: 'var(--fg)' }}>
              Statistiques détaillées
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {[
                ['Vues totales', stats?.total_views ?? 0],
                ['Taux de conversion', stats?.conversion_rate ? `${stats.conversion_rate}%` : '0%'],
                ['Panier moyen', formatPrice(stats?.average_order_value ?? 0)],
                ['Satisfaction client', stats?.customer_satisfaction ? `${stats.customer_satisfaction} / 5` : '—'],
              ].map(([label, val], idx, arr) => (
                <div
                  key={label}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '11px 0',
                    borderBottom: idx < arr.length - 1 ? '1px solid var(--border-color)' : 'none',
                  }}
                >
                  <span style={{ fontSize: 13, color: 'var(--fg-muted)' }}>{label}</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--fg)', fontVariantNumeric: 'tabular-nums' }}>
                    {val}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              background: 'var(--surface-alt)',
              borderRadius: 20,
              border: '1px solid var(--border-color)',
              padding: 24,
              color: 'var(--fg)',
            }}
          >
            <span
              style={{
                display: 'inline-block',
                fontSize: 10,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: 'var(--accent-coral)',
                marginBottom: 8,
              }}
            >
              Croissance
            </span>
            <h3 style={{ margin: '0 0 8px', fontSize: 16, fontWeight: 700 }}>Boostez vos ventes</h3>
            <p style={{ margin: '0 0 18px', fontSize: 13, color: 'var(--fg-muted)', lineHeight: 1.55 }}>
              Mettez en avant vos meilleurs articles avec une promotion flash pour attirer plus d&apos;acheteurs.
            </p>
            <Link
              to="/seller/products"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                width: '100%',
                height: 40,
                borderRadius: 999,
                background: 'var(--pill-bg)',
                color: 'var(--pill-fg)',
                textDecoration: 'none',
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              Gérer mes produits <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>

      {/* Widget messages récents */}
      <div style={{ marginTop: 28 }}>
        <MessagesWidget />
      </div>
    </div>
  );
}

export default function SellerDashboardPage() {
  return <SellerDashboard />;
}
