
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import AuthDropdown from '@/components/AuthDropdown';
import { useNavigate } from 'react-router-dom';

import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger
} from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';

import StatsGrid from '@/components/dashboard/StatsGrid';
import QuestsProgress from '@/components/dashboard/QuestsProgress';
import ReferralSection from '@/components/dashboard/ReferralSection';
import QuickActions from '@/components/dashboard/QuickActions';
import ActivityHistory from '@/components/dashboard/ActivityHistory';
import ApiKeysSection from '@/components/dashboard/ApiKeysSection';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user: currentUser, apiKey, generateApiKey, deleteApiKey } = useAuth();
  const { toast } = useToast();

  // Mock profile data
  const mockProfile = {
    id: 'mock-user-id',
    email: 'user@example.com',
    full_name: 'Metal User',
    created_at: new Date().toISOString()
  };

  const handleGenerateApiKey = async () => {
    const result = await generateApiKey();
    if (result.error) {
      toast({ title: 'Error', description: result.error, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'New API key generated' });
    }
  };

  const handleDeleteApiKey = async (key: string) => {
    const result = await deleteApiKey(key);
    if (result.error) {
      toast({ title: 'Error', description: result.error, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'API key deleted' });
    }
  };


  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-cyber-black">
        <AppSidebar />

        <SidebarInset className="flex-1">
          {/* Header with trigger */}
          <header className="flex h-16 shrink-0 items-center gap-2 border-b border-cyber-blue/30 px-4 bg-cyber-dark/50">
            <SidebarTrigger className="text-cyber-blue hover:text-cyber-yellow" />
            <div className="flex flex-1 items-center justify-between">
              <h1 className="text-xl font-cyber text-cyber-yellow">DASHBOARD.OVERVIEW</h1>
              {currentUser ? (
                <div className="flex items-center gap-4">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigate('/')}
                    className="text-cyber-blue hover:text-black font-mono text-sm"
                  >
                    HOME
                  </Button>
                  <span className="text-xs font-mono text-cyber-yellow/70">
                    LEVEL {currentUser.level ?? 1}
                  </span>
                </div>
              ) : (
                <p className="text-xs text-cyber-yellow/70 font-mono">[MOCK MODE - UI]</p>
              )}
            </div>
            <div className="flex items-center gap-3">
              <AuthDropdown />
            </div>
          </header>

          {/* Main Content */}
          <div className="flex-1 p-6 bg-cyber-black text-cyber-blue">
            {/* Background effects */}
            <div className="cyber-grid fixed inset-0 opacity-20 pointer-events-none" />
            <div className="fixed inset-0 bg-gradient-radial from-cyber-blue/5 via-transparent to-cyber-yellow/5 pointer-events-none" />

            <div className="relative z-10">
              {/* Welcome Section */}
              <div className="mb-8">
                <p className="text-cyber-blue/70 font-mono">
                  Welcome back, {currentUser?.nickname || currentUser?.display_name || mockProfile.full_name || currentUser?.email}
                </p>
              </div>

                {/* Stats Grid */}
                <StatsGrid user={currentUser} />

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                  <div className="lg:col-span-2">
                    <QuickActions />
                  </div>
                  <div className="lg:col-span-1 space-y-6">
                    <ApiKeysSection
                      apiKey={apiKey}
                      userKeys={currentUser?.api_keys || []}
                      onGenerate={handleGenerateApiKey}
                      onDelete={handleDeleteApiKey}
                    />
                    <QuestsProgress user={currentUser} />
                  </div>
                  <div className="lg:col-span-2">
                    <ActivityHistory />
                  </div>
                  <div className="lg:col-span-1">
                    <ReferralSection user={currentUser} />
                  </div>
                </div>
            </div>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default Dashboard;