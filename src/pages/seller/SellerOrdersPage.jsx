import { useCallback, useEffect, useMemo, useState } from 'react';
import { sellerService } from '../../services/sellerService';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import StatusBadge from '../../components/ui/StatusBadge';
import ProductImage from '../../components/ui/ProductImage';
import PageHeader from '../../components/ui/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import EmptyState from '../../components/ui/EmptyState';
import { formatPrice, formatDate, getErrorMessage } from '../../services/api';
import { exportToCsv } from '../../utils/csvExporter';
import toast from 'react-hot-toast';
import { Download, Search, Eye, Package } from 'lucide-react';

const STATUS_TABS = [
  { value: '', label: 'Toutes' },
  { value: 'pending', label: 'En attente' },
  { value: 'confirmed', label: 'Confirmées' },
  { value: 'shipped', label: 'Expédiées' },
  { value: 'delivered', label: 'Livrées' },
  { value: 'cancelled', label: 'Annulées' },
];

function getPaymentMethodLabel(method) {
  switch (method) {
    case 'airtel_money':
      return 'Airtel Money';
    case 'moov_money':
      return 'Moov Money';
    case 'mobile_pay':
      return 'Mobile Money';
    case 'card':
      return 'Carte bancaire';
    case 'paypal':
      return 'PayPal';
    case 'cod':
    default:
      return 'Espèces à la livraison';
  }
}

function SellerOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const loadOrders = useCallback(async (filter = statusFilter) => {
    setLoading(true);
    try {
      const params = filter ? { status: filter } : undefined;
      const { data } = await sellerService.getOrders(params);
      setOrders(data.data || data.orders || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadOrders(statusFilter);
  }, [statusFilter, loadOrders]);

  const filteredOrders = useMemo(() => {
    if (!searchQuery.trim()) return orders;
    const q = searchQuery.toLowerCase();
    return orders.filter((o) => {
      const itemsText = (o.items || [])
        .map((i) => i.product?.title || '')
        .join(' ')
        .toLowerCase();
      return (
        o.order_number?.toLowerCase().includes(q) ||
        o.buyer?.name?.toLowerCase().includes(q) ||
        o.shipping_city?.toLowerCase().includes(q) ||
        o.shipping_phone?.toLowerCase().includes(q) ||
        itemsText.includes(q)
      );
    });
  }, [orders, searchQuery]);

  const handleExportCsv = () => {
    if (!filteredOrders.length) return;
    const headers = [
      'N° Commande',
      'Date',
      'Acheteur',
      'Téléphone',
      'Ville',
      'Adresse',
      'Articles',
      'Statut',
      'Montant (FCFA)',
      'Mode Paiement',
      'Statut Paiement',
    ];
    const rows = filteredOrders.map((o) => [
      o.order_number,
      o.created_at ? new Date(o.created_at).toLocaleDateString('fr-FR') : '',
      o.buyer?.name || 'Inconnu',
      o.shipping_phone || o.buyer?.phone || '',
      o.shipping_city || o.buyer?.city || '',
      o.shipping_address || '',
      (o.items || [])
        .map((i) => `${i.product?.title || 'Article'} x${i.quantity}`)
        .join(' | '),
      o.status,
      o.total_amount,
      getPaymentMethodLabel(o.payment_method),
      o.payment_status === 'paid' ? 'Payé' : 'En attente',
    ]);
    exportToCsv(`commandes_vendeur_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
    toast.success('Export CSV généré avec succès !');
  };

  return (
    <div>
      <PageHeader
        title="Commandes reçues"
        subtitle="Consultez et suivez toutes les commandes passées sur votre boutique"
        actions={
          orders.length > 0 && (
            <Button
              variant="secondary"
              size="md"
              onClick={handleExportCsv}
              iconLeft={<Download size={16} />}
            >
              Exporter en CSV
            </Button>
          )
        }
      />

      {/* Barre de filtres par statut + recherche (identique à Mes produits) */}
      <div
        className="mb-5 flex flex-wrap items-center justify-between gap-4 p-3.5 rounded-2xl border"
        style={{
          background: 'var(--surface)',
          borderColor: 'var(--border-color)',
        }}
      >
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrer par statut">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.value || 'all'}
                type="button"
                onClick={() => setStatusFilter(tab.value)}
                aria-pressed={active}
                className="px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border-0"
                style={
                  active
                    ? { background: 'var(--pill-bg)', color: 'var(--pill-fg)' }
                    : { background: 'transparent', color: 'var(--fg-muted)' }
                }
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="w-full sm:w-64">
          <Input
            placeholder="Rechercher une commande..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            iconLeft={<Search size={16} style={{ color: 'var(--fg-muted)' }} />}
          />
        </div>
      </div>

      {/* Tableau des commandes (identique à Mes produits) */}
      {loading ? (
        <div className="flex justify-center py-20">
          <LoadingSpinner size="lg" />
        </div>
      ) : filteredOrders.length === 0 ? (
        <EmptyState
          title={searchQuery ? 'Aucune commande trouvée' : 'Aucune commande pour le moment'}
          description={
            searchQuery
              ? 'Essayez avec d’autres termes ou retirez le filtre.'
              : 'Les commandes passées par les acheteurs apparaîtront ici.'
          }
        />
      ) : (
        <Card padding={false} className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead
                className="border-b"
                style={{
                  background: 'var(--surface-alt)',
                  borderColor: 'var(--border-color)',
                }}
              >
                <tr>
                  <th className="py-3.5 px-4 text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--fg-muted)' }}>
                    Commande
                  </th>
                  <th className="py-3.5 px-4 text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--fg-muted)' }}>
                    Produit
                  </th>
                  <th className="py-3.5 px-4 text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--fg-muted)' }}>
                    Acheteur
                  </th>
                  <th className="py-3.5 px-4 text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--fg-muted)' }}>
                    Montant
                  </th>
                  <th className="py-3.5 px-4 text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--fg-muted)' }}>
                    Statut
                  </th>
                  <th className="py-3.5 px-4 text-xs font-bold uppercase tracking-wider text-right" style={{ color: 'var(--fg-muted)' }}>
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => {
                  const firstItem = order.items?.[0];
                  const extraCount = Math.max((order.items?.length || 0) - 1, 0);
                  const isPaid = order.payment_status === 'paid';

                  return (
                    <tr
                      key={order.id}
                      className="border-b last:border-b-0 transition-colors hover:bg-[var(--surface-alt)]"
                      style={{ borderColor: 'var(--border-color)' }}
                    >
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <p className="font-bold m-0" style={{ color: 'var(--fg)' }}>
                          {order.order_number}
                        </p>
                        <p className="text-xs m-0 mt-0.5" style={{ color: 'var(--fg-muted)' }}>
                          {formatDate(order.created_at)}
                        </p>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3 min-w-[180px]">
                          <div
                            className="w-12 h-12 rounded-xl overflow-hidden border shrink-0 flex items-center justify-center"
                            style={{
                              background: 'var(--surface-alt)',
                              borderColor: 'var(--border-color)',
                            }}
                          >
                            {firstItem?.product?.image ? (
                              <ProductImage
                                src={firstItem.product.image}
                                alt={firstItem.product.title || 'Article'}
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              />
                            ) : (
                              <Package size={16} style={{ color: 'var(--fg-muted)' }} aria-hidden="true" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p
                              className="font-bold line-clamp-1 m-0"
                              style={{ color: 'var(--fg)' }}
                            >
                              {firstItem?.product?.title || 'Article'}
                            </p>
                            <p className="text-xs m-0 mt-0.5" style={{ color: 'var(--fg-muted)' }}>
                              Qté : {firstItem?.quantity ?? 0}
                              {extraCount > 0 ? ` · +${extraCount} autre${extraCount > 1 ? 's' : ''}` : ''}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <p className="font-semibold m-0" style={{ color: 'var(--fg)' }}>
                          {order.buyer?.name || 'Inconnu'}
                        </p>
                        {(order.shipping_city || order.shipping_phone || order.buyer?.phone) && (
                          <p className="text-xs m-0 mt-0.5" style={{ color: 'var(--fg-muted)' }}>
                            {order.shipping_city || order.buyer?.city || ''}
                            {(order.shipping_city || order.buyer?.city) && (order.shipping_phone || order.buyer?.phone) ? ' · ' : ''}
                            {order.shipping_phone || order.buyer?.phone || ''}
                          </p>
                        )}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <p className="font-extrabold tabular-nums m-0" style={{ color: 'var(--fg)' }}>
                          {formatPrice(order.total_amount)}
                        </p>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-[11px]" style={{ color: 'var(--fg-muted)' }}>
                            {getPaymentMethodLabel(order.payment_method)}
                          </span>
                          <span
                            className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border"
                            style={
                              isPaid
                                ? {
                                    background: 'var(--status-success-bg)',
                                    color: 'var(--status-success-fg)',
                                    borderColor: 'var(--status-success-border)',
                                  }
                                : {
                                    background: 'var(--status-warning-bg)',
                                    color: 'var(--status-warning-fg)',
                                    borderColor: 'var(--status-warning-border)',
                                  }
                            }
                          >
                            {isPaid ? 'Payé' : 'En attente'}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusBadge status={order.status} />
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <Button
                          to={`/seller/orders/${order.id}`}
                          variant="secondary"
                          size="sm"
                          iconLeft={<Eye size={13} />}
                        >
                          Détails
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

export default function SellerOrdersPage() {
  return <SellerOrders />;
}
