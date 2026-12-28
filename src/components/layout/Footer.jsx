import { Link } from 'react-router-dom';
import { ArrowUp, ArrowUpRight } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="ed-footer">
      <div className="ed-footer-top">
        <Link to="/" aria-label="Soukna Accueil">
          <img src="/soukna-mark.svg" alt="Soukna" width="52" height="52" className="ed-footer-mark" />
        </Link>

        <div className="ed-footer-col">
          <span className="ed-footer-heading">Navigation</span>
          <Link to="/" className="ed-link-line">Accueil</Link>
          <Link to="/products" className="ed-link-line">Catalogue</Link>
          <Link to="/products?discount=true" className="ed-link-line">Promotions</Link>
        </div>

        <div className="ed-footer-col">
          <span className="ed-footer-heading">Compte</span>
          <Link to="/login" className="ed-link-line">Connexion</Link>
          <Link to="/register" className="ed-link-line">
            Devenir vendeur <ArrowUpRight size={14} style={{ marginLeft: 4 }} />
          </Link>
        </div>

        <div className="ed-footer-col">
          <span className="ed-footer-heading">Légal</span>
          <Link to="/terms" className="ed-link-line">Conditions d&apos;utilisation</Link>
          <Link to="/privacy" className="ed-link-line">Politique de confidentialité</Link>
        </div>

        <button type="button" onClick={scrollToTop} className="ed-arrow ed-footer-top-btn">
          <span>Haut de page</span>
          <ArrowUp size={16} />
        </button>
      </div>

      <img
        src="/soukna-wordmark.svg"
        alt="SOUKNA"
        className="ed-footer-wordmark"
        width="1320"
        height="200"
      />

      <div className="ed-footer-bottom">
        <span>© {currentYear} SOUKNA. Tous droits réservés.</span>
        <div className="ed-footer-legal">
          <Link to="/privacy" className="ed-link-line">Confidentialité</Link>
          <Link to="/terms" className="ed-link-line">Conditions</Link>
        </div>
      </div>

      <style>{`
        .ed-footer {
          border-top: 1px solid var(--ink);
          background: var(--paper);
          color: var(--ink);
          margin-top: var(--column);
          padding: clamp(28px, 3vw, 48px) var(--edge) 18px;
        }

        .ed-footer-top {
          display: grid;
          grid-template-columns: auto repeat(3, minmax(0, 1fr)) auto;
          align-items: start;
          gap: clamp(24px, 4vw, 56px);
          padding-bottom: clamp(32px, 5vw, 64px);
        }

        .ed-footer-mark {
          width: 48px;
          height: 48px;
          display: block;
        }

        .ed-footer-col {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 6px;
          font-size: 14.5px;
        }

        .ed-footer-col a {
          min-height: 30px;
          color: var(--ink);
          text-decoration: none;
        }

        .ed-footer-heading {
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: var(--muted);
          margin-bottom: 6px;
        }

        .ed-footer-top-btn {
          font-size: 14px;
          font-weight: 600;
          background: none;
          border: none;
          padding: 0;
          cursor: pointer;
          color: var(--ink);
          min-height: 32px;
        }

        .ed-footer-wordmark {
          display: block;
          width: 100%;
          max-width: 1120px;
          height: auto;
          margin: 8px auto 0;
        }

        .ed-footer-bottom {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding-top: 14px;
          margin-top: 12px;
          border-top: 1px solid var(--rule);
          font-size: 12.5px;
          color: var(--muted);
        }

        .ed-footer-legal {
          display: flex;
          gap: 20px;
        }

        .ed-footer-legal a {
          color: var(--ink);
          text-decoration: none;
          min-height: 28px;
        }

        @media (max-width: 820px) {
          .ed-footer-top {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 28px 20px;
          }
          .ed-footer-top-btn {
            grid-column: 1 / -1;
            justify-self: start;
          }
        }
      `}</style>
    </footer>
  );
}
