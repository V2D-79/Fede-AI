import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import ParticleBackground from '../components/ParticleBackground';
import { validateEmail } from '../utils/validators';
import './Auth.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!validateEmail(email)) newErrors.email = 'Please enter a valid email';
    if (password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setLoading(true);
    try {
      await signIn({ email, password });
      toast.success('Welcome back!');
      navigate('/');
    } catch (err) {
      toast.error(err.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <ParticleBackground particleCount={40} />
      <div className="auth-page__gradient" />
      <motion.div className="auth-card card-glass" initial={{ opacity: 0, y: 30, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.5 }}>
        <div className="auth-card__header">
          <h1>Welcome Back</h1>
          <p>Sign in to your FEDE account</p>
        </div>
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="input-group">
            <label className="input-label" htmlFor="login-email">Email Address</label>
            <input id="login-email" className={`input ${errors.email ? 'input-error' : ''}`} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email" autoComplete="email" />
            {errors.email && <span className="input-error-text">{errors.email}</span>}
          </div>
          <div className="input-group">
            <label className="input-label" htmlFor="login-password">Password</label>
            <input id="login-password" className={`input ${errors.password ? 'input-error' : ''}`} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" autoComplete="current-password" />
            {errors.password && <span className="input-error-text">{errors.password}</span>}
          </div>
          <div className="auth-form__options">
            <Link to="/forgot-password" className="auth-form__link">Forgot Password?</Link>
          </div>
          <button className="btn btn-primary btn-lg" type="submit" disabled={loading} style={{ width: '100%' }}>
            {loading ? <><div className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} /> Signing in...</> : 'Sign In'}
          </button>
        </form>
        <div className="auth-card__footer">
          <p>Don't have an account? <Link to="/signup" className="auth-form__link">Sign Up</Link></p>
        </div>
      </motion.div>
    </div>
  );
}
