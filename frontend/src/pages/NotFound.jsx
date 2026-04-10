import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiHome } from 'react-icons/hi';
import './NotFound.css';

export default function NotFound() {
  return (
    <div className="notfound-page page-enter">
      <motion.div
        className="notfound-content"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="notfound-code">404</div>
        <div className="notfound-shield">🛡️</div>
        <h1>Page Not Found</h1>
        <p>The page you're looking for doesn't exist or has been moved.</p>
        <Link to="/" className="btn btn-primary btn-lg">
          <HiHome size={18} /> Go Home
        </Link>
      </motion.div>
    </div>
  );
}
