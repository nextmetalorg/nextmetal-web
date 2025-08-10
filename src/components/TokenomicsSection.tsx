import { Card } from '@/components/ui/card';
import { useState, useEffect } from 'react';
import type { TokenomicsData } from '@/types';
import { usePresaleRounds } from '@/hooks/usePresaleRounds';
import { PLACEHOLDER_ROUNDS_LATER } from '@/config/presale';
import { formatCompactNumber } from '@/utils/numbers';
import {
  Layers,
  Handshake,
  Star,
  TrendingUp,
  Cloud,
  Container,
  Server,
  Gamepad2
} from 'lucide-react';

interface TokenomicsSectionProps {
  className?: string;
}

const TokenomicsSection: React.FC<TokenomicsSectionProps> = ({ className }) => {
  const [animationPhase, setAnimationPhase] = useState<number>(0);
  const [selectedSegment, setSelectedSegment] = useState<number | null>(null);
  const [hoveredSegment, setHoveredSegment] = useState<number | null>(null);
  const { rounds } = usePresaleRounds();
  const allRounds = [...rounds, ...PLACEHOLDER_ROUNDS_LATER];
  const totalSupply = allRounds.reduce((sum, r) => sum + r.allocation, 0);
  const tokenData: TokenomicsData[] = allRounds.map(r => ({
    label: r.name,
    value: formatCompactNumber(r.allocation) ,
    percent: totalSupply > 0 ? Math.round((r.allocation / totalSupply) * 100) : 0,
    color: '#00bfff',
    status: r.isActive ? 'SALE IN PROGRESS' : r.sold >= r.allocation ? 'SALE CLOSED' : 'TBA'
  }));
  const iconMap: Record<string, React.ComponentType<any>> = {
    ANGEL: Handshake,
    SEED: Handshake,
    VC: Handshake,
    COMMUNITY: Handshake,
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setAnimationPhase(prev => (prev + 1) % 360);
    }, 50);
    return () => clearInterval(interval);
  }, []);


  const getBlockSize = (percent: number): { height: string; width: string } => {
    const maxPercent = Math.max(...tokenData.map(item => item.percent), 1);
    const heightRatio = percent / maxPercent + 0.3;
    return {
      height: `${Math.max(120)}px`,
      width: '100%',
    };

  };

  const handleSegmentClick = (index: number): void => {
    setSelectedSegment(selectedSegment === index ? null : index);
  };

  const handleSegmentHover = (index: number | null): void => {
    setHoveredSegment(index);
  };

  const getSoldPercent = (status: string): number => {
    if (/SALE CLOSED/i.test(status)) return 100;
    if (/SALE IN PROGRESS/i.test(status)) return 50;
    return 0;
  };


  return (
    <section id="tokenomics" className={`py-20 px-4 relative z-10 ${className || ''}`}>
      <div className="container mx-auto">
        <h2 className="text-3xl font-cyber text-cyber-blue text-center mb-12 glitch-text tracking-widest" data-text="TOKENOMICS">
          TOKENOMICS
        </h2>

        <div className="mb-8 text-center">
          <div className="inline-flex items-center space-x-4 cyber-panel p-4">
            <div className="w-12 h-12 rounded-full bg-cyber-yellow/20 border-2 border-cyber-blue flex items-center justify-center">
              <Layers size={24} color="#00bfff" />
            </div>
            <div>
              <div className="text-2xl font-cyber text-cyber-blue">METAL TOKEN</div>
              <div className="text-sm font-mono text-cyber-blue/70">Total Supply</div>
            </div>
            <div className="text-right">
              <div className="text-6xl font-cyber text-cyber-blue">
                {formatCompactNumber(totalSupply)}
              </div>
            </div>
          </div>
        </div>

        <div
          className="grid auto-rows-max gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
        >
          {tokenData.length === 0 && (
            <p className="col-span-full text-center text-sm font-mono text-cyber-blue/70">
              No tokenomics data available.
            </p>
          )}
          {tokenData.map((item, index) => {
            const blockSize = getBlockSize(item.percent);
            const isHighlighted = hoveredSegment === index || selectedSegment === index;
            const IconComponent = iconMap[item.label] || Handshake;

            return (
              <Card
                key={`${item.label}-${index}`}
                className={`cyber-panel cyber-border relative transition-all duration-300 cursor-pointer overflow-hidden col-span-1 ${selectedSegment === index ? 'ring-2 ring-cyber-blue' : 'hover:ring ring-cyan-400/20'
                  }`}
                style={{
                  ...blockSize,
                  background: `linear-gradient(135deg, ${item.color}10 0%, ${item.color}05 100%)`,
                  borderColor: item.color + '40'
                }}
                onClick={() => handleSegmentClick(index)}
                onMouseEnter={() => handleSegmentHover(index)}
                onMouseLeave={() => handleSegmentHover(null)}
              >
                {/* Animated background pattern */}
                <div
                  className="absolute inset-0 opacity-10"
                  style={{
                    background: `radial-gradient(circle at ${50 + 20 * Math.sin((animationPhase + index * 60) * Math.PI / 180)}% ${50 + 20 * Math.cos((animationPhase + index * 60) * Math.PI / 180)}%, ${item.color}40 0%, transparent 70%)`
                  }}
                />

                {/* Corner decorations */}
                <div className="absolute top-0 left-0 w-8 h-8 border-l-2 border-t-2" style={{ borderColor: item.color }} />
                <div className="absolute top-0 right-0 w-8 h-8 border-r-2 border-t-2" style={{ borderColor: item.color }} />
                <div className="absolute bottom-0 left-0 w-8 h-8 border-l-2 border-b-2" style={{ borderColor: item.color }} />
                <div className="absolute bottom-0 right-0 w-8 h-8 border-r-2 border-b-2" style={{ borderColor: item.color }} />

                {/* Content */}
                <div className="relative z-10 p-4 h-full flex flex-col justify-between">
                  {/* ─── top row ─────────────────────────────────────────── */}
                  <div className="flex items-center justify-between mb-2">
                    {/* icon */}
                    <div
                      className="w-8 h-8 flex items-center justify-center rounded"
                      style={{
                        backgroundColor: item.color + '30',
                        border: `2px solid ${item.color}`
                      }}
                    >
                      <IconComponent size={16} color={item.color} />
                    </div>

                    {/* ▶︎ NEW – label in the middle */}
                    <h3 className="mx-2 text-base font-cyber tracking-widest text-cyber-blue">
                      {item.label}
                    </h3>

                    {/* % value */}
                    <div className="text-right">
                      <div
                        className="text-2xl font-cyber"
                        style={{ color: item.color }}
                      >
                        {item.percent}%
                      </div>
                    </div>
                  </div>

                  {/* ─── bottom details ─────────────────────────────────── */}
                  <div className="space-y-1">
                    {/* label removed from here */}
                    <div className="text-xs font-mono text-cyber-blue/70">
                      {item.value} $METAL
                    </div>
                  <div className="text-xs font-mono text-cyber-blue/60">
                      {item.status}
                  </div>
                </div>

                <div className="mt-2 w-full bg-cyber-blue/50 h-1">
                  <div
                    className="bg-cyber-yellow h-full"
                    style={{ width: `${getSoldPercent(item.status)}%` }}
                  />
                </div>
              </div>

                {/* Glow effect when highlighted */}
                {isHighlighted && (
                  <div
                    className="absolute inset-0 border-2 animate-pulse"
                    style={{ borderColor: item.color, boxShadow: `0 0 20px ${item.color}40` }}
                  />
                )}
              </Card>
            );
          })}
        </div>

        {/* Token utility section */}
        <div className="mt-12 cyber-panel p-6">
          <h3 className="text-cyber-blue font-cyber text-lg mb-6 tracking-widest text-center">
            TOKEN UTILITY
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm font-mono text-cyber-blue/70">
            <div className="flex items-center space-x-2">
              <TrendingUp size={16} color="#00bfff" />
              <span>Node operator incentives</span>
            </div>
            <div className="flex items-center space-x-2">
              <Server size={16} color="#00bfff" />
              <span>Core compute & inference (IaaS)</span>
            </div>
            <div className="flex items-center space-x-2">
              <Container size={16} color="#00bfff" />
              <span>Model hub & fine-tuning (PaaS)</span>
            </div>
            <div className="flex items-center space-x-2">
              <Cloud size={16} color="#00bfff" />
              <span>Data & eval economy (SaaS)</span>
            </div>
            <div className="flex items-center space-x-2">
              <Gamepad2 size={16} color="#00bfff" />
              <span>Player-facing game utilities</span>
            </div>
            <div className="flex items-center space-x-2">
              <Star size={16} color="#00bfff" />
              <span>Staking & yield</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TokenomicsSection;
