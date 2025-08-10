
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import AuthDropdown from './AuthDropdown';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

const Navigation = () => {
  const [activeSection, setActiveSection] = useState('home');
  const { user } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { id: 'home', label: 'HOME' },
    { id: 'cloud', label: 'CLOUD' },
    { id: 'tokenomics', label: 'TOKENOMICS' },
    { id: 'network', label: 'NETWORK' },
    { id: 'roadmap', label: 'ROADMAP' }
  ];

  const handleDashboardClick = () => {
    navigate('/dashboard');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-[100] w-full bg-cyber-dark/90 backdrop-blur-sm border-b border-cyber-blue/30">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 border border-cyber-yellow cyber-border bg-cyber-yellow/10 flex items-center justify-center">
              <div className="w-7 h-7 animate-glow-pulse">
                <svg viewBox="0 0 617 300" className="w-full h-full fill-cyber-yellow">
                  <path d="M0,0l150,150.5-.2-150.5h150.2v300H0V0Z" />
                  <path d="M317,0l150,150.5L617,0v300h-300V0Z" />
                </svg>
              </div>
            </div>
            <span className="font-cyber text-xl text-cyber-yellow glitch-text" data-text="NEXT METAL">
              NEXT METAL
            </span>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => (
              <Button
                key={item.id}
                variant="ghost"
                className={`
                  font-mono text-sm px-4 py-2 transition-all duration-300
                  ${activeSection === item.id
                    ? 'text-cyber-yellow bg-cyber-yellow/10 cyber-border'
                    : 'text-cyber-blue/70 hover:text-cyber-blue hover:bg-cyber-blue/10'
                  }
                `}
                onClick={() => {
                  setActiveSection(item.id);
                  const section = document.getElementById(item.id);
                  if (section) {
                    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                }}
              >
                {item.label}
              </Button>
            ))}
          </div>

          {/* Right side actions */}
          {/* <div className="flex items-center space-x-4">
            {user && (
              <Button
                onClick={handleDashboardClick}
                className="bg-cyber-blue/20 border border-cyber-blue/30 text-cyber-blue hover:bg-cyber-blue/30 font-mono text-sm"
              >
                DASHBOARD
              </Button>
            )}
            <AuthDropdown />
          </div> */}
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
