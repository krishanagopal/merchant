import React from 'react';
import { ArrowLeft, Moon, Sun, ArrowRight } from 'lucide-react';

export default function Navbar({ theme, toggleTheme }) {
  return (
    <header className="navbar">
      <a href="#" className="logo" style={{ display: 'inline-flex', alignItems: 'center', gap: '13px', textDecoration: 'none' }}>
        <ArrowLeft size={20} color="#ffffff" />
        <span style={{ fontSize: '1.15rem', fontWeight: 700, letterSpacing: '-0.01em' }}>
          <span style={{ color: '#ffffff' }}>BuyQK </span>
          <span style={{ color: '#FF8A00' }}>Merchant</span>
        </span>
      </a>

      <nav className="nav-links" style={{ display: 'flex', gap: '32px', alignItems: 'center' }}>
        <a href="#features" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500 }}>Features</a>
        <a href="#demo" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500 }}>Live Demo</a>
        <a href="#analytics" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500 }}>Analytics</a>
      </nav>

      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <button
          onClick={toggleTheme}
          className="btn btn-secondary"
          style={{ padding: '8px 14px', borderRadius: 'var(--radius-full)' }}
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun size={18} color="#f59e0b" /> : <Moon size={18} color="#6366f1" />}
        </button>

        <a href="#demo" className="btn btn-primary">
          <span>Get Started</span>
          <ArrowRight size={16} />
        </a>
      </div>
    </header>
  );
}
