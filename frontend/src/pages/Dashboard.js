import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import ThreeBackground from '../components/ThreeBackground';
import Navbar from '../components/Navbar';
import MessagePanel from '../components/MessagePanel';
import './Dashboard.css';

const STATUS_COLORS = {
  'Pending': 'badge-pending',
  'In Progress': 'badge-progress',
  'Completed': 'badge-completed',
  'Rejected': 'badge-rejected'
};

const WORK_TYPES = ['Assignment', 'Project', 'PPT', 'Code', 'Report', 'Documentation'];

function SubmitForm({ onSuccess }) {
  const [form, setForm] = useState({ title: '', type: 'Assignment', description: '', deadline: '', budget: '' });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (file) fd.append('file', file);
      await axios.post('/api/requests', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Request submitted successfully!');
      setForm({ title: '', type: 'Assignment', description: '', deadline: '', budget: '' });
      setFile(null);
      onSuccess();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="submit-form">
      <div className="form-grid">
        <div className="field-group">
          <label className="field-label">PROJECT TITLE</label>
          <input className="neon-input" placeholder="e.g. Operating Systems Assignment 3" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
        </div>
        <div className="field-group">
          <label className="field-label">TYPE OF WORK</label>
          <select className="neon-input" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
            {WORK_TYPES.map(t => <option key={t}>{t}</option>)}
          </select>
        </div>
      </div>
      <div className="field-group">
        <label className="field-label">DESCRIPTION / REQUIREMENTS</label>
        <textarea className="neon-input" rows={5} placeholder="Describe what you need in detail — topic, pages, references, format, etc." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required />
      </div>
      <div className="form-grid">
        <div className="field-group">
          <label className="field-label">DEADLINE</label>
          <input className="neon-input" type="datetime-local" value={form.deadline} onChange={e => setForm({ ...form, deadline: e.target.value })} required />
        </div>
        <div className="field-group">
          <label className="field-label">BUDGET (₹) OPTIONAL</label>
          <input className="neon-input" type="number" placeholder="500" value={form.budget} onChange={e => setForm({ ...form, budget: e.target.value })} />
        </div>
      </div>
      <div className="field-group">
        <label className="field-label">ATTACH FILE (PDF, DOC, ZIP — max 20MB)</label>
        <div className="file-drop" onClick={() => document.getElementById('file-input').click()}>
          <input id="file-input" type="file" style={{ display: 'none' }} onChange={e => setFile(e.target.files[0])} />
          <span className="file-icon">📎</span>
          <span>{file ? file.name : 'Click to attach reference file'}</span>
        </div>
      </div>
      <button type="submit" className="btn-neon btn-neon-purple" disabled={loading} style={{ padding: '14px 32px', fontSize: '12px' }}>
        {loading ? 'SUBMITTING...' : 'SUBMIT REQUEST →'}
      </button>
    </form>
  );
}

