import { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { HelpCircle, X, ChevronDown, ShieldCheck } from 'lucide-react';

const CONTEXT_GUIDES = {
  product: {
    title: 'Acheter en toute confiance',
    items: [
      {
        q: 'Comment négocier la livraison ?',
        a: 'Cliquez sur « Contacter le vendeur » pour discuter dans le chat Soukna et convenir du quartier, du point de rencontre ou d’un coursier / moto-taxi.',
      },
      {
        q: 'Comment vérifier un produit d’occasion ?',
        a: 'Privilégiez un lieu public en journée. Vérifiez l’état physique, l’écran/les accessoires et testez l’article avant de payer.',
      },
      {
        q: 'Un doute sur cette annonce ?',
        a: 'Utilisez le lien « Signaler cette annonce » sous les boutons d’action pour prévenir l’équipe Soukna.',
      },
    ],
  },
  checkout: {
    title: 'Aide commande & paiement',
    items: [
      {
        q: 'Comment payer par Airtel Money ou Moov Money ?',
        a: 'Sélectionnez votre mode de paiement puis confirmez les modalités d’envoi avec le vendeur via le chat de la commande.',
      },
      {
        q: 'Puis-je payer en espèces ?',
        a: 'Oui, choisissez « Paiement à la livraison (Espèces) » et réglez après avoir vérifié votre article à la remise.',
      },
      {
        q: 'Que mettre dans le quartier / point de repère ?',
        a: 'Indiquez votre quartier (ex. Chagoua, Moursal, Atrone) et un repère connu pour faciliter le rendez-vous.',
      },
    ],
  },
  sellerForm: {
    title: 'Vendre plus vite sur Soukna',
    items: [
      {
        q: 'Comment réussir mes photos ?',
        a: 'Pour l’occasion, utilisez de vraies photos nettes prises avec votre téléphone en plein jour (évitez les images trouvées sur Google).',
      },
      {
        q: 'À quoi sert l’Assistant IA ?',
        a: 'Écrivez quelques mots en haut du formulaire : il propose un titre vendeur, une description propre, la catégorie et l’état. Relisez toujours avant de publier.',
      },
      {
        q: 'Quel état choisir ?',
        a: 'Neuf (jamais utilisé), Comme neuf (utilisé très peu, aucune marque), Bon état (fonctionne parfaitement, légères traces), Occasion (traces d’usage visibles).',
      },
    ],
  },
  messages: {
    title: 'Conseils pour le chat',
    items: [
      {
        q: 'Quoi préciser pour la remise ?',
        a: 'Confirmez la disponibilité, le prix final, le lieu de rencontre ou les frais de coursier, et le mode de paiement.',
      },
      {
        q: 'Rester prudent',
        a: 'Évitez de payer à l’avance une personne que vous ne connaissez pas. Privilégiez la vérification en main propre.',
      },
    ],
  },
  default: {
    title: 'Besoin d’aide ?',
    items: [
      {
        q: 'Comment acheter sur Soukna ?',
        a: 'Choisissez un produit neuf ou d’occasion, discutez avec le vendeur pour la livraison, puis commandez et payez à la remise ou par Mobile Money.',
      },
      {
        q: 'Comment vendre mes articles ?',
        a: 'Créez un compte vendeur gratuitement (0 FCFA) et publiez vos articles neufs ou ce que vous n’utilisez plus.',
      },
      {
        q: 'Comment filtrer près de chez moi ?',
        a: 'Dans le Catalogue, utilisez le filtre Ville et les boutons rapides Tous | Neuf | Occasion.',
      },
    ],
  },
};

function getContextKey(pathname) {
  if (pathname.startsWith('/seller/products/new') || pathname.includes('/edit')) return 'sellerForm';
  if (pathname.startsWith('/checkout')) return 'checkout';
  if (pathname.includes('/messages')) return 'messages';
  if (/^\/(products|buyer\/catalogue|seller\/catalogue|admin\/catalogue)\/\d+/.test(pathname)) return 'product';
  return 'default';
}

export default function SouknaHelpWidget() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [openIdx, setOpenIdx] = useState(0);

  const guide = useMemo(() => {
    const key = getContextKey(pathname);
    return CONTEXT_GUIDES[key] || CONTEXT_GUIDES.default;
  }, [pathname]);

  return (
    <div
      style={{
        position: 'fixed',
        right: 18,
        bottom: 18,
        zIndex: 45,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: 10,
      }}
    >
      {open && (
        <div
          role="dialog"
          aria-label="Assistant d’aide Soukna"
          className="rounded-2xl border overflow-hidden"
          style={{
            width: 'min(330px, calc(100vw - 36px))',
            background: 'var(--surface)',
            color: 'var(--fg)',
            borderColor: 'var(--border-color)',
            boxShadow: '0 16px 40px rgba(0, 0, 0, 0.18)',
          }}
        >
          <div
            className="flex items-center justify-between gap-2 px-4 py-3 border-b"
            style={{
              background: 'var(--surface-alt)',
              borderColor: 'var(--border-color)',
            }}
          >
            <div className="flex items-center gap-2 min-w-0">
              <ShieldCheck size={16} style={{ color: 'var(--accent-coral)', flexShrink: 0 }} aria-hidden="true" />
              <span className="text-xs font-bold truncate" style={{ color: 'var(--fg)' }}>
                {guide.title}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fermer l’aide"
              className="w-7 h-7 rounded-full flex items-center justify-center border cursor-pointer shrink-0"
              style={{
                background: 'var(--surface)',
                color: 'var(--fg)',
                borderColor: 'var(--border-color)',
              }}
            >
              <X size={13} aria-hidden="true" />
            </button>
          </div>

          <div className="divide-y" style={{ borderColor: 'var(--border-color)' }}>
            {guide.items.map((item, idx) => {
              const expanded = openIdx === idx;
              return (
                <div key={item.q} style={{ borderColor: 'var(--border-color)' }}>
                  <button
                    type="button"
                    onClick={() => setOpenIdx(expanded ? -1 : idx)}
                    aria-expanded={expanded}
                    className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left cursor-pointer border-0 bg-transparent"
                  >
                    <span className="text-xs font-semibold" style={{ color: 'var(--fg)' }}>
                      {item.q}
                    </span>
                    <ChevronDown
                      size={14}
                      aria-hidden="true"
                      style={{
                        color: 'var(--fg-muted)',
                        flexShrink: 0,
                        transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.15s ease',
                      }}
                    />
                  </button>
                  {expanded && (
                    <p
                      className="px-4 pb-3 pt-0 m-0 text-xs leading-relaxed"
                      style={{ color: 'var(--fg-muted)' }}
                    >
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          setOpenIdx(0);
        }}
        aria-expanded={open}
        aria-label={open ? 'Fermer l’aide Soukna' : 'Ouvrir l’aide Soukna'}
        className="h-11 px-4 rounded-full inline-flex items-center gap-2 text-xs font-bold border cursor-pointer transition-transform hover:scale-[1.03]"
        style={{
          background: 'var(--pill-bg)',
          color: 'var(--pill-fg)',
          borderColor: 'var(--border-color)',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.18)',
        }}
      >
        {open ? <X size={15} aria-hidden="true" /> : <HelpCircle size={15} aria-hidden="true" />}
        <span>{open ? 'Fermer' : 'Aide'}</span>
      </button>
    </div>
  );
}
