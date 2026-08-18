import React, { useState } from 'react';
import { CreditCard, Wallet, Smartphone, CheckCircle, RefreshCw, ArrowRight, Shield } from 'lucide-react';

export default function InteractiveDemo() {
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [amount, setAmount] = useState('149.00');
  const [currency, setCurrency] = useState('USD');
  const [status, setStatus] = useState('idle'); // idle | processing | success
  const [txHash, setTxHash] = useState('');

  const handleProcessPayment = (e) => {
    e.preventDefault();
    setStatus('processing');
    
    setTimeout(() => {
      setStatus('success');
      setTxHash('0x' + Math.random().toString(16).substring(2, 12) + '...' + Math.random().toString(16).substring(2, 6));
    }, 1500);
  };

  const handleReset = () => {
    setStatus('idle');
    setTxHash('');
  };

  return (
    <section id="demo" style={{ maxWidth: '1000px', margin: '0 auto 80px', padding: '0 clamp(16px, 4vw, 24px)' }}>
      <div className="glass card" style={{ borderRadius: 'var(--radius-lg)', padding: '36px', border: '1px solid var(--border-highlight)' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <span style={{ color: 'var(--accent-primary)', fontWeight: 700, textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '0.1em' }}>
            Interactive Demo
          </span>
          <h2 className="font-display" style={{ fontSize: '2.2rem', fontWeight: 800, marginTop: '4px' }}>
            Try the Checkout Simulator
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginTop: '6px' }}>
            Test live payment authorization and instant transaction finality in real-time.
          </p>
        </div>

        {status === 'success' ? (
          <div style={{ textAlign: 'center', padding: '32px 16px' }} className="animate-fade-in">
            <div
              style={{
                width: '72px',
                height: '72px',
                borderRadius: 'var(--radius-full)',
                background: 'rgba(16, 185, 129, 0.15)',
                color: 'var(--success)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px'
              }}
            >
              <CheckCircle size={40} />
            </div>

            <h3 className="font-display" style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '8px' }}>
              Payment Authorized!
            </h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
              Transaction successfully processed and settled via MerchantX.
            </p>

            <div
              style={{
                background: 'var(--bg-secondary)',
                padding: '20px',
                borderRadius: 'var(--radius-md)',
                maxWidth: '440px',
                margin: '0 auto 28px',
                textAlign: 'left',
                border: '1px solid var(--border-color)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Amount Paid:</span>
                <strong style={{ color: 'var(--text-primary)' }}>{currency} ${amount}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Method:</span>
                <span style={{ textTransform: 'capitalize', color: 'var(--text-primary)', fontWeight: 600 }}>{paymentMethod}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Tx ID:</span>
                <code style={{ color: 'var(--accent-primary)', fontSize: '0.85rem' }}>{txHash}</code>
              </div>
            </div>

            <button onClick={handleReset} className="btn btn-primary">
              <RefreshCw size={16} />
              <span>Simulate Another Payment</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleProcessPayment} style={{ maxWidth: '520px', margin: '0 auto' }}>
            {/* Payment Method Selector */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '10px', fontWeight: 600 }}>
                Select Payment Rail
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                {[
                  { id: 'card', label: 'Credit Card', icon: CreditCard },
                  { id: 'crypto', label: 'Crypto', icon: Wallet },
                  { id: 'apple', label: 'Apple Pay', icon: Smartphone }
                ].map((item) => {
                  const Icon = item.icon;
                  const isSelected = paymentMethod === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setPaymentMethod(item.id)}
                      style={{
                        padding: '14px 10px',
                        borderRadius: 'var(--radius-md)',
                        border: isSelected ? '2px solid var(--accent-primary)' : '1px solid var(--border-color)',
                        background: isSelected ? 'rgba(99, 102, 241, 0.12)' : 'var(--bg-secondary)',
                        color: isSelected ? 'var(--accent-primary)' : 'var(--text-secondary)',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '6px',
                        fontWeight: 600,
                        fontSize: '0.85rem',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      <Icon size={20} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Amount Input */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '8px', fontWeight: 600 }}>
                Transaction Amount
              </label>
              <div style={{ display: 'flex', gap: '10px' }}>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  style={{
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-color)',
                    background: 'var(--bg-secondary)',
                    color: 'var(--text-primary)',
                    fontWeight: 600,
                    outline: 'none'
                  }}
                >
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                  <option value="USDC">USDC</option>
                </select>

                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  step="0.01"
                  required
                  style={{
                    flex: 1,
                    padding: '12px 16px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-color)',
                    background: 'var(--bg-secondary)',
                    color: 'var(--text-primary)',
                    fontSize: '1rem',
                    fontWeight: 600,
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={status === 'processing'}
              className="btn btn-primary"
              style={{ width: '100%', padding: '16px', fontSize: '1rem' }}
            >
              {status === 'processing' ? (
                <>
                  <RefreshCw className="spin" size={18} style={{ animation: 'spin 1s linear infinite' }} />
                  <span>Authorizing with Bank...</span>
                </>
              ) : (
                <>
                  <Shield size={18} />
                  <span>Process Payment ({currency} ${amount})</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>
        )}
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </section>
  );
}
