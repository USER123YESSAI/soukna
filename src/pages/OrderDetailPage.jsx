import { useEffect, useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { orderService } from '../services/orderService';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ProductImage from '../components/ui/ProductImage';
import StatusBadge from '../components/ui/StatusBadge';
import InlineChat from '../components/messages/InlineChat';
import { formatPrice, formatDate, getErrorMessage } from '../services/api';
import toast from 'react-hot-toast';
import { ArrowLeft, Star, Printer, XCircle, MessageSquare, ChevronDown, Check, Truck, PackageCheck } from 'lucide-react';
import Button from '../components/ui/Button';


function OrderDetail({ backTo = '/buyer/orders' }) {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [openChats, setOpenChats] = useState({}); // { targetId: true/false }
  const [printingInvoice, setPrintingInvoice] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(null);

  const load = () => {
    orderService
      .getById(id)
      .then(({ data }) => setOrder(data.order || data))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [id]);

  const handlePrintInvoice = async () => {
    setPrintingInvoice(true);
    try {
      const res = await orderService.getInvoice(id);
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(res.data);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
          printWindow.print();
        }, 400);
      } else {
        toast.error('Veuillez autoriser les fenêtres pop-up pour afficher la facture.');
      }
    } catch (error) {
      toast.error('Erreur lors de la récupération de la facture : ' + getErrorMessage(error));
    } finally {
      setPrintingInvoice(false);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm('Annuler cette commande ?')) return;
    try {
      await orderService.cancel(id);
      toast.success('Commande annulée');
      load();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleStatusChange = async (nextStatus) => {
    if (nextStatus === 'cancelled' && !window.confirm('Annuler cette commande ?')) return;
    setUpdatingStatus(nextStatus);
    try {
      await orderService.updateStatus(id, nextStatus);
      toast.success('Statut mis à jour');
      load();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setUpdatingStatus(null);
    }
  };

  // Extraire les vendeurs uniques de la commande
  const uniqueSellers = useMemo(() => {
    if (!order?.items) return [];
    const seen = new Map();
    order.items.forEach(item => {
      if (item.seller && !seen.has(item.seller.id)) {
        seen.set(item.seller.id, item.seller);
      }
    });
    return Array.from(seen.values());
  }, [order]);

  const toggleChat = (sellerId) => {
    setOpenChats(prev => ({ ...prev, [sellerId]: !prev[sellerId] }));
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!order) return <p>Commande introuvable.</p>;

  const isSellerView = backTo.startsWith('/seller') || (user?.role === 'seller' && order.buyer?.id !== user?.id);
  const chatTargets = isSellerView
    ? (order.buyer && order.buyer.id !== user?.id ? [order.buyer] : [])
    : uniqueSellers.filter((s) => s.id !== user?.id);

  return (
    <div className="mx-auto max-w-2xl">
      <Link to={backTo} className="inline-flex items-center gap-1.5 text-sm text-indigo-600 hover:underline">
        <ArrowLeft size={16} /> Retour aux commandes
      </Link>
      <div className="mt-4 rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{order.order_number}</h1>
          <StatusBadge status={order.status} />
        </div>
        <p className="mt-1 text-sm text-slate-500">{formatDate(order.created_at)}</p>
        {isSellerView && order.buyer && (
          <p className="mt-1 text-sm text-slate-600">
            Acheteur : <strong className="text-slate-900">{order.buyer.name}</strong>
          </p>
        )}

        <div className="mt-6 space-y-3">
          {order.items?.map((item) => (
            <div key={item.id} className="flex gap-4 border-b border-slate-100 pb-3">
              {item.product?.image && (
                <div style={{ width: 64, height: 64, flexShrink: 0, borderRadius: 8, overflow: 'hidden' }}>
                  <ProductImage src={item.product.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              )}
              <div className="flex-1">
                <p className="font-medium">{item.product?.title}</p>
                <p className="text-sm text-slate-500">
                  {item.quantity} × {formatPrice(item.unit_price)}
                </p>
                {!isSellerView && item.seller && <p className="text-xs text-slate-400">Vendeur : {item.seller.name}</p>}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                <p className="font-medium" style={{ margin: 0 }}>{formatPrice(item.subtotal)}</p>
                {!isSellerView && item.product?.id && (
                  <Link
                    to={`/products/${item.product.id}#reviews-section`}
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: '#4f46e5',
                      textDecoration: 'none',
                      background: 'var(--surface-alt)',
                      padding: '4px 10px',
                      borderRadius: 99,
                      border: '1px solid var(--border-color)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4
                    }}
                  >
                    <Star size={13} className="text-amber-500 fill-amber-400" /> Noter le produit
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 space-y-1 text-sm">
          {order.discount_amount > 0 && (
            <p className="text-green-600">Réduction : -{formatPrice(order.discount_amount)}</p>
          )}
          {order.coupon && <p>Coupon : {order.coupon.code}</p>}
          <p className="text-lg font-bold text-indigo-600">Total : {formatPrice(order.total_amount)}</p>
        </div>

        {/* Section Paiement & Facture */}
        <div className="mt-4 rounded-lg border border-slate-100 bg-slate-50 p-4 text-sm flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-semibold text-slate-700">Mode de paiement : </span>
            <span className="text-slate-600">
              {order.payment_method === 'card' && 'Carte bancaire'}
              {order.payment_method === 'paypal' && 'PayPal'}
              {order.payment_method === 'airtel_money' && 'Airtel Money'}
              {order.payment_method === 'moov_money' && 'Moov Money'}
              {order.payment_method === 'mobile_pay' && 'Mobile Money'}
              {order.payment_method === 'cod' && 'Espèces à la livraison'}
              {!['card', 'paypal', 'airtel_money', 'moov_money', 'mobile_pay', 'cod'].includes(order.payment_method) && (order.payment_method || 'Non renseigné')}
            </span>
            <span className={`ml-3 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${order.payment_status === 'paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
              {order.payment_status === 'paid' ? 'Payé' : 'En attente de paiement'}
            </span>
          </div>

          <button
            type="button"
            onClick={handlePrintInvoice}
            disabled={printingInvoice}
            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition shadow-sm"
          >
            <Printer size={14} />
            {printingInvoice ? 'Chargement...' : 'Facture (PDF / Imprimer)'}
          </button>
        </div>

        <div className="mt-4 rounded-lg bg-slate-50 p-4 text-sm">
          <p className="font-semibold text-slate-700 mb-1">Adresse de livraison :</p>
          <p>{order.shipping_address}</p>
          <p>{order.shipping_city}</p>
          {order.shipping_phone && <p>{order.shipping_phone}</p>}
          {order.notes && <p className="mt-2 text-xs text-slate-600"><strong>Note :</strong> {order.notes}</p>}
        </div>

        {isSellerView ? (
          <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 mr-1">Changer statut :</span>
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
                  disabled={isCurrent || order.status === 'cancelled' || order.status === 'delivered'}
                  loading={updatingStatus === key}
                  onClick={() => handleStatusChange(key)}
                >
                  {label}
                </Button>
              );
            })}
            {(order.status === 'pending' || order.status === 'confirmed') && (
              <Button
                variant="danger"
                size="sm"
                iconLeft={<XCircle size={13} />}
                loading={updatingStatus === 'cancelled'}
                onClick={() => handleStatusChange('cancelled')}
              >
                Annuler
              </Button>
            )}
          </div>
        ) : (
          order.status === 'pending' && (
            <button
              type="button"
              onClick={handleCancel}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
            >
              <XCircle size={15} />
              Annuler la commande
            </button>
          )
        )}
      </div>

      {/* ── Messagerie avec l'acheteur (vue vendeur) ou le(s) vendeur(s) (vue acheteur) ── */}
      {isAuthenticated && chatTargets.length > 0 && (
        <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {chatTargets.map(target => (
            <div key={target.id}>
              {/* Bouton toggle */}
              <button
                type="button"
                onClick={() => toggleChat(target.id)}
                style={{
                  width: '100%', padding: '12px 16px',
                  borderRadius: openChats[target.id] ? '14px 14px 0 0' : 14,
                  border: '1px solid var(--border-color)',
                  borderBottom: openChats[target.id] ? 'none' : '1px solid var(--border-color)',
                  background: openChats[target.id] ? 'var(--surface-alt)' : 'var(--surface)',
                  cursor: 'pointer', fontFamily: 'inherit',
                  display: 'flex', alignItems: 'center', gap: 10,
                  transition: 'all .15s',
                }}
              >
                <MessageSquare size={18} className="text-indigo-600 shrink-0" />
                <span style={{ fontWeight: 600, fontSize: 14, color: 'var(--fg)' }}>
                  Contacter {target.name}{isSellerView ? ' (acheteur)' : ''}
                </span>
                <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', color: 'var(--fg-muted)', transition: 'transform .2s', transform: openChats[target.id] ? 'rotate(180deg)' : 'rotate(0)' }}>
                  <ChevronDown size={16} />
                </span>
              </button>

              {/* Chat inline */}
              {openChats[target.id] && (
                <div style={{ borderRadius: '0 0 14px 14px', overflow: 'hidden', marginTop: -1 }}>
                  <InlineChat
                    recipientId={target.id}
                    recipientName={target.name}
                    title={`Commande ${order.order_number} · ${target.name}`}
                    maxHeight={300}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function OrderDetailPage({ backTo = '/buyer/orders' }) {
  return <OrderDetail backTo={backTo} />;
}
