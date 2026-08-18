import React from 'react';
import { CreditCard, Globe, Lock, Cpu, BarChart3, RefreshCw } from 'lucide-react';

const featureList = [
  {
    icon: CreditCard,
    title: 'Multi-Rail Payments',
    description: 'Accept Visa, Mastercard, Apple Pay, Google Pay, and crypto seamlessly in one integration.'
  },
  {
    icon: Globe,
    title: 'Cross-Border FX',
    description: 'Automatic real-time currency conversion with zero hidden markups across 140+ countries.'
  },
  {
    icon: Cpu,
    title: 'AI Smart Routing',
    description: 'Intelligent payment routing engine optimizes authorization rates by up to 14%.'
  },
  {
    icon: Lock,
    title: 'Bank-Grade Security',
    description: 'Tokenized vaulting, end-to-end encryption, and automated 3D Secure 2.0 authentication.'
  },
  {
    icon: BarChart3,
    title: 'Real-Time Telemetry',
    description: 'Instant settlement reporting, webhooks, and custom data exports for financial accounting.'
  },
  {
    icon: RefreshCw,
    title: 'Recurring Subscriptions',
    description: 'Flexible billing engine supporting tiered plans, metered usage, and automated dunning.'
  }
];

export default function Features() {
  return (
    <section id="features" style={{ maxWidth: '1200px', margin: '0 auto 80px', padding: '0 clamp(16px, 4vw, 24px)' }}>
      <div style={{ textAlign: 'center', marginBottom: '48px' }}>
        <h2 className="font-display" style={{ fontSize: '2.4rem', fontWeight: 800, marginBottom: '12px' }}>
          Engineered for <span className="gradient-text">High-Growth Merchants</span>
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto' }}>
          Everything you need to scale your online transactions safely and reliably.
        </p>
      </div>

      <div className="grid-cards">
        {featureList.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={idx} className="glass glass-hover card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--accent-gradient)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  boxShadow: '0 4px 12px var(--accent-glow)'
                }}
              >
                <Icon size={24} />
              </div>
              <h3 className="font-display" style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                {item.title}
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                {item.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
