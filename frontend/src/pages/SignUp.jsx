import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import ParticleBackground from '../components/ParticleBackground';
import { validateEmail, validatePassword, validatePhone } from '../utils/validators';
import './Auth.css';

export default function SignUp() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    fullName: '', email: '', password: '', confirmPassword: '',
    phone: '', dateOfBirth: '', gender: '', address: '', city: '', state: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors(prev => ({ ...prev, [e.target.name]: '' }));
  };

  const passwordStrength = validatePassword(form.password);

  const validateStep1 = () => {
    const errs = {};
    if (!form.fullName.trim()) errs.fullName = 'Full name is required';
    if (!validateEmail(form.email)) errs.email = 'Valid email is required';
    if (!passwordStrength.isValid) errs.password = 'Password must be at least 8 chars with uppercase, lowercase, number';
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep2 = () => {
    const errs = {};
    if (form.phone && !validatePhone(form.phone)) errs.phone = 'Invalid phone number';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (validateStep1()) setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep2()) return;
    setLoading(true);
    try {
      await signUp(form);
      toast.success('Account created! Please check your email to verify.');
      navigate('/');
    } catch (err) {
      toast.error(err.message || 'Sign up failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <ParticleBackground particleCount={40} />
      <div className="auth-page__gradient" />
      <motion.div className="auth-card auth-card--wide card-glass" initial={{ opacity: 0, y: 30, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }}>
        <div className="auth-card__header">
          <h1>Create Account</h1>
          <p>Join FEDE and start verifying news</p>
        </div>

        {/* Step indicator */}
        <div className="auth-steps">
          <div className={`auth-step ${step >= 1 ? 'auth-step--active' : ''}`}>
            <span className="auth-step__num">1</span> Account
          </div>
          <div className="auth-step__line" />
          <div className={`auth-step ${step >= 2 ? 'auth-step--active' : ''}`}>
            <span className="auth-step__num">2</span> Personal
          </div>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div key="step1" className="auth-form__grid" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="input-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="input-label" htmlFor="fullName">Full Name *</label>
                  <input id="fullName" className={`input ${errors.fullName ? 'input-error' : ''}`} name="fullName" value={form.fullName} onChange={handleChange} placeholder="Enter your full name" />
                  {errors.fullName && <span className="input-error-text">{errors.fullName}</span>}
                </div>
                <div className="input-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="input-label" htmlFor="signup-email">Email Address *</label>
                  <input id="signup-email" className={`input ${errors.email ? 'input-error' : ''}`} name="email" type="email" value={form.email} onChange={handleChange} placeholder="Enter your email" autoComplete="email" />
                  {errors.email && <span className="input-error-text">{errors.email}</span>}
                </div>
                <div className="input-group">
                  <label className="input-label" htmlFor="signup-password">Password *</label>
                  <input id="signup-password" className={`input ${errors.password ? 'input-error' : ''}`} name="password" type="password" value={form.password} onChange={handleChange} placeholder="Create a password" autoComplete="new-password" />
                  {form.password && (
                    <div className="password-strength">
                      <div className="password-strength__bar">
                        <div className="password-strength__fill" style={{ width: `${(passwordStrength.strength / 5) * 100}%`, background: passwordStrength.color }} />
                      </div>
                      <span style={{ color: passwordStrength.color, fontSize: 'var(--text-xs)' }}>{passwordStrength.label}</span>
                    </div>
                  )}
                  {errors.password && <span className="input-error-text">{errors.password}</span>}
                </div>
                <div className="input-group">
                  <label className="input-label" htmlFor="confirmPassword">Confirm Password *</label>
                  <input id="confirmPassword" className={`input ${errors.confirmPassword ? 'input-error' : ''}`} name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} placeholder="Confirm password" autoComplete="new-password" />
                  {errors.confirmPassword && <span className="input-error-text">{errors.confirmPassword}</span>}
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <button type="button" className="btn btn-primary btn-lg" style={{ width: '100%' }} onClick={handleNext}>
                    Next: Personal Details →
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div key="step2" className="auth-form__grid" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                <div className="input-group">
                  <label className="input-label" htmlFor="phone">Phone Number</label>
                  <input id="phone" className={`input ${errors.phone ? 'input-error' : ''}`} name="phone" value={form.phone} onChange={handleChange} placeholder="+91 9876543210" />
                  {errors.phone && <span className="input-error-text">{errors.phone}</span>}
                </div>
                <div className="input-group">
                  <label className="input-label" htmlFor="dob">Date of Birth</label>
                  <input id="dob" className="input" name="dateOfBirth" type="date" value={form.dateOfBirth} onChange={handleChange} />
                </div>
                <div className="input-group">
                  <label className="input-label" htmlFor="gender">Gender</label>
                  <select id="gender" className="select" name="gender" value={form.gender} onChange={handleChange}>
                    <option value="">Select</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                    <option value="prefer_not_to_say">Prefer not to say</option>
                  </select>
                </div>
                <div className="input-group">
                  <label className="input-label" htmlFor="city">City</label>
                  <input id="city" className="input" name="city" value={form.city} onChange={handleChange} placeholder="Your city" />
                </div>
                <div className="input-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="input-label" htmlFor="address">Address</label>
                  <input id="address" className="input" name="address" value={form.address} onChange={handleChange} placeholder="Your address" />
                </div>
                <div className="input-group">
                  <label className="input-label" htmlFor="state">State</label>
                  <input id="state" className="input" name="state" value={form.state} onChange={handleChange} placeholder="Your state" />
                </div>
                <div className="input-group" style={{ display: 'flex', alignItems: 'flex-end' }}>
                  <button type="button" className="btn btn-ghost" onClick={() => setStep(1)} style={{ width: '100%' }}>← Back</button>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label className="auth-terms">
                    <input type="checkbox" required /> I agree to the <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>
                  </label>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <button className="btn btn-primary btn-lg" type="submit" disabled={loading} style={{ width: '100%' }}>
                    {loading ? <><div className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} /> Creating Account...</> : 'Create Account'}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </form>
        <div className="auth-card__footer">
          <p>Already have an account? <Link to="/login" className="auth-form__link">Sign In</Link></p>
        </div>
      </motion.div>
    </div>
  );
}
