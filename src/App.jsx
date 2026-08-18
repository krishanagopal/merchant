import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Stats from './components/Stats';
import Features from './components/Features';
import MerchantOnboarding from './components/MerchantOnboarding';
import InteractiveDemo from './components/InteractiveDemo';
import Footer from './components/Footer';

export default function App() {
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <div className="app-container">
      <div className="desktop-landing-content">
        <Navbar theme={theme} toggleTheme={toggleTheme} />
        <Hero />
      </div>
      
      <main style={{ flex: 1 }}>
        <MerchantOnboarding />
      </main>

      <div className="desktop-landing-content">
        <Stats />
        <Features />
        <InteractiveDemo />
        <Footer />
      </div>
    </div>
  );
}
