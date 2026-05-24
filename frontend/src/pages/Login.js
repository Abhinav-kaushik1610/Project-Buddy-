import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import ThreeBackground from '../components/ThreeBackground';
import './Auth.css';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name}!`);
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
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
            <div className="auth-label">// SECURE ACCESS</div>
            <h1 className="auth-title">Welcome <span className="glow-cyan">Back</span></h1>
            <p className="auth-sub">Sign in to your student portal</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="field-group">
              <label className="field-label">EMAIL ADDRESS</label>
              <input
                className="neon-input"
                type="email"
                placeholder="student@university.edu"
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
                placeholder="••••••••••"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>
            <button type="submit" className="btn-neon w-full auth-btn" disabled={loading}>
              {loading ? <span className="btn-loading"><span className="spinner-sm" /> AUTHENTICATING...</span> : 'ACCESS PORTAL →'}
            </button>
          </form>

          <div className="auth-divider"><span>or</span></div>

          <div className="auth-demo">
            <p className="demo-label">// DEMO CREDENTIALS</p>
            <div className="demo-row">
              <div className="demo-item" onClick={() => setForm({ email: 'admin@projectbuddy.com', password: 'Admin@123' })}>
                <span className="demo-role glow-purple">ADMIN</span>
                <span className="demo-creds">admin@projectbuddy.com</span>
              </div>
              <div className="demo-item" onClick={() => setForm({ email: 'student@test.com', password: 'student123' })}>
                <span className="demo-role glow-cyan">STUDENT</span>
                <span className="demo-creds">student@test.com</span>
              </div>
            </div>
          </div>

          <p className="auth-switch">
            New here? <Link to="/register" className="auth-link">Create Account →</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
