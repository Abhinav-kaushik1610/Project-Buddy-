import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';
import './MessagePanel.css';

export default function MessagePanel({ request, user, onClose }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef();

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 5000);
    return () => clearInterval(interval);
  }, [request._id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const res = await axios.get(`/api/messages/${request._id}`);
      setMessages(res.data.data);
    } catch {}
    finally { setLoading(false); }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    try {
      const res = await axios.post(`/api/messages/${request._id}`, { text });
      setMessages(prev => [...prev, res.data.data]);
      setText('');
    } catch {
      toast.error('Failed to send message');
    }
  };

  return (
    <motion.div
      className="message-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="message-panel glass"
        initial={{ x: 400 }}
        animate={{ x: 0 }}
        exit={{ x: 400 }}
        transition={{ type: 'spring', damping: 25 }}
      >
        <div className="mp-header">
          <div>
            <div className="mp-label">// CHAT</div>
            <h3 className="mp-title">{request.title}</h3>
          </div>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="mp-messages">
          {loading ? (
            <div className="flex-center" style={{ height: '100%' }}><div className="spinner" /></div>
          ) : messages.length === 0 ? (
            <div className="no-messages">No messages yet. Start the conversation!</div>
          ) : (
            messages.map(msg => (
              <div key={msg._id} className={`message ${msg.sender._id === user.id ? 'msg-mine' : 'msg-theirs'}`}>
                <div className="msg-meta">{msg.sender.name} · {new Date(msg.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</div>
                <div className="msg-bubble">{msg.text}</div>
              </div>
            ))
          )}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={sendMessage} className="mp-input-row">
          <input
            className="neon-input"
            placeholder="Type your message..."
            value={text}
            onChange={e => setText(e.target.value)}
          />
          <button type="submit" className="btn-neon" style={{ padding: '12px 20px', fontSize: '11px', whiteSpace: 'nowrap' }}>Send →</button>
        </form>
      </motion.div>
    </motion.div>
  );
}
