import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import ThreeBackground from '../components/ThreeBackground';
import Navbar from '../components/Navbar';
import MessagePanel from '../components/MessagePanel';
import './AdminDashboard.css';

const STATUS_COLORS = {
  'Pending': 'badge-pending',
  'In Progress': 'badge-progress',
  'Completed': 'badge-completed',
  'Rejected': 'badge-rejected'
};

const TYPE_ICONS = {
  Assignment: '📝', Project: '🔬', PPT: '📊', Code: '💻', Report: '📄', Documentation: '📚'
};

function AnalyticsCards({ data }) {
  const cards = [
    { label: 'Total Requests', value: data.total, color: 'var(--neon-cyan)', icon: '📋' },
    { label: 'Pending', value: data.pending, color: 'var(--neon-orange)', icon: '⏳' },
    { label: 'In Progress', value: data.inProgress, color: 'var(--neon-cyan)', icon: '⚙️' },
    { label: 'Completed', value: data.completed, color: 'var(--neon-green)', icon: '✅' },
    { label: 'Rejected', value: data.rejected, color: 'var(--neon-pink)', icon: '❌' },
    { label: 'Total Students', value: data.totalStudents, color: 'var(--neon-purple)', icon: '👨‍🎓' },
  ];

  return (
    <div className="analytics-grid">
      {cards.map((c, i) => (
        <motion.div key={c.label} className="a-card glass" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} style={{ '--ac': c.color }}>
          <div className="ac-icon">{c.icon}</div>
          <div className="ac-value" style={{ color: c.color }}>{c.value ?? 0}</div>
          <div className="ac-label">{c.label}</div>
        </motion.div>
      ))}
    </div>
  );
}

