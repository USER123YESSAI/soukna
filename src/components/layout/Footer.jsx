import { Link } from 'react-router-dom';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="dk-footer">
      <div className="dk-footer-inner">
        <Link to="/" className="dk-footer-brand" aria-label="Soukna Accueil">
          <img src="/soukna-mark.svg" alt="" width="24" height="24" style={{ borderRadius: 5 }} />
          <span>
            soukna<span style={{ color: 'var(--accent-coral)' }}>.</span>
          </span>
        </Link>

        <nav className="dk-footer-links" aria-label="Liens de pied de page">
          <Link to="/products">Catalogue</Link>
          <Link to="/register">Devenir vendeur</Link>
          <Link to="/terms">Conditions</Link>
          <Link to="/privacy">Confidentialité</Link>
        </nav>

        <span className="dk-footer-copy">© {currentYear} SOUKNA</span>
      </div>

      <style>{`
        .dk-footer {
          background: var(--bg);
          color: var(--fg);
          border-top: 1px solid var(--border-color);
          padding: 28px var(--edge);
          transition: background-color 0.2s ease, border-color 0.2s ease;
        }

        .dk-footer-inner {
          max-width: 1360px;
          margin: 0 auto;
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
        }

        .dk-footer-brand {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          text-decoration: none;
          color: var(--fg);
          font-weight: 800;
          font-size: 17px;
          letter-spacing: -0.04em;
        }

        .dk-footer-links {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: clamp(18px, 3vw, 40px);
        }

        .dk-footer-links a {
          color: var(--nav-link);
          font-size: 13.5px;
          text-decoration: underline;
          text-decoration-color: var(--nav-underline);
          text-underline-offset: 4px;
          transition: color 0.15s ease, text-decoration-color 0.15s ease;
        }

        .dk-footer-links a:hover {
          color: var(--fg);
          text-decoration-color: var(--fg);
        }

        .dk-footer-copy {
          font-size: 12.5px;
          color: var(--fg-muted);
          letter-spacing: 0.03em;
        }

        @media (max-width: 720px) {
          .dk-footer-inner {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>
    </footer>
  );
}
