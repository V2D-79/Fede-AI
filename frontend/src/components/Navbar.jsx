import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { HiMenu, HiX, HiSun, HiMoon, HiUser, HiLogout } from 'react-icons/hi';
import './Navbar.css';

const navLinks = [
  { path: '/', label: 'Home' },
  { path: '/analyze', label: 'Analyze' },
  { path: '/deepfake', label: 'Deepfake' },
  { path: '/report', label: 'Report' },
  { path: '/help', label: 'Help' },
  { path: '/about', label: 'About' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { user, profile, signOut, isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <>
      <nav className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`} role="navigation" aria-label="Main navigation">
        <div className="navbar__inner container">
          {/* Logo */}
          <Link to="/" className="navbar__logo" aria-label="FEDE Home">
            <div className="navbar__logo-icon">
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                <path d="M14 2L2 8v12l12 6 12-6V8L14 2z" fill="url(#logo-gradient)" opacity="0.9"/>
                <path d="M14 2L2 8v12l12 6 12-6V8L14 2z" stroke="url(#logo-gradient)" strokeWidth="1.5" fill="none"/>
                <text x="14" y="18" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold" fontFamily="Inter">F</text>
                <defs>
                  <linearGradient id="logo-gradient" x1="0" y1="0" x2="28" y2="28">
                    <stop stopColor="#6C5CE7"/>
                    <stop offset="1" stopColor="#00CEC9"/>
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <span className="navbar__logo-text">FEDE</span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="navbar__links hide-mobile">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`navbar__link ${location.pathname === link.path ? 'navbar__link--active' : ''}`}
              >
                {link.label}
                {location.pathname === link.path && (
                  <motion.div className="navbar__link-indicator" layoutId="nav-indicator" />
                )}
              </Link>
            ))}
          </div>

          {/* Right Section */}
          <div className="navbar__actions">
            {/* Theme Toggle */}
            <button
              className="navbar__theme-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={theme}
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {theme === 'dark' ? <HiSun size={20} /> : <HiMoon size={20} />}
                </motion.div>
              </AnimatePresence>
            </button>

            {/* Auth Buttons / User Menu */}
            {isAuthenticated ? (
              <div className="navbar__user-wrapper">
                <button
                  className="navbar__user-btn"
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  aria-label="User menu"
                >
                  <div className="navbar__avatar">
                    {profile?.full_name?.charAt(0) || user?.email?.charAt(0) || 'U'}
                  </div>
                </button>
                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      className="navbar__dropdown"
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                    >
                      <div className="navbar__dropdown-header">
                        <span className="navbar__dropdown-name">
                          {profile?.full_name || 'User'}
                        </span>
                        <span className="navbar__dropdown-email">
                          {user?.email}
                        </span>
                      </div>
                      <div className="navbar__dropdown-divider" />
                      <Link to="/profile" className="navbar__dropdown-item">
                        <HiUser size={16} /> Profile & History
                      </Link>
                      <button className="navbar__dropdown-item" onClick={handleSignOut}>
                        <HiLogout size={16} /> Sign Out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="navbar__auth hide-mobile">
                <Link to="/login" className="btn btn-ghost btn-sm">Login</Link>
                <Link to="/signup" className="btn btn-primary btn-sm">Sign Up</Link>
              </div>
            )}

            {/* Mobile Hamburger */}
            <button
              className="navbar__hamburger"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle mobile menu"
            >
              {mobileOpen ? <HiX size={24} /> : <HiMenu size={24} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="navbar__overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              className="navbar__drawer"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            >
              <div className="navbar__drawer-links">
                {navLinks.map((link) => (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`navbar__drawer-link ${location.pathname === link.path ? 'navbar__drawer-link--active' : ''}`}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
              <div className="navbar__drawer-divider" />
              {!isAuthenticated && (
                <div className="navbar__drawer-auth">
                  <Link to="/login" className="btn btn-secondary" style={{ width: '100%' }}>Login</Link>
                  <Link to="/signup" className="btn btn-primary" style={{ width: '100%' }}>Sign Up</Link>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
