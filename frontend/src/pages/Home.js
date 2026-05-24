import React, { useRef, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Text3D, Center } from '@react-three/drei';
import ThreeBackground from '../components/ThreeBackground';
import Navbar from '../components/Navbar';
import './Home.css';

const services = [
  { icon: '📝', title: 'Assignment Help', desc: 'Expert assistance for all academic assignments with thorough research and perfect formatting.', color: 'var(--neon-cyan)', price: '₹299' },
  { icon: '💻', title: 'Coding Projects', desc: 'Full-stack development, algorithms, data structures, and complete project implementation.', color: 'var(--neon-purple)', price: '₹499' },
  { icon: '📊', title: 'PPT Creation', desc: 'Stunning, professional presentations that impress professors and industry panels alike.', color: 'var(--neon-pink)', price: '₹399' },
  { icon: '📄', title: 'Documentation', desc: 'Technical documentation, reports, thesis, and research papers crafted to perfection.', color: 'var(--neon-green)', price: '₹349' },
  { icon: '🔬', title: 'Research Work', desc: 'Deep research, literature reviews, and academic papers with proper citations.', color: 'var(--neon-orange)', price: '₹599' },
  { icon: '🛠️', title: 'Project Reports', desc: 'Complete project documentation including synopsis, reports, and viva preparation.', color: 'var(--neon-cyan)', price: '₹449' }
];

const pricing = [
  { plan: 'Starter', price: '₹199', desc: 'Basic assignments & simple tasks', features: ['Up to 5 pages', '2-day delivery', '1 revision', 'PDF delivery'], color: 'var(--neon-cyan)' },
  { plan: 'Pro', price: '₹499', desc: 'Projects & coding tasks', features: ['Up to 20 pages / full project', '24hr fast delivery', '3 revisions', 'All formats', 'Chat support'], color: 'var(--neon-purple)', popular: true },
  { plan: 'Elite', price: '₹999', desc: 'Complete academic solutions', features: ['Unlimited pages', '12hr priority delivery', 'Unlimited revisions', 'All formats', 'Priority chat', 'Plagiarism report'], color: 'var(--neon-pink)' }
];

function ServiceCard({ service, index }) {
  const [hovered, setHovered] = useState(false);
  return (
    <motion.div
      className="service-card"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.6 }}
      viewport={{ once: true }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ '--card-color': service.color }}
    >
      <div className="card-corner tl" /><div className="card-corner tr" />
      <div className="card-corner bl" /><div className="card-corner br" />
      <div className="service-icon">{service.icon}</div>
      <h3 className="service-title">{service.title}</h3>
      <p className="service-desc">{service.desc}</p>
      <div className="service-footer">
        <span className="service-price">Starting {service.price}</span>
        <Link to="/register"><button className="btn-mini">Get Started →</button></Link>
      </div>
      {hovered && <div className="card-glow" />}
    </motion.div>
  );
}

function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    setTimeout(() => setSent(false), 3000);
    setForm({ name: '', email: '', message: '' });
  };

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <input className="neon-input" placeholder="Your Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
      <input className="neon-input" type="email" placeholder="Your Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
      <textarea className="neon-input" rows={5} placeholder="Tell us about your project..." value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} required />
      <button type="submit" className="btn-neon w-full" style={{ marginTop: '8px' }}>
        {sent ? '✅ Message Sent!' : 'Send Message'}
      </button>
    </form>
  );
}

