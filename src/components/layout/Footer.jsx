import { Link } from 'react-router-dom';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="dk-footer">
      <div className="dk-footer-inner">
        <Link to="/" className="dk-footer-brand" aria-label="Soukna Accueil">
          <img src="/soukna-mark.svg" alt="" width="24" height="24" style={{ borderRadius: 5 }} />
          <span>
            soukna<span style={{ color: '#ff6b4a' }}>.</span>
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
          background: #000000;
          color: #ffffff;
          border-top: 1px solid #1c1c1f;
          padding: 28px var(--edge);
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
          color: #ffffff;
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
          color: #d4d4d8;
          font-size: 13.5px;
          text-decoration: underline;
          text-decoration-color: rgba(255, 255, 255, 0.25);
          text-underline-offset: 4px;
          transition: color 0.15s ease, text-decoration-color 0.15s ease;
        }

        .dk-footer-links a:hover {
          color: #ffffff;
          text-decoration-color: #ffffff;
        }

        .dk-footer-copy {
          font-size: 12.5px;
          color: #7c7c82;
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