function RequestRow({ req, onStatusChange, onFileUpload, onChat }) {
  const [statusLoading, setStatusLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [note, setNote] = useState(req.adminNote || '');
  const [expanded, setExpanded] = useState(false);

  const updateStatus = async (status) => {
    setStatusLoading(true);
    try {
      await axios.patch(`/api/admin/requests/${req._id}/status`, { status, adminNote: note });
      toast.success(`Status updated to ${status}`);
      onStatusChange();
    } catch { toast.error('Update failed'); }
    finally { setStatusLoading(false); }
  };

  const uploadFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    try {
      await axios.post(`/api/admin/requests/${req._id}/upload`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('File uploaded & marked as completed!');
      onStatusChange();
    } catch { toast.error('Upload failed'); }
    finally { setUploading(false); }
  };

  return (
    <motion.div className="admin-req-row glass" layout>
      <div className="arr-main" onClick={() => setExpanded(!expanded)}>
        <div className="arr-left">
          <span className="arr-type-icon">{TYPE_ICONS[req.type] || '📋'}</span>
          <div>
            <div className="arr-title">{req.title}</div>
            <div className="arr-meta">
              <span className="arr-student">{req.student?.name}</span>
              <span>•</span>
              <span>{req.student?.email}</span>
              <span>•</span>
              <span>{new Date(req.deadline).toLocaleDateString('en-IN')}</span>
            </div>
          </div>
        </div>
        <div className="arr-right">
          <span className={`badge ${STATUS_COLORS[req.status]}`}>{req.status}</span>
          <span className="arr-type-badge">{req.type}</span>
          <span className="expand-icon">{expanded ? '▲' : '▼'}</span>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div className="arr-expanded" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
            <div className="arr-desc">
              <span className="field-label">DESCRIPTION</span>
              <p>{req.description}</p>
            </div>
            <div className="arr-controls">
              <div className="arr-note">
                <span className="field-label">ADMIN NOTE</span>
                <input
                  className="neon-input"
                  placeholder="Add note for student..."
                  value={note}
                  onChange={e => setNote(e.target.value)}
                />
              </div>
              <div className="arr-actions">
                <div className="status-btns">
                  <span className="field-label">UPDATE STATUS</span>
                  <div className="status-btn-row">
                    {['Pending', 'In Progress', 'Completed', 'Rejected'].map(s => (
                      <button
                        key={s}
                        className={`status-btn status-btn-${s.replace(' ', '-').toLowerCase()} ${req.status === s ? 'status-btn-active' : ''}`}
                        onClick={() => updateStatus(s)}
                        disabled={statusLoading}
                      >{s}</button>
                    ))}
                  </div>
                </div>
                <div className="upload-section">
                  <span className="field-label">UPLOAD COMPLETED FILE</span>
                  <label className="upload-btn">
                    <input type="file" style={{ display: 'none' }} onChange={uploadFile} />
                    {uploading ? '⏳ Uploading...' : '⬆ Upload & Complete'}
                  </label>
                </div>
                <div className="action-btns">
                  <button className="btn-mini" style={{ '--card-color': 'var(--neon-cyan)' }} onClick={() => onChat(req)}>💬 Chat</button>
                  {req.uploadedFile && (
                    <a href={`http://localhost:3001/${req.uploadedFile}`} download target="_blank" rel="noreferrer">
                      <button className="btn-mini" style={{ '--card-color': 'var(--neon-purple)' }}>📎 Student File</button>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState('requests');
  const [requests, setRequests] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterSort, setFilterSort] = useState('createdAt');
  const [chatRequest, setChatRequest] = useState(null);
  const [search, setSearch] = useState('');

  const fetchData = useCallback(async () => {
    try {
      const [reqRes, analyticsRes] = await Promise.all([
        axios.get(`/api/admin/requests?status=${filterStatus}&sort=${filterSort}`),
        axios.get('/api/admin/analytics')
      ]);
      setRequests(reqRes.data.data);
      setAnalytics(analyticsRes.data.data);
    } catch { toast.error('Failed to load data'); }
    finally { setLoading(false); }
  }, [filterStatus, filterSort]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = requests.filter(r =>
    r.title.toLowerCase().includes(search.toLowerCase()) ||
    r.student?.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="admin-page scanlines">
      <ThreeBackground />
      <Navbar />
      <div className="dashboard-layout">
        {/* Sidebar */}
        <motion.aside className="sidebar glass" initial={{ x: -60, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
          <div className="user-card">
            <div className="user-avatar" style={{ background: 'linear-gradient(135deg, var(--neon-purple), var(--neon-pink))' }}>A</div>
            <div className="user-info">
              <div className="user-name">{user?.name}</div>
              <div className="user-role glow-purple">ADMIN</div>
            </div>
          </div>
          <nav className="sidebar-nav">
            {[
              { id: 'analytics', icon: '📊', label: 'Analytics' },
              { id: 'requests', icon: '📋', label: 'All Requests' },
            ].map(item => (
              <button key={item.id} className={`nav-item ${tab === item.id ? 'nav-item-active' : ''}`} onClick={() => setTab(item.id)}>
                <span>{item.icon}</span><span>{item.label}</span>
              </button>
            ))}
          </nav>
          <div className="sidebar-stats">
            <div className="ss-item"><span className="ss-num glow-cyan">{analytics.total ?? 0}</span><span>Total</span></div>
            <div className="ss-item"><span className="ss-num" style={{ color: 'var(--neon-orange)' }}>{analytics.pending ?? 0}</span><span>Pending</span></div>
            <div className="ss-item"><span className="ss-num glow-green">{analytics.completed ?? 0}</span><span>Done</span></div>
          </div>
        </motion.aside>

        {/* Main */}
        <main className="dash-main">
          <AnimatePresence mode="wait">
            {tab === 'analytics' && (
              <motion.div key="analytics" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="dash-header">
                  <div>
                    <div className="dash-label">// COMMAND CENTER</div>
                    <h2 className="dash-title">Analytics <span className="glow-purple">Overview</span></h2>
                  </div>
                </div>
                <AnalyticsCards data={analytics} />
                {analytics.byType?.length > 0 && (
                  <div className="by-type glass" style={{ marginTop: 28, padding: 28 }}>
                    <div className="field-label" style={{ marginBottom: 16 }}>REQUESTS BY TYPE</div>
                    <div className="type-bars">
                      {analytics.byType.map(t => (
                        <div key={t._id} className="type-bar-row">
                          <span className="type-bar-label">{TYPE_ICONS[t._id]} {t._id}</span>
                          <div className="type-bar-track">
                            <motion.div
                              className="type-bar-fill"
                              initial={{ width: 0 }}
                              animate={{ width: `${(t.count / analytics.total) * 100}%` }}
                              transition={{ duration: 1, delay: 0.3 }}
                            />
                          </div>
                          <span className="type-bar-count">{t.count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {tab === 'requests' && (
              <motion.div key="requests" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="dash-header">
                  <div>
                    <div className="dash-label">// MANAGE ORDERS</div>
                    <h2 className="dash-title">All <span className="glow-cyan">Requests</span></h2>
                  </div>
                  <div className="admin-controls">
                    <input className="neon-input" placeholder="Search by title or student..." value={search} onChange={e => setSearch(e.target.value)} style={{ width: 240, padding: '8px 14px', fontSize: '13px' }} />
                    <select className="neon-input" value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={{ width: 160, padding: '8px 14px', fontSize: '13px' }}>
                      {['All', 'Pending', 'In Progress', 'Completed', 'Rejected'].map(s => <option key={s}>{s}</option>)}
                    </select>
                    <select className="neon-input" value={filterSort} onChange={e => setFilterSort(e.target.value)} style={{ width: 150, padding: '8px 14px', fontSize: '13px' }}>
                      <option value="createdAt">Latest First</option>
                      <option value="deadline">By Deadline</option>
                    </select>
                  </div>
                </div>
                {loading ? (
                  <div className="flex-center" style={{ height: 200 }}><div className="spinner" /></div>
                ) : filtered.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon">📭</div>
                    <h3>No requests found</h3>
                    <p>Try changing filters or check back later</p>
                  </div>
                ) : (
                  <div className="admin-req-list">
                    {filtered.map(req => (
                      <RequestRow key={req._id} req={req} onStatusChange={fetchData} onFileUpload={fetchData} onChat={setChatRequest} />
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      <AnimatePresence>
        {chatRequest && <MessagePanel request={chatRequest} user={user} onClose={() => setChatRequest(null)} />}
      </AnimatePresence>
    </div>
  );
}
