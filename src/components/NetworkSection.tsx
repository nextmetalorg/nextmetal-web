
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useEffect, useState } from 'react';
import { useNetworkMetrics } from '@/hooks/useNetworkMetrics';
import { useNetworkRegions } from '@/hooks/useNetworkRegions';
import WorldMap from './WorldMap';

const MapSection = () => {
  const [animationPhase, setAnimationPhase] = useState(0);
  const { data, isLoading, isFetching, isError, error } = useNetworkMetrics();
  const {
    data: regionsData,
    isLoading: regionsLoading,
    isFetching: regionsFetching,
    isError: regionsError,
    error: regionsErr,
  } = useNetworkRegions();
  const showSkeleton = (isLoading && !data) || (regionsLoading && !regionsData);
  // Ensure safe access when API responses are missing or malformed
  const metrics = data?.data?.row;
  const regions = regionsData?.data?.rows ?? [];

  useEffect(() => {
    const interval = setInterval(() => {
      setAnimationPhase(prev => (prev + 1) % 8);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  if (isError || regionsError) {
    return (
      <section id="network" className="py-20 px-4 relative z-10">
        <div className="container mx-auto">
          <Alert variant="destructive">
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>
              {(error ?? regionsErr) instanceof Error
                ? (error ?? regionsErr).message
                : 'Failed to load network data'}
            </AlertDescription>
          </Alert>
        </div>
      </section>
    );
  }

  if (showSkeleton) {
    return (
      <section id="network" className="py-20 px-4 relative z-10">
        <div className="container mx-auto">
          <Skeleton className="h-[600px] w-full" />
        </div>
      </section>
    );
  }


  const systemMetrics = [
    { name: 'LATENCY', value: metrics?.latency_ms ?? 0, unit: 'ms', max: 50 },
    { name: 'BANDWIDTH', value: metrics?.bandwidth_k_tps ?? 0, unit: 'K TPS', max: 5 },
    { name: 'TRUST.LVL', value: metrics?.signal_strength ?? 0, unit: '%', max: 100 },
    { name: 'NODE.REP', value: metrics?.activity ?? 0, unit: '%', max: 100 }
  ];

  const CircularRing = ({ value, max, size = 120, strokeWidth = 8, children }: any) => {
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const strokeDasharray = circumference;
    const strokeDashoffset = circumference - (value / max) * circumference;

    return (
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="rgba(0, 191, 255, 0.2)"
            strokeWidth={strokeWidth}
            fill="none"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="url(#ringGradient)"
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-1000"
          />
          {[...Array(12)].map((_, i) => (
            <circle
              key={i}
              cx={size / 2 + radius * Math.cos((i * 30 - 90) * Math.PI / 180)}
              cy={size / 2 + radius * Math.sin((i * 30 - 90) * Math.PI / 180)}
              r="2"
              fill={i <= (value / max) * 12 ? "#ffd700" : "rgba(0, 191, 255, 0.3)"}
            />
          ))}
          <defs>
            <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffd700" />
              <stop offset="100%" stopColor="#00bfff" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          {children}
        </div>
      </div>
    );
  };

  return (
    <section id="network" className="py-20 px-4 relative z-10 overflow-hidden">
      <div className="container mx-auto">
        <h2 className="text-3xl font-cyber text-cyber-yellow text-center mb-12 glitch-text" data-text="NETWORK">
          NETWORK
        </h2>

        {/* Mobile layout */}
        <div className="md:hidden">
          <Tabs defaultValue="nodes" className="w-full">
            <TabsList className="mb-4 flex justify-center gap-2">
              <TabsTrigger value="nodes" className="cyber-panel px-4 py-1 text-xs font-mono">NODES</TabsTrigger>
              <TabsTrigger value="signal" className="cyber-panel px-4 py-1 text-xs font-mono">SIGNAL</TabsTrigger>
              <TabsTrigger value="map" className="cyber-panel px-4 py-1 text-xs font-mono">MAP</TabsTrigger>
            </TabsList>
            <TabsContent value="nodes">
              <Card className="cyber-panel p-4 relative overflow-hidden mb-4">
                <div className="absolute -top-3 left-6 bg-cyber-dark border border-cyber-blue px-3 py-1" style={{clipPath: 'polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%)'}}>
                  <span className="text-xs font-mono text-cyber-blue">NODE.ACTIVITY</span>
                </div>
                <div className="flex items-center justify-center h-48">
                  <CircularRing value={metrics?.activity ?? 0} max={100} size={140}>
                    <div className="text-center">
                      <div className="text-2xl font-cyber text-cyber-yellow">{metrics?.node_count ?? 0}</div>
                      <div className="text-xs text-cyber-blue">NODES</div>
                    </div>
                  </CircularRing>
                </div>
              </Card>
            </TabsContent>
            <TabsContent value="signal">
              <Card className="cyber-panel p-4 relative overflow-hidden mb-4">
                <div className="absolute -top-3 left-6 bg-cyber-dark border border-cyber-yellow px-3 py-1" style={{clipPath: 'polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%)'}}>
                  <span className="text-xs font-mono text-cyber-yellow">SIGNAL.STRENGTH</span>
                </div>
                <div className="flex items-center justify-center h-48">
                  <CircularRing value={metrics?.signal_strength ?? 0} max={100} size={140}>
                    <div className="text-center">
                      <div className="text-2xl font-cyber text-cyber-blue">{metrics?.signal_strength ?? 0}%</div>
                      <div className="text-xs text-cyber-blue">SIGNAL</div>
                    </div>
                  </CircularRing>
                </div>
              </Card>
            </TabsContent>
            <TabsContent value="map">
              <Card className="cyber-panel p-6 h-80 relative overflow-hidden">
                <div className="absolute -top-3 left-6 bg-cyber-dark border border-cyber-yellow px-3 py-1" style={{clipPath: 'polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%)'}}>
                  <span className="text-xs font-mono text-cyber-yellow">CLUSTER.NETWORK</span>
                </div>
                <div className="relative h-full mt-4">
                  <WorldMap />
                </div>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Desktop layout */}
        <div className="hidden md:grid grid-cols-12 gap-4 h-[600px]">
          {/* Circuit Sidebar - Left Panel */}
          <div className="col-span-2 space-y-2">
            <Card className="cyber-panel p-4 h-full relative overflow-hidden">
              <div className="absolute -top-3 left-4 bg-cyber-dark border border-cyber-yellow px-3 py-1"
                   style={{clipPath: 'polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%)'}}>
                <span className="text-xs font-mono text-cyber-yellow">CIRCUIT.MAP</span>
              </div>

              <div className="mt-4 space-y-3">
                {regions.map((region, index) => (
                  <div key={region.name} className="flex items-center space-x-2">
                    <div className={`w-3 h-3 border-2 ${
                      region.status === 'ACTIVE' ? 'border-cyber-yellow bg-cyber-yellow/20' :
                      region.status === 'EXPANDING' ? 'border-cyber-blue bg-cyber-blue/20' :
                      'border-cyber-blue/50 bg-transparent'
                    } ${animationPhase === index ? 'animate-pulse' : ''}`}
                         style={{clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)'}} />
                    
                    <div className="flex-1 h-px bg-gradient-to-r from-cyber-blue to-transparent" />
                    <div className="w-2 h-2 bg-cyber-yellow rounded-full opacity-60" />
                  </div>
                ))}

                <div className="mt-6 space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-cyber-blue">PWR</span>
                    <div className="w-2 h-2 bg-cyber-yellow rounded-full animate-pulse" />
                  </div>
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-cyber-blue">NET</span>
                    <div className="w-2 h-2 bg-cyber-blue rounded-full" />
                  </div>
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-cyber-blue">SYS</span>
                    <div className="w-2 h-2 bg-cyber-yellow rounded-full animate-pulse" />
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Main Network Visualization with World Map */}
          <div className="col-span-7 space-y-4">
            <div className="grid grid-cols-2 gap-4 h-48">
              <Card className="cyber-panel p-4 relative overflow-hidden">
                <div className="absolute -top-3 left-6 bg-cyber-dark border border-cyber-blue px-3 py-1"
                     style={{clipPath: 'polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%)'}}>
                  <span className="text-xs font-mono text-cyber-blue">NODE.ACTIVITY</span>
                </div>

                <div className="flex items-center justify-center h-full">
                  <CircularRing value={metrics?.activity ?? 0} max={100} size={140}>
                    <div className="text-center">
                      <div className="text-2xl font-cyber text-cyber-yellow">{metrics?.node_count ?? 0}</div>
                      <div className="text-xs text-cyber-blue">NODES</div>
                    </div>
                  </CircularRing>
                </div>
              </Card>

              <Card className="cyber-panel p-4 relative overflow-hidden">
                <div className="absolute -top-3 left-6 bg-cyber-dark border border-cyber-yellow px-3 py-1"
                     style={{clipPath: 'polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%)'}}>
                  <span className="text-xs font-mono text-cyber-yellow">SIGNAL.STRENGTH</span>
                </div>

                <div className="flex items-center justify-center h-full">
                  <CircularRing value={metrics?.signal_strength ?? 0} max={100} size={140}>
                    <div className="text-center">
                      <div className="text-2xl font-cyber text-cyber-blue">{metrics?.signal_strength ?? 0}%</div>
                      <div className="text-xs text-cyber-blue">SIGNAL</div>
                    </div>
                  </CircularRing>
                </div>
              </Card>
            </div>

            {/* World Map with Network Propagation */}
            <Card className="cyber-panel p-6 h-80 relative overflow-hidden">
              <div className="absolute -top-3 left-6 bg-cyber-dark border border-cyber-yellow px-3 py-1"
                   style={{clipPath: 'polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%)'}}>
                <span className="text-xs font-mono text-cyber-yellow">CLUSTER.NETWORK</span>
              </div>

              <div className="relative h-full mt-4">
                <WorldMap />
              </div>
            </Card>
          </div>

          {/* Right Control Panel */}
          <div className="col-span-3 space-y-4">
            <Card className="cyber-panel p-4 relative overflow-hidden">
              <div className="absolute -top-3 left-4 bg-cyber-dark border border-cyber-blue px-3 py-1"
                   style={{clipPath: 'polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%)'}}>
                <span className="text-xs font-mono text-cyber-blue">NEY.SYS</span>
              </div>

              <div className="mt-4 space-y-4">
                {systemMetrics.map((metric, index) => (
                  <div key={metric.name} className="space-y-2">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-cyber-blue">{metric.name}</span>
                      <span className="text-cyber-yellow">{metric.value}{metric.unit}</span>
                    </div>
                    
                    <div className="relative h-6 bg-cyber-black border border-cyber-blue/30">
                      <div 
                        className="h-full bg-gradient-to-r from-cyber-yellow to-cyber-blue transition-all duration-1000"
                        style={{ width: `${(metric.value / metric.max) * 100}%` }}
                      />
                      
                      <div 
                        className="absolute top-0 w-1 h-6 bg-cyber-yellow shadow-lg shadow-cyber-yellow/50"
                        style={{ left: `${(metric.value / metric.max) * 100}%` }}
                      />
                      
                      {[...Array(5)].map((_, i) => (
                        <div
                          key={i}
                          className="absolute top-0 w-px h-6 bg-cyber-blue/50"
                          style={{ left: `${(i * 25)}%` }}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="cyber-panel p-4 relative overflow-hidden">
              <div className="absolute -top-3 left-4 bg-cyber-dark border border-cyber-yellow px-3 py-1"
                   style={{clipPath: 'polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%)'}}>
                <span className="text-xs font-mono text-cyber-yellow">NET.HEALTH</span>
              </div>

              <div className="flex items-center justify-center mt-4">
                <CircularRing value={metrics?.signal_strength ?? 0} max={100} size={120}>
                  <div className="text-center">
                    <div className="text-xl font-cyber text-cyber-yellow">{metrics?.signal_strength ?? 0}%</div>
                    <div className="text-xs text-cyber-blue">ONLINE</div>
                  </div>
                </CircularRing>
              </div>
            </Card>

            <Card className="cyber-panel p-4 relative overflow-hidden">
              <div className="absolute -top-3 left-4 bg-cyber-dark border border-cyber-blue px-3 py-1"
                   style={{clipPath: 'polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%)'}}>
                <span className="text-xs font-mono text-cyber-blue">NET.STATUS</span>
              </div>

              <div className="mt-4 space-y-2 text-xs font-mono">
                <div className="flex justify-between items-center">
                  <span className="text-cyber-blue">UPTIME</span>
                  <span className="text-cyber-yellow">99.97%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-cyber-blue">NODES</span>
                  <span className="text-cyber-yellow">{metrics?.node_count ?? 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-cyber-blue">BLOCKS</span>
                  <span className="text-cyber-yellow">127</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-cyber-blue">TXN/S</span>
                  <span className="text-cyber-yellow">4K</span>
                </div>
              </div>
            </Card>
          </div>
        </div>

        <div className="mt-8 relative">
          <div className="flex justify-between items-center text-xs font-mono text-cyber-blue/70">
            <span>TIMESTAMP: 2077.12.19.14:32:07</span>
            <span>SECTOR: METAL.NET.CORE</span>
            <span>GRID.REF: 0xFF4A2B</span>
          </div>
          
          <div className="absolute -top-2 left-0 w-8 h-1 bg-cyber-yellow opacity-60" />
          <div className="absolute -top-2 right-0 w-8 h-1 bg-cyber-blue opacity-60" />
          <div className="absolute -top-1 left-12 w-4 h-px bg-cyber-yellow opacity-40" />
          <div className="absolute -top-1 right-12 w-4 h-px bg-cyber-blue opacity-40" />
        </div>
      </div>
    </section>
  );
};

export default MapSection;
