import { Link } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';
import ProductImage from '../components/ui/ProductImage';
import PageHeader from '../components/ui/PageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { formatPrice } from '../services/api';
import { ArrowRight, Trash2, Minus, Plus, ShieldCheck, Check } from 'lucide-react';

function CartContent() {
  const { cart, loading, updateQuantity, removeItem, clearCart } = useCart();
  const items = cart?.items || [];

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4">
        <EmptyState
          title="Votre panier Soukna est vide"
          description="Parcourez notre catalogue et découvrez nos sélections disponibles."
          action={
            <Button to="/products" variant="primary" size="md" iconRight={<ArrowRight size={15} />}>
              Explorer le catalogue
            </Button>
          }
        />
      </div>
    );
  }

  const total = cart?.total ?? items.reduce((sum, item) => sum + parseFloat(item.subtotal || 0), 0);

  return (
    <div className="max-w-6xl mx-auto py-2">
      <PageHeader
        title={`Mon Panier (${items.length})`}
        subtitle="Vérifiez vos articles avant de finaliser votre commande"
        actions={
          <Button
            variant="danger"
            size="sm"
            onClick={clearCart}
            iconLeft={<Trash2 size={14} />}
          >
            Vider le panier
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Liste compacte des articles */}
        <Card padding={false} className="lg:col-span-8 overflow-hidden">
          <div className="divide-y" style={{ borderColor: 'var(--border-color)' }}>
            {items.map((item) => (
              <div
                key={item.id}
                className="px-4 py-3 flex flex-wrap sm:flex-nowrap items-center gap-3.5 transition-colors hover:bg-[var(--surface-alt)]"
                style={{ borderColor: 'var(--border-color)' }}
              >
                <div
                  className="w-14 h-14 rounded-xl overflow-hidden shrink-0 border"
                  style={{ background: 'var(--surface-alt)', borderColor: 'var(--border-color)' }}
                >
                  <ProductImage
                    src={item.product?.image}
                    alt={item.product?.title || 'Produit'}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>

                <div className="flex-1 min-w-[140px]">
                  <Link
                    to={`/products/${item.product?.id}`}
                    className="font-semibold text-sm hover:underline underline-offset-4 line-clamp-1 no-underline"
                    style={{ color: 'var(--fg)' }}
                  >
                    {item.product?.title}
                  </Link>
                  <p className="text-xs m-0 mt-0.5 tabular-nums" style={{ color: 'var(--fg-muted)' }}>
                    {formatPrice(item.product?.price || item.unit_price)} / unité
                    {item.product?.seller ? ` · ${item.product.seller.name}` : ''}
                  </p>
                </div>

                {/* Contrôles compacts */}
                <div className="flex items-center gap-3 shrink-0 ml-auto">
                  <div
                    className="flex items-center rounded-full border"
                    style={{ background: 'var(--surface)', borderColor: 'var(--border-color)' }}
                  >
                    <button
                      type="button"
                      aria-label={`Diminuer la quantité de ${item.product?.title || 'cet article'}`}
                      onClick={() => updateQuantity(item.id, Math.max(1, (item.quantity || 1) - 1))}
                      disabled={item.quantity <= 1}
                      className="w-8 h-8 flex items-center justify-center rounded-full disabled:opacity-35 cursor-pointer transition-colors hover:bg-[var(--surface-alt)]"
                      style={{ color: 'var(--fg)' }}
                    >
                      <Minus size={13} strokeWidth={2} aria-hidden="true" />
                    </button>
                    <span className="w-7 text-center text-xs font-bold tabular-nums" style={{ color: 'var(--fg)' }}>
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Augmenter la quantité de ${item.product?.title || 'cet article'}`}
                      onClick={() => updateQuantity(item.id, (item.quantity || 1) + 1)}
                      className="w-8 h-8 flex items-center justify-center rounded-full cursor-pointer transition-colors hover:bg-[var(--surface-alt)]"
                      style={{ color: 'var(--fg)' }}
                    >
                      <Plus size={13} strokeWidth={2} aria-hidden="true" />
                    </button>
                  </div>

                  <p
                    className="w-24 text-right font-bold text-sm tabular-nums m-0 whitespace-nowrap"
                    style={{ color: 'var(--fg)' }}
                  >
                    {formatPrice(item.subtotal)}
                  </p>

                  <button
                    type="button"
                    aria-label={`Retirer ${item.product?.title || 'cet article'} du panier`}
                    onClick={() => removeItem(item.id)}
                    className="w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer"
                    style={{ color: 'var(--fg-muted)' }}
                    title="Retirer"
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Résumé compact sticky */}
        <div className="lg:col-span-4 lg:sticky lg:top-24">
          <Card className="p-5">
            <h2
              className="text-sm font-bold uppercase tracking-wider pb-3 m-0 border-b"
              style={{ color: 'var(--fg)', borderColor: 'var(--border-color)' }}
            >
              Résumé
            </h2>

            <div className="space-y-2.5 py-3.5 border-b text-xs" style={{ borderColor: 'var(--border-color)' }}>
              <div className="flex justify-between gap-2" style={{ color: 'var(--fg-muted)' }}>
                <span>Sous-total ({items.length} article{items.length > 1 ? 's' : ''})</span>
                <span className="font-semibold tabular-nums" style={{ color: 'var(--fg)' }}>
                  {formatPrice(total)}
                </span>
              </div>
              <div className="flex justify-between gap-2" style={{ color: 'var(--fg-muted)' }}>
                <span>Livraison</span>
                <span className="font-semibold" style={{ color: 'var(--fg)' }}>À convenir</span>
              </div>
            </div>

            <div className="flex justify-between items-baseline py-4">
              <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--fg)' }}>
                Total
              </span>
              <span className="text-xl font-bold tabular-nums" style={{ color: 'var(--fg)' }}>
                {formatPrice(total)}
              </span>
            </div>

            <Button
              to="/checkout"
              variant="primary"
              size="md"
              className="w-full whitespace-nowrap"
              iconRight={<ArrowRight size={15} />}
            >
              Passer la commande
            </Button>

            <div className="mt-4 pt-3.5 border-t space-y-2 text-[11.5px]" style={{ borderColor: 'var(--border-color)', color: 'var(--fg-muted)' }}>
              <div className="flex items-center gap-2">
                <ShieldCheck size={14} className="shrink-0" style={{ color: 'var(--fg)' }} aria-hidden="true" />
                <span>Paiement à la livraison ou Mobile Money</span>
              </div>
              <div className="flex items-center gap-2">
                <Check size={14} className="shrink-0" style={{ color: 'var(--fg)' }} aria-hidden="true" />
                <span>Négociez la remise directement par chat</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function CartPage() {
  return <CartContent />;
}
