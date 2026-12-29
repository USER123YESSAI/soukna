const SUGGESTIONS = {
  buyer: {
    compact: [
      'Disponible ?',
      'Livraison à mon quartier ?',
      'Frais de livraison ?',
      'Point de rencontre ?',
    ],
    full: [
      'Bonjour, est-ce disponible ?',
      'Livraison possible à mon quartier ?',
      'Quels sont les frais de livraison ?',
      'On peut se retrouver en lieu public ?',
      'Paiement à la livraison possible ?',
    ],
    placeholder: 'Poser une question ou négocier la livraison...',
  },
  seller: {
    compact: [
      'Oui, disponible !',
      'Quel quartier ?',
      'Point de rencontre ?',
      'Airtel / Moov / Espèces',
    ],
    full: [
      'Oui, l’article est toujours disponible.',
      'Dans quel quartier êtes-vous ?',
      'On peut convenir d’un lieu de rencontre.',
      'Livraison par coursier / moto-taxi possible.',
      'Paiement espèces, Airtel ou Moov Money.',
    ],
    placeholder: 'Répondre à l’acheteur (lieu, délai, prix)...',
  },
  admin: {
    compact: [
      'Comment aider ?',
      'Signalement reçu',
      'N° de commande ?',
      'En vérification',
    ],
    full: [
      'Bonjour, comment puis-je vous aider ?',
      'Nous avons bien reçu votre signalement.',
      'Merci de préciser le numéro de commande.',
      'Votre demande est en cours de vérification.',
    ],
    placeholder: 'Écrire un message de support / modération...',
  },
};

export function getChatSuggestions(role, variant = 'full') {
  const key = role === 'seller' || role === 'admin' ? role : 'buyer';
  const entry = SUGGESTIONS[key];
  return {
    items: variant === 'compact' ? entry.compact : entry.full,
    placeholder: entry.placeholder,
  };
}
