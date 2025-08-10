
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ChevronDown, User, Trophy, Gift, LogOut } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const AuthDropdown = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleEmailLogin = () => {
    navigate('/auth');
  };

  const handleDashboard = () => {
    navigate('/dashboard');
  };

  const handleSignOut = async () => {
    logout();
    navigate('/');
  };

  if (user) {
    const displayLabel =
      user.nickname ??
      user.display_name ??
      user.email.split('@')[0].toUpperCase();

    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="text-cyber-blue hover:text-black font-mono text-sm">
            <User className="w-4 h-4 mr-2" />
            <span className="font-mono text-sm">{displayLabel}</span>
            <ChevronDown className="w-4 h-4 ml-2" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56 bg-cyber-dark border-cyber-blue/30 text-cyber-blue">
          <DropdownMenuItem onClick={handleDashboard} className="font-mono hover:bg-cyber-blue/10">
            <User className="w-4 h-4 mr-2" />
            DASHBOARD
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleSignOut} className="font-mono hover:bg-cyber-blue/10">
            <LogOut className="w-4 h-4 mr-2" />
            SIGN.OUT
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <Button
      variant="ghost"
      className="text-cyber-blue hover:text-black font-mono text-sm"
      onClick={handleEmailLogin}
    >
      LOGIN|SIGNUP
    </Button>
  );
};

export default AuthDropdown;
