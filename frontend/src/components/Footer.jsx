import { Link } from 'react-router-dom';
import { FaGithub, FaTwitter, FaLinkedin, FaShieldAlt } from 'react-icons/fa';
import './Footer.css';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    Product: [
      { label: 'Analyze News', path: '/analyze' },
      { label: 'Deepfake Detection', path: '/deepfake' },
      { label: 'Report Fake News', path: '/report' },
      { label: 'Trending News', path: '/#trending' },
    ],
    Resources: [
      { label: 'Help Center', path: '/help' },
      { label: 'About FEDE', path: '/about' },
      { label: 'How It Works', path: '/about#how-it-works' },
      { label: 'API Documentation', path: '#' },
    ],
    Legal: [
      { label: 'Privacy Policy', path: '#' },
      { label: 'Terms of Service', path: '#' },
      { label: 'Cookie Policy', path: '#' },
      { label: 'Disclaimer', path: '#' },
    ],
  };

  return (
    <footer className="footer" role="contentinfo">
      <div className="footer__gradient-border" />
      <div className="container">
        <div className="footer__grid">
          {/* Brand Column */}
          <div className="footer__brand">
            <div className="footer__logo">
              <FaShieldAlt className="footer__logo-icon" />
              <span className="footer__logo-text">FEDE</span>
            </div>
            <p className="footer__description">
              Empowering truth in the digital age. Verify news with AI-powered 
              analysis before you share.
            </p>
            <div className="footer__social">
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="footer__social-link">
                <FaGithub size={20} />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" aria-label="Twitter" className="footer__social-link">
                <FaTwitter size={20} />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="footer__social-link">
                <FaLinkedin size={20} />
              </a>
            </div>
          </div>

          {/* Link Columns */}
          {Object.entries(footerLinks).map(([heading, links]) => (
            <div key={heading} className="footer__column">
              <h4 className="footer__column-title">{heading}</h4>
              <ul className="footer__list">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link to={link.path} className="footer__link">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="footer__divider" />

        <div className="footer__bottom">
          <p className="footer__copyright">
            © {currentYear} FEDE — Fake Evidence Detection Engine. All rights reserved.
          </p>
          <p className="footer__tagline">
            Built with purpose. Powered by AI.
          </p>
        </div>
      </div>
    </footer>
  );
}