export default function Home() {
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 500], [0, -100]);

  return (
    <div className="home scanlines">
      <ThreeBackground />
      <Navbar />

      {/* Hero */}
      <section className="hero">
        <motion.div className="hero-content" style={{ y: heroY }}>
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1 }}>
            <div className="hero-badge">
              <span className="badge-dot" />
              <span>AI-Powered Academic Solutions</span>
            </div>
            <h1 className="hero-title">
              <span className="title-line">PROJECT</span>
              <span className="title-line glow-cyan">BUDDY</span>
            </h1>
            <p className="hero-tagline">We Build Your Projects.<br /><em>You Build Your Future.</em></p>
            <div className="hero-stats">
              <div className="stat"><span className="stat-num glow-cyan">500+</span><span>Projects Done</span></div>
              <div className="stat-divider" />
              <div className="stat"><span className="stat-num glow-purple">98%</span><span>Satisfaction</span></div>
              <div className="stat-divider" />
              <div className="stat"><span className="stat-num glow-pink">24/7</span><span>Support</span></div>
            </div>
            <div className="hero-cta">
              <Link to="/register"><button className="btn-neon btn-large">Start Your Project</button></Link>
              <Link to="/login"><button className="btn-neon btn-neon-purple btn-large">Track Order</button></Link>
            </div>
          </motion.div>
        </motion.div>
        <div className="hero-grid-overlay" />
        <div className="scroll-hint">
          <div className="scroll-mouse"><div className="scroll-wheel" /></div>
          <span>Scroll Down</span>
        </div>
      </section>

      {/* Services */}
      <section className="section" id="services">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <div className="section-label">// WHAT WE OFFER</div>
          <h2 className="section-title">Our <span className="glow-cyan">Services</span></h2>
          <p className="section-sub">Professional academic assistance tailored to your needs</p>
        </motion.div>
        <div className="services-grid">
          {services.map((s, i) => <ServiceCard key={s.title} service={s} index={i} />)}
        </div>
      </section>

      {/* How It Works */}
      <section className="section section-alt">
        <div className="section-label">// THE PROCESS</div>
        <h2 className="section-title">How It <span className="glow-purple">Works</span></h2>
        <div className="steps-row">
          {['Submit Request', 'Expert Review', 'Work in Progress', 'Download Result'].map((step, i) => (
            <motion.div key={step} className="step-item" initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.15 }} viewport={{ once: true }}>
              <div className="step-num glow-purple">{String(i + 1).padStart(2, '0')}</div>
              <div className="step-label">{step}</div>
              {i < 3 && <div className="step-arrow">→</div>}
            </motion.div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section className="section" id="pricing">
        <div className="section-label">// PRICING PLANS</div>
        <h2 className="section-title">Choose Your <span className="glow-pink">Plan</span></h2>
        <div className="pricing-grid">
          {pricing.map((plan, i) => (
            <motion.div key={plan.plan} className={`pricing-card ${plan.popular ? 'pricing-popular' : ''}`} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} viewport={{ once: true }} style={{ '--p-color': plan.color }}>
              {plan.popular && <div className="popular-badge">MOST POPULAR</div>}
              <div className="plan-name" style={{ color: plan.color }}>{plan.plan}</div>
              <div className="plan-price">{plan.price}<span>/task</span></div>
              <div className="plan-desc">{plan.desc}</div>
              <ul className="plan-features">
                {plan.features.map(f => <li key={f}><span style={{ color: plan.color }}>✓</span> {f}</li>)}
              </ul>
              <Link to="/register"><button className="btn-neon w-full" style={{ borderColor: plan.color, color: plan.color }}>Get Started</button></Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section className="section section-alt" id="contact">
        <div className="section-label">// GET IN TOUCH</div>
        <h2 className="section-title">Contact <span className="glow-green">Us</span></h2>
        <div className="contact-grid">
          <div className="contact-info">
            <h3>Have a project in mind?</h3>
            <p>Tell us what you need and our experts will get back to you within 30 minutes.</p>
            <div className="contact-items">
              <div className="contact-item"><span>📧</span><span>hello@projectbuddy.in</span></div>
              <div className="contact-item"><span>📱</span><span>+91 98765 43210</span></div>
              <div className="contact-item"><span>⏰</span><span>Available 24/7, 365 days</span></div>
            </div>
          </div>
          <ContactForm />
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-logo">PROJECT<span className="glow-cyan">BUDDY</span></div>
        <p>© 2024 ProjectBuddy. All rights reserved. Built for students, by experts.</p>
        <div className="footer-links">
          <a href="#">Privacy Policy</a>
          <a href="#">Terms of Service</a>
          <a href="#">Refund Policy</a>
        </div>
      </footer>
    </div>
  );
}
