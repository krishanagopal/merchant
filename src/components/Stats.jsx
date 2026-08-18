import React from 'react';
import { DollarSign, Users, Activity, ArrowUpRight } from 'lucide-react';

const statsData = [
  {
    title: 'Total Volume Processed',
    value: '$4.2B+',
    change: '+34.2%',
    icon: DollarSign,
    color: '#6366f1'
  },
  {
    title: 'Active Merchants',
    value: '48,500+',
    change: '+18.9%',
    icon: Users,
    color: '#06b6d4'
  },
  {
    title: 'Successful Transactions',
    value: '142.8M',
    change: '+26.4%',
    icon: Activity,
    color: '#10b981'
  }
];

export default function Stats() {
  return (
    <section style={{ maxWidth: '1200px', margin: '0 auto 60px', padding: '0 clamp(16px, 4vw, 24px)' }}>
      <div className="grid-cards">
        {statsData.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div key={idx} className="glass glass-hover card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: 'var(--radius-md)',
                    background: `${stat.color}15`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: stat.color
                  }}
                >
                  <Icon size={22} />
                </div>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '2px',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    color: 'var(--success)',
                    background: 'rgba(16, 185, 129, 0.1)',
                    padding: '4px 8px',
                    borderRadius: 'var(--radius-full)'
                  }}
                >
                  {stat.change}
                  <ArrowUpRight size={14} />
                </span>
              </div>

              <div>
                <h3 className="font-display" style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '4px' }}>
                  {stat.value}
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{stat.title}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
