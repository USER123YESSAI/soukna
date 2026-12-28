import { useCallback, useEffect, useState } from 'react';
import { sellerService } from '../../services/sellerService';
import { orderService } from '../../services/orderService';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import StatusBadge from '../../components/ui/StatusBadge';
import InlineChat from '../../components/messages/InlineChat';
import PageHeader from '../../components/ui/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import EmptyState from '../../components/ui/EmptyState';
import { formatPrice, formatDate, getErrorMessage } from '../../services/api';
import { exportToCsv } from '../../utils/csvExporter';
import toast from 'react-hot-toast';
import {
  Download,
  Check,
  Truck,
  PackageCheck,
  MessageSquare,
  Phone,
  MapPin,
  FileText,
  X,
  Package,
  ExternalLink,
} from 'lucide-react';
import ProductImage from '../../components/ui/ProductImage';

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

function buildWhatsappPhone(rawPhone) {
  if (!rawPhone) return null;
  const digits = String(rawPhone).replace(/[^\d]/g, '');
  if (!digits) return null;
  if (digits.startsWith('235')) return digits;
  if (digits.length === 8) return `235${digits}`;
  return digits;
}

function SellerOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [updatingKey, setUpdatingKey] = useState(null);
  const [openChats, setOpenChats] = useState({});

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

  const handleExportCsv = () => {
    if (!orders.length) return;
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
    const rows = orders.map((o) => [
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

  const updateStatus = async (orderId, status) => {
    if (status === 'cancelled') {
      const ok = window.confirm('Voulez-vous vraiment annuler cette commande ?');
      if (!ok) return;
    }
    setUpdatingKey(`${orderId}-${status}`);
    try {
      await orderService.updateStatus(orderId, status);
      toast.success('Statut mis à jour');
      await loadOrders(statusFilter);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setUpdatingKey(null);
    }
  };

  const toggleChat = (orderId) => {
    setOpenChats((prev) => ({ ...prev, [orderId]: !prev[orderId] }));
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Commandes reçues"
        subtitle="Consultez les articles, les coordonnées de livraison et échangez avec vos acheteurs"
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

      {/* Filtres par statut */}
      <div
        role="group"
        aria-label="Filtrer les commandes par statut"
        className="flex flex-wrap gap-2"
      >
        {STATUS_TABS.map((tab) => {
          const active = statusFilter === tab.value;
          return (
            <button
              key={tab.value || 'all'}
              type="button"
              onClick={() => setStatusFilter(tab.value)}
              aria-pressed={active}
              className="rounded-full px-4 py-1.5 text-xs font-semibold border cursor-pointer transition-colors"
              style={{
                background: active ? 'var(--pill-bg)' : 'var(--surface)',
                color: active ? 'var(--pill-fg)' : 'var(--fg)',
                borderColor: active ? 'var(--pill-bg)' : 'var(--border-color)',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <LoadingSpinner size="lg" />
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          title="Aucune commande pour le moment"
          description={
            statusFilter
              ? 'Aucune commande ne correspond à ce statut.'
              : 'Les commandes passées par les acheteurs apparaîtront ici.'
          }
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const phone = order.shipping_phone || order.buyer?.phone || '';
            const waPhone = buildWhatsappPhone(phone);
            const waText = waPhone
              ? `Bonjour ${order.buyer?.name || ''}, je vous contacte concernant votre commande ${order.order_number} sur Soukna.`
              : '';
            const isPaid = order.payment_status === 'paid';
            const isCancelled = order.status === 'cancelled';
            const isDelivered = order.status === 'delivered';

            return (
              <Card key={order.id} className="p-5 space-y-4">
                {/* En-tête commande */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold text-base m-0" style={{ color: 'var(--fg)' }}>
                        {order.order_number}
                      </p>
                      <StatusBadge status={order.status} />
                    </div>
                    <p className="text-xs mt-1 m-0" style={{ color: 'var(--fg-muted)' }}>
                      {formatDate(order.created_at)}
                    </p>
                    {order.buyer && (
                      <p className="text-xs font-medium mt-1 m-0" style={{ color: 'var(--fg-muted)' }}>
                        Acheteur :{' '}
                        <span className="font-semibold" style={{ color: 'var(--fg)' }}>
                          {order.buyer.name}
                        </span>
                      </p>
                    )}
                  </div>

                  <div className="text-right">
                    <p
                      className="text-lg font-extrabold tabular-nums m-0"
                      style={{ color: 'var(--fg)' }}
                    >
                      {formatPrice(order.total_amount)}
                    </p>
                    <div
                      className="mt-1 flex items-center justify-end gap-1.5 flex-wrap text-xs"
                      style={{ color: 'var(--fg-muted)' }}
                    >
                      <span>{getPaymentMethodLabel(order.payment_method)}</span>
                      <span
                        className="px-2 py-0.5 rounded-full text-[11px] font-bold border"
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
                  </div>
                </div>

                {/* Articles commandés */}
                {Array.isArray(order.items) && order.items.length > 0 && (
                  <div
                    className="rounded-xl p-3 space-y-2 border"
                    style={{
                      background: 'var(--surface-alt)',
                      borderColor: 'var(--border-color)',
                    }}
                  >
                    <p
                      className="text-[11px] font-bold uppercase tracking-wider m-0"
                      style={{ color: 'var(--fg-muted)' }}
                    >
                      Articles commandés ({order.items.length})
                    </p>
                    <div className="space-y-2">
                      {order.items.map((item, idx) => (
                        <div
                          key={item.id || `${order.id}-${idx}`}
                          className="flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {item.product?.image ? (
                              <ProductImage
                                src={item.product.image}
                                alt={item.product.title || 'Article'}
                                className="w-11 h-11 rounded-lg object-cover shrink-0 border"
                                style={{ width: 44, height: 44, borderRadius: 8, objectFit: 'cover', borderColor: 'var(--border-color)' }}
                              />
                            ) : (
                              <div
                                className="w-11 h-11 rounded-lg flex items-center justify-center shrink-0"
                                style={{
                                  background: 'var(--surface)',
                                  color: 'var(--fg-muted)',
                                }}
                              >
                                <Package size={16} aria-hidden="true" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <p
                                className="text-sm font-semibold truncate m-0"
                                style={{ color: 'var(--fg)' }}
                              >
                                {item.product?.title || 'Article'}
                              </p>
                              <p className="text-xs m-0" style={{ color: 'var(--fg-muted)' }}>
                                Qté : {item.quantity}
                                {item.unit_price ? ` · ${formatPrice(item.unit_price)} / unité` : ''}
                              </p>
                            </div>
                          </div>
                          {item.subtotal && (
                            <span
                              className="text-sm font-bold tabular-nums shrink-0"
                              style={{ color: 'var(--fg)' }}
                            >
                              {formatPrice(item.subtotal)}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Livraison & coordonnées acheteur */}
                {(order.shipping_city || order.shipping_address || phone || order.notes) && (
                  <div
                    className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs rounded-xl p-3 border"
                    style={{
                      background: 'var(--surface)',
                      borderColor: 'var(--border-color)',
                      color: 'var(--fg-muted)',
                    }}
                  >
                    <div className="space-y-1.5">
                      {(order.shipping_city || order.shipping_address) && (
                        <div className="flex items-start gap-2">
                          <MapPin size={14} className="shrink-0 mt-0.5" aria-hidden="true" />
                          <span>
                            <strong style={{ color: 'var(--fg)' }}>
                              {order.shipping_city || 'Ville non précisée'}
                            </strong>
                            {order.shipping_address ? ` — ${order.shipping_address}` : ''}
                          </span>
                        </div>
                      )}
                      {order.notes && (
                        <div className="flex items-start gap-2">
                          <FileText size={14} className="shrink-0 mt-0.5" aria-hidden="true" />
                          <span style={{ color: 'var(--fg)' }}>{order.notes}</span>
                        </div>
                      )}
                    </div>

                    {phone && (
                      <div className="flex flex-wrap items-center md:justify-end gap-2">
                        <a
                          href={`tel:${phone}`}
                          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-semibold border no-underline"
                          style={{
                            background: 'var(--surface-alt)',
                            color: 'var(--fg)',
                            borderColor: 'var(--border-color)',
                          }}
                        >
                          <Phone size={13} aria-hidden="true" />
                          <span>{phone}</span>
                        </a>
                        {waPhone && (
                          <a
                            href={`https://wa.me/${waPhone}?text=${encodeURIComponent(waText)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-semibold no-underline"
                            style={{ background: '#25D366', color: '#052e16' }}
                          >
                            <span>WhatsApp</span>
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Actions statut + chat */}
                <div
                  className="pt-3 border-t flex flex-wrap items-center justify-between gap-2"
                  style={{ borderColor: 'var(--border-color)' }}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="text-xs font-semibold mr-1"
                      style={{ color: 'var(--fg-muted)' }}
                    >
                      Changer statut :
                    </span>
                    {[
                      { key: 'confirmed', label: 'Confirmer', icon: <Check size={13} /> },
                      { key: 'shipped', label: 'Expédier', icon: <Truck size={13} /> },
                      { key: 'delivered', label: 'Livrer', icon: <PackageCheck size={13} /> },
                    ].map(({ key, label, icon }) => {
                      const isCurrent = order.status === key;
                      return (
                        <Button
                          key={key}
                          variant={isCurrent ? 'primary' : 'secondary'}
                          size="sm"
                          iconLeft={icon}
                          disabled={isCurrent || isCancelled || isDelivered}
                          loading={updatingKey === `${order.id}-${key}`}
                          onClick={() => updateStatus(order.id, key)}
                        >
                          {label}
                        </Button>
                      );
                    })}
                    {(order.status === 'pending' || order.status === 'confirmed') && (
                      <Button
                        variant="danger"
                        size="sm"
                        iconLeft={<X size={13} />}
                        loading={updatingKey === `${order.id}-cancelled`}
                        onClick={() => updateStatus(order.id, 'cancelled')}
                      >
                        Annuler
                      </Button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      to={`/seller/orders/${order.id}`}
                      iconLeft={<ExternalLink size={14} />}
                    >
                      Voir détails
                    </Button>
                    {order.buyer && (
                      <Button
                        variant={openChats[order.id] ? 'outline' : 'secondary'}
                        size="sm"
                        onClick={() => toggleChat(order.id)}
                        iconLeft={<MessageSquare size={14} />}
                      >
                        {openChats[order.id] ? 'Fermer le chat' : 'Contacter l’acheteur'}
                      </Button>
                    )}
                  </div>
                </div>

                {/* Chat direct vendeur-acheteur (props corrigées) */}
                {openChats[order.id] && order.buyer && (
                  <div className="pt-3 border-t" style={{ borderColor: 'var(--border-color)' }}>
                    <InlineChat
                      recipientId={order.buyer.id}
                      recipientName={order.buyer.name}
                      title={`Commande ${order.order_number} · ${order.buyer.name}`}
                      maxHeight={300}
                    />
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function SellerOrdersPage() {
  return <SellerOrders />;
}
