import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import ThreeBackground from '../components/ThreeBackground';
import './Auth.css';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) return toast.error('Passwords do not match');
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      const user = await register(form.name, form.email, form.password);
      toast.success(`Welcome to ProjectBuddy, ${user.name}!`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page scanlines">
      <ThreeBackground />
      <div className="auth-container">
        <motion.div
          className="auth-card glass"
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6 }}
        >
          <div className="auth-logo">
            <Link to="/">
              <span className="logo-glyph">⬡</span>
              <span className="logo-name">PROJECT<span className="glow-cyan">BUDDY</span></span>
            </Link>
          </div>
          <div className="auth-header">
            <div className="auth-label">// NEW ACCOUNT</div>
            <h1 className="auth-title">Join <span className="glow-purple">Us</span></h1>
            <p className="auth-sub">Start your academic journey today</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="field-group">
              <label className="field-label">FULL NAME</label>
              <input
                className="neon-input"
                type="text"
                placeholder="Rahul Sharma"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div className="field-group">
              <label className="field-label">EMAIL ADDRESS</label>
              <input
                className="neon-input"
                type="email"
                placeholder="you@university.edu"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div className="field-group">
              <label className="field-label">PASSWORD</label>
              <input
                className="neon-input"
                type="password"
                placeholder="Min. 6 characters"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>
            <div className="field-group">
              <label className="field-label">CONFIRM PASSWORD</label>
              <input
                className="neon-input"
                type="password"
                placeholder="Repeat password"
                value={form.confirm}
                onChange={e => setForm({ ...form, confirm: e.target.value })}
                required
              />
            </div>
            <button type="submit" className="btn-neon btn-neon-purple w-full auth-btn" disabled={loading}>
              {loading ? <span className="btn-loading"><span className="spinner-sm" /> CREATING ACCOUNT...</span> : 'CREATE ACCOUNT →'}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login" className="auth-link">Sign In →</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
