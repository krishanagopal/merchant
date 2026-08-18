import React from 'react';
import { Zap, ShieldCheck, TrendingUp, Sparkles, Code2 } from 'lucide-react';

export default function Hero() {
  return (
    <section style={{ padding: 'clamp(40px, 6vw, 80px) 16px clamp(30px, 5vw, 60px)', maxWidth: '1200px', margin: '0 auto', textAlign: 'center' }}>
      <div
        className="animate-fade-in"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '6px 14px',
          borderRadius: 'var(--radius-full)',
          background: 'rgba(99, 102, 241, 0.1)',
          border: '1px solid rgba(99, 102, 241, 0.25)',
          color: 'var(--accent-primary)',
          fontSize: 'clamp(0.75rem, 3.5vw, 0.875rem)',
          fontWeight: 600,
          marginBottom: '20px',
          maxWidth: '100%'
        }}
      >
        <Sparkles size={16} style={{ flexShrink: 0 }} />
        <span>Next-Gen Commerce Infrastructure v2.5</span>
      </div>

      <h1
        className="font-display animate-fade-in"
        style={{
          fontSize: 'clamp(1.75rem, 6vw, 4.2rem)',
          fontWeight: 800,
          lineHeight: 1.2,
          letterSpacing: '-0.02em',
          marginBottom: '20px',
          wordBreak: 'break-word'
        }}
      >
        Empower Your Online Store with{' '}
        <span className="gradient-text" style={{ display: 'inline-block' }}>Instant Global Settlements</span>
      </h1>

      <p
        style={{
          fontSize: 'clamp(0.95rem, 3.5vw, 1.2rem)',
          color: 'var(--text-secondary)',
          maxWidth: '680px',
          margin: '0 auto 32px',
          lineHeight: 1.6,
          padding: '0 8px'
        }}
      >
        Unified payment platform engineered for modern merchants. Accept credit cards, crypto, and local bank transfers with sub-second finality.
      </p>

      <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '48px' }}>
        <a href="#demo" className="btn btn-primary" style={{ padding: '14px 32px', fontSize: '1rem' }}>
          <Zap size={18} />
          <span>Launch Simulator</span>
        </a>
        <a href="#features" className="btn btn-secondary" style={{ padding: '14px 32px', fontSize: '1rem' }}>
          <Code2 size={18} />
          <span>Explore Features</span>
        </a>
      </div>

      {/* Badges */}
      <div
        style={{
          display: 'flex',
          justify: 'center',
          alignItems: 'center',
          gap: '32px',
          color: 'var(--text-muted)',
          fontSize: '0.9rem',
          flexWrap: 'wrap'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldCheck size={18} color="var(--success)" />
          <span>PCI-DSS Level 1</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <TrendingUp size={18} color="var(--accent-secondary)" />
          <span>99.99% Uptime SLA</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Zap size={18} color="var(--warning)" />
          <span>&lt;300ms Processing Time</span>
        </div>
      </div>
    </section>
  );
}
