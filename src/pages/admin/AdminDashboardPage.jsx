import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../../services/adminService';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { formatPrice, getErrorMessage } from '../../services/api';
import { downloadCsvBlob } from '../../utils/csvExporter';
import toast from 'react-hot-toast';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import MessagesWidget from '../../components/messages/MessagesWidget';
import SalesChart from '../../components/analytics/SalesChart';
import {
  Download,
  Users,
  Package,
  ShoppingCart,
  TrendingUp,
  ShieldCheck,
  TicketPercent,
  ArrowRight,
  ChevronRight
} from 'lucide-react';

function KpiCard({ icon, label, value, sub, color, linkTo, linkLabel }) {
  return (
    <div style={{ background: 'var(--surface)', borderRadius: 16, border: '1px solid var(--border-color)', padding: '22px 24px', boxShadow: 'var(--shadow-sm)', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        {icon && <div style={{ width: 44, height: 44, borderRadius: 12, background: color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', color }}>{icon}</div>}
        {linkTo && (
          <Link to={linkTo} style={{ fontSize: 12, color: '#6366f1', textDecoration: 'none', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
            <span>{linkLabel ?? 'Voir'}</span>
            <ArrowRight size={13} />
          </Link>
        )}
      </div>
      <div>
        <div style={{ fontSize: 30, fontWeight: 800, color: 'var(--fg)', lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: 13, color: 'var(--fg-muted)', marginTop: 4, fontWeight: 500 }}>{label}</div>
        {sub && <div style={{ fontSize: 11, color: 'var(--fg-muted)', marginTop: 2 }}>{sub}</div>}
      </div>
    </div>
  );
}

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exportingOrders, setExportingOrders] = useState(false);

  useEffect(() => {
    adminService.getStats()
      .then(({ data }) => setStats(data))
      .catch(err => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleExportOrders = async () => {
    setExportingOrders(true);
    try {
      const res = await adminService.exportOrdersCsv();
      downloadCsvBlob(res.data, `commandes_plateforme_${new Date().toISOString().slice(0, 10)}.csv`);
      toast.success('Fichier CSV des commandes téléchargé');
    } catch (err) {
      toast.error('Erreur export : ' + getErrorMessage(err));
    } finally {
      setExportingOrders(false);
    }
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: '80px 0' }}><LoadingSpinner size="lg" /></div>;

  return (
    <div>
      <PageHeader
        title="Tableau de bord administrateur"
        subtitle="Vue d'ensemble en temps réel de l'activité, des transactions et des utilisateurs"
        actions={
          <Button
            variant="secondary"
            size="md"
            onClick={handleExportOrders}
            loading={exportingOrders}
            iconLeft={<Download size={15} />}
          >
            Exporter toutes les commandes (CSV)
          </Button>
        }
      />

      {/* KPIs */}
      <div className="dashboard-kpi-grid">
        <KpiCard icon={<Users size={20} />} label="Utilisateurs" value={stats?.users_count ?? stats?.total_users ?? 0} sub="comptes actifs" color="#6366f1" linkTo="/admin/users" />
        <KpiCard icon={<Package size={20} />} label="Produits" value={stats?.products_count ?? stats?.total_products ?? 0} sub="dans le catalogue" color="#f59e0b" linkTo="/admin/products" />
        <KpiCard icon={<ShoppingCart size={20} />} label="Commandes" value={stats?.orders_count ?? stats?.total_orders ?? 0} color="#10b981" />
        <KpiCard icon={<TrendingUp size={20} />} label="Revenus" value={formatPrice(stats?.total_revenue ?? 0)} color="#ec4899" />
      </div>

      {/* Graphique d'activité */}
      <div style={{ marginTop: 32, marginBottom: 32 }}>
        <SalesChart title="Volume & Performance globale de la plateforme" />
      </div>

      {/* Detail grid */}
      <div className="dashboard-split-grid-admin">
        {/* Quick actions */}
        <div style={{ background: 'var(--surface)', borderRadius: 20, border: '1px solid var(--border-color)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)' }}>
            <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Actions rapides</h2>
          </div>
          <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              { to: '/admin/users', label: 'Gérer les utilisateurs', desc: 'Suspendre, réactiver des comptes', color: '#6366f1', icon: <Users size={20} color="#6366f1" /> },
              { to: '/admin/products', label: 'Modérer les produits', desc: 'Valider, rejeter des produits', color: '#f59e0b', icon: <ShieldCheck size={20} color="#f59e0b" /> },
              { to: '/admin/coupons', label: 'Gérer les coupons', desc: 'Créer et modifier des codes promo', color: '#10b981', icon: <TicketPercent size={20} color="#10b981" /> },
            ].map(({ to, icon, label, desc, color }) => (
              <Link key={to} to={to} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', borderRadius: 12, textDecoration: 'none', border: '1px solid var(--border-color)', transition: 'all .15s' }}
                onMouseEnter={e => { e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.borderColor = color; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'white'; e.currentTarget.style.borderColor = 'var(--border)'; }}>
                {icon && <div style={{ width: 40, height: 40, borderRadius: 10, background: color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{icon}</div>}
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--fg)' }}>{label}</div>
                  <div style={{ fontSize: 12, color: 'var(--fg-muted)', marginTop: 2 }}>{desc}</div>
                </div>
                <ChevronRight size={18} style={{ marginLeft: 'auto', color: 'var(--fg-muted)' }} />
              </Link>
            ))}
          </div>
        </div>

        {/* Stats breakdown */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ background: 'var(--surface)', borderRadius: 20, border: '1px solid var(--border-color)', padding: 24, boxShadow: 'var(--shadow-sm)' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 700 }}>Détails statistiques</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {Object.entries(stats ?? {}).map(([key, val]) => {
                if (typeof val !== 'number' && typeof val !== 'string') return null;
                const labels = {
                  users_count: 'Utilisateurs', total_users: 'Utilisateurs',
                  products_count: 'Produits', total_products: 'Produits',
                  orders_count: 'Commandes', total_orders: 'Commandes',
                  total_revenue: 'Revenu total',
                  sellers_count: 'Vendeurs', buyers_count: 'Acheteurs',
                  pending_orders: 'Commandes en attente',
                };
                if (!labels[key]) return null;
                const isRevenue = key === 'total_revenue';
                return (
                  <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '11px 0', borderBottom: '1px solid var(--border-color)' }}>
                    <span style={{ fontSize: 13, color: 'var(--fg-muted)' }}>{labels[key]}</span>
                    <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--fg)' }}>
                      {isRevenue ? formatPrice(val) : val}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Alert card */}
          <div style={{ background: 'linear-gradient(135deg, #fef3c7, #fde68a)', borderRadius: 16, padding: '20px 24px', border: '1.5px solid #fcd34d' }}>
            <h4 style={{ margin: '0 0 6px', fontSize: 14, fontWeight: 700, color: '#92400e' }}>Produits en attente</h4>
            <p style={{ margin: '0 0 14px', fontSize: 12, color: '#b45309', lineHeight: 1.5 }}>
              Des produits soumis par les vendeurs attendent votre validation.
            </p>
            <Link to="/admin/products" style={{ fontSize: 13, fontWeight: 700, color: '#92400e', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span>Modérer maintenant</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>

      {/* Messagerie */}
      <div style={{ marginTop: 32 }}>
        <MessagesWidget />
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return <AdminDashboard />;
}