function RequestCard({ req, onChat }) {
  const timeLeft = () => {
    const diff = new Date(req.deadline) - new Date();
    if (diff < 0) return '⚠ Overdue';
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    return d > 0 ? `${d}d ${h}h left` : `${h}h left`;
  };

  return (
    <motion.div className="request-card glass" layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}>
      <div className="req-header">
        <div>
          <div className="req-type-tag">{req.type}</div>
          <h3 className="req-title">{req.title}</h3>
        </div>
        <span className={`badge ${STATUS_COLORS[req.status]}`}>{req.status}</span>
      </div>
      <p className="req-desc">{req.description.slice(0, 120)}{req.description.length > 120 ? '...' : ''}</p>
      <div className="req-footer">
        <span className="req-meta">🕐 {timeLeft()}</span>
        <span className="req-meta">📅 {new Date(req.deadline).toLocaleDateString('en-IN')}</span>
        <div className="req-actions">
          <button className="btn-mini" style={{ '--card-color': 'var(--neon-cyan)' }} onClick={() => onChat(req)}>💬 Chat</button>
          {req.status === 'Completed' && req.completedFile && (
            <a href={`http://localhost:3001/${req.completedFile}`} download>
              <button className="btn-mini" style={{ '--card-color': 'var(--neon-green)' }}>⬇ Download</button>
            </a>
          )}
        </div>
      </div>
      {req.adminNote && (
        <div className="admin-note">
          <span className="note-label">Admin Note:</span> {req.adminNote}
        </div>
      )}
    </motion.div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState('requests');
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [chatRequest, setChatRequest] = useState(null);
  const [filterStatus, setFilterStatus] = useState('All');

  const fetchRequests = useCallback(async () => {
    try {
      const res = await axios.get('/api/requests');
      setRequests(res.data.data);
    } catch { toast.error('Failed to load requests'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchRequests(); }, [fetchRequests]);

  const filtered = filterStatus === 'All' ? requests : requests.filter(r => r.status === filterStatus);

  const stats = {
    total: requests.length,
    pending: requests.filter(r => r.status === 'Pending').length,
    progress: requests.filter(r => r.status === 'In Progress').length,
    completed: requests.filter(r => r.status === 'Completed').length,
  };

  return (
    <div className="dashboard-page scanlines">
      <ThreeBackground />
      <Navbar />
      <div className="dashboard-layout">
        {/* Sidebar */}
        <motion.aside className="sidebar glass" initial={{ x: -60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.5 }}>
          <div className="user-card">
            <div className="user-avatar">{user?.name?.[0]?.toUpperCase()}</div>
            <div className="user-info">
              <div className="user-name">{user?.name}</div>
              <div className="user-role glow-cyan">STUDENT</div>
            </div>
          </div>
          <nav className="sidebar-nav">
            {[
              { id: 'requests', icon: '📋', label: 'My Requests' },
              { id: 'submit', icon: '✚', label: 'New Request' },
              { id: 'stats', icon: '📊', label: 'Overview' },
            ].map(item => (
              <button
                key={item.id}
                className={`nav-item ${tab === item.id ? 'nav-item-active' : ''}`}
                onClick={() => setTab(item.id)}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
          <div className="sidebar-stats">
            <div className="ss-item"><span className="ss-num">{stats.total}</span><span>Total</span></div>
            <div className="ss-item"><span className="ss-num glow-cyan">{stats.progress}</span><span>Active</span></div>
            <div className="ss-item"><span className="ss-num glow-green">{stats.completed}</span><span>Done</span></div>
          </div>
        </motion.aside>

        {/* Main */}
        <main className="dash-main">
          <AnimatePresence mode="wait">
            {tab === 'requests' && (
              <motion.div key="requests" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="dash-header">
                  <div>
                    <div className="dash-label">// MY REQUESTS</div>
                    <h2 className="dash-title">Your <span className="glow-cyan">Orders</span></h2>
                  </div>
                  <div className="filter-row">
                    {['All', 'Pending', 'In Progress', 'Completed', 'Rejected'].map(s => (
                      <button key={s} className={`filter-btn ${filterStatus === s ? 'filter-active' : ''}`} onClick={() => setFilterStatus(s)}>{s}</button>
                    ))}
                  </div>
                </div>
                {loading ? (
                  <div className="flex-center" style={{ height: 200 }}><div className="spinner" /></div>
                ) : filtered.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon">📭</div>
                    <h3>No requests found</h3>
                    <p>Submit your first project request to get started</p>
                    <button className="btn-neon" onClick={() => setTab('submit')}>New Request →</button>
                  </div>
                ) : (
                  <motion.div className="requests-list" layout>
                    <AnimatePresence>
                      {filtered.map(req => <RequestCard key={req._id} req={req} onChat={setChatRequest} />)}
                    </AnimatePresence>
                  </motion.div>
                )}
              </motion.div>
            )}

            {tab === 'submit' && (
              <motion.div key="submit" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="dash-header">
                  <div>
                    <div className="dash-label">// NEW ORDER</div>
                    <h2 className="dash-title">Submit <span className="glow-purple">Request</span></h2>
                  </div>
                </div>
                <div className="glass submit-container">
                  <SubmitForm onSuccess={() => { fetchRequests(); setTab('requests'); }} />
                </div>
              </motion.div>
            )}

            {tab === 'stats' && (
              <motion.div key="stats" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="dash-header">
                  <div>
                    <div className="dash-label">// ANALYTICS</div>
                    <h2 className="dash-title">Your <span className="glow-green">Overview</span></h2>
                  </div>
                </div>
                <div className="stats-cards">
                  {[
                    { label: 'Total Submitted', value: stats.total, color: 'var(--neon-cyan)', icon: '📋' },
                    { label: 'In Progress', value: stats.progress, color: 'var(--neon-cyan)', icon: '⚙️' },
                    { label: 'Completed', value: stats.completed, color: 'var(--neon-green)', icon: '✅' },
                    { label: 'Pending Review', value: stats.pending, color: 'var(--neon-orange)', icon: '⏳' },
                  ].map(s => (
                    <motion.div key={s.label} className="stat-card glass" whileHover={{ scale: 1.04 }} style={{ '--c': s.color }}>
                      <div className="sc-icon">{s.icon}</div>
                      <div className="sc-value" style={{ color: s.color }}>{s.value}</div>
                      <div className="sc-label">{s.label}</div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* Chat Panel */}
      <AnimatePresence>
        {chatRequest && (
          <MessagePanel request={chatRequest} user={user} onClose={() => setChatRequest(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}
