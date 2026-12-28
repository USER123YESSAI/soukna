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
    <div className="max-w-6xl mx-auto py-4">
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Liste des articles */}
        <div className="lg:col-span-2 divide-y divide-[#cecece] border-t border-b border-[#080808]">
          {items.map((item) => (
            <div key={item.id} className="py-5 flex flex-wrap sm:flex-nowrap items-center gap-4">
              <div className="w-20 aspect-[4/5] overflow-hidden bg-[#f1f1f1] shrink-0">
                <ProductImage
                  src={item.product?.image}
                  alt={item.product?.title || 'Produit'}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 min-w-[180px]">
                <Link
                  to={`/products/${item.product?.id}`}
                  className="font-semibold text-[#080808] text-base hover:underline underline-offset-4 line-clamp-2 no-underline"
                >
                  {item.product?.title}
                </Link>
                <p className="text-xs text-[#626262] mt-1 font-medium tabular-nums">
                  Prix unitaire : <span className="text-[#080808]">{formatPrice(item.product?.price || item.unit_price)}</span>
                </p>
                {item.product?.seller && (
                  <p className="text-xs text-[#626262] mt-0.5">Vendeur : {item.product.seller.name}</p>
                )}
              </div>

              {/* Sélecteur quantité accessible (36px+) et sous-total */}
              <div className="flex items-center gap-4 shrink-0 ml-auto">
                <div className="flex items-center border border-[#cecece] bg-white">
                  <button
                    type="button"
                    aria-label={`Diminuer la quantité de ${item.product?.title || 'cet article'}`}
                    onClick={() => updateQuantity(item.id, Math.max(1, (item.quantity || 1) - 1))}
                    disabled={item.quantity <= 1}
                    className="w-9 h-9 flex items-center justify-center text-[#080808] hover:bg-[#f1f1f1] disabled:opacity-35 cursor-pointer transition-colors"
                  >
                    <Minus size={14} strokeWidth={2} aria-hidden="true" />
                  </button>
                  <span className="w-9 text-center text-sm font-semibold text-[#080808] tabular-nums">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    aria-label={`Augmenter la quantité de ${item.product?.title || 'cet article'}`}
                    onClick={() => updateQuantity(item.id, (item.quantity || 1) + 1)}
                    className="w-9 h-9 flex items-center justify-center text-[#080808] hover:bg-[#f1f1f1] cursor-pointer transition-colors"
                  >
                    <Plus size={14} strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>

                <div className="w-24 text-right">
                  <p className="font-bold text-sm sm:text-base text-[#080808] tabular-nums">{formatPrice(item.subtotal)}</p>
                </div>

                <button
                  type="button"
                  aria-label={`Retirer ${item.product?.title || 'cet article'} du panier`}
                  onClick={() => removeItem(item.id)}
                  className="w-9 h-9 flex items-center justify-center text-[#626262] hover:text-[#e12a12] hover:bg-[#fff5f4] transition-colors cursor-pointer"
                >
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Sidebar Résumé Sticky */}
        <div className="lg:col-span-1 sticky top-24">
          <Card className="p-6 border-[#080808]">
            <h2 className="text-base font-bold uppercase tracking-wider text-[#080808] pb-4 border-b border-[#cecece]">
              Résumé
            </h2>

            <div className="space-y-3 py-4 border-b border-[#cecece] text-sm">
              <div className="flex justify-between text-[#626262]">
                <span>Sous-total ({items.length} article{items.length > 1 ? 's' : ''})</span>
                <span className="font-semibold text-[#080808] tabular-nums">{formatPrice(total)}</span>
              </div>
              <div className="flex justify-between text-[#626262]">
                <span>Livraison standard</span>
                <span className="font-semibold text-[#080808]">Gratuite</span>
              </div>
            </div>

            <div className="flex justify-between items-baseline py-5">
              <span className="text-sm font-bold uppercase tracking-wider text-[#080808]">Total</span>
              <span className="text-2xl font-bold text-[#080808] tabular-nums">
                {formatPrice(total)}
              </span>
            </div>

            <Button
              to="/checkout"
              variant="primary"
              size="lg"
              className="w-full uppercase tracking-wider text-xs"
              iconRight={<ArrowRight size={16} />}
            >
              Commander maintenant
            </Button>

            <div className="mt-6 pt-5 border-t border-[#cecece] space-y-2.5 text-xs text-[#626262]">
              <div className="flex items-center gap-2">
                <ShieldCheck size={15} className="text-[#080808] shrink-0" aria-hidden="true" />
                <span>Paiement sécurisé et protégé</span>
              </div>
              <div className="flex items-center gap-2">
                <Check size={15} className="text-[#080808] shrink-0" aria-hidden="true" />
                <span>Garantie acheteur Soukna</span>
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
