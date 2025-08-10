
import { useState, useEffect } from 'react';
import HeroSection from '@/components/HeroSection';
import PresaleHeroSection from '@/components/PresaleHeroSection';
import FeaturesSection from '@/components/FeaturesSection';
import TokenomicsSection from '@/components/TokenomicsSection';
import RoadmapSection from '@/components/RoadmapSection';
import NetworkSection from '@/components/NetworkSection';
import Navigation from '@/components/Navigation';
import FooterSection from '@/components/FooterSection';

const Index = () => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <div className="min-h-screen bg-cyber-black text-cyber-blue overflow-x-hidden relative pt-16">
      {/* Enhanced background with atmospheric parallax effect */}
      <div className="cyber-grid fixed inset-0 opacity-20" />
      
      {/* Layered radial gradients for atmospheric effect */}
      <div className="fixed inset-0 bg-gradient-radial from-cyber-blue/5 via-transparent to-cyber-yellow/5" />
      <div className="fixed inset-0 bg-gradient-radial from-transparent via-cyber-blue/3 to-transparent" 
           style={{ background: 'radial-gradient(circle at 75% 25%, rgba(0,191,255,0.08) 0%, transparent 50%)' }} />
      <div className="fixed inset-0 bg-gradient-radial from-transparent via-cyber-yellow/3 to-transparent"
           style={{ background: 'radial-gradient(circle at 25% 75%, rgba(255,215,0,0.08) 0%, transparent 50%)' }} />
      
      {/* Hex grid SVG pattern overlay */}
      <div className="fixed inset-0 opacity-10 pointer-events-none">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="hexPattern" x="0" y="0" width="60" height="60" patternUnits="userSpaceOnUse">
              <polygon points="30,5 45,15 45,35 30,45 15,35 15,15" fill="none" stroke="#00bfff" strokeWidth="0.5" opacity="0.3"/>
              <circle cx="30" cy="30" r="1" fill="#ffd700" opacity="0.5"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#hexPattern)" />
        </svg>
      </div>
      
      {/* Floating particles */}
      <div className="fixed inset-0 pointer-events-none">
        {Array.from({ length: 30 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-cyber-blue rounded-full animate-ping opacity-30"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${2 + Math.random() * 3}s`
            }}
          />
        ))}
      </div>
      
      {/* Enhanced scanning line effect */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-cyber-blue to-transparent animate-scan-line opacity-50" />
        <div className="w-full h-px bg-gradient-to-r from-transparent via-cyber-yellow to-transparent animate-scan-line opacity-30" 
             style={{ animationDelay: '1.5s', animationDuration: '4s' }} />
      </div>

      {/* Navigation */}
      <Navigation />

      {/* Hero Section */}
      <HeroSection />
      {/* <PresaleHeroSection /> */}

      {/* Features Section */}
      <FeaturesSection />

      {/* Tokenomics Section */}
      <TokenomicsSection />

      {/* Map Section */}
      <NetworkSection />

      {/* Roadmap Section */}
      <RoadmapSection />

      {/* Enhanced Footer */}
      <FooterSection />
      
    </div>
  );
};

export default Index;
