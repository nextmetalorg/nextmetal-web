
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useAccount, useConnect, useDisconnect, useSignMessage } from 'wagmi';
import { Wallet, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const Web3AuthButton = () => {
  const { address, isConnected } = useAccount();
  const { connectors, connect, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const { signMessage } = useSignMessage();
  const { toast } = useToast();
  const [isSigningIn, setIsSigningIn] = useState(false);

  const handleWeb3SignIn = async () => {
    if (!address) return;
    
    setIsSigningIn(true);
    try {
      const message = `Sign in to NextMetal with your wallet: ${address}`;
      const signature = await signMessage({ 
        message,
        account: address 
      });
      
      toast({
        title: "Web3 Authentication",
        description: "Wallet signature verified! (Demo mode)",
      });
      
      console.log('Signature:', signature);
    } catch (error) {
      toast({
        title: "Authentication Failed",
        description: "Failed to sign message with wallet",
        variant: "destructive"
      });
    } finally {
      setIsSigningIn(false);
    }
  };

  if (isConnected && address) {
    return (
      <div className="space-y-3">
        <div className="p-3 bg-cyber-blue/10 rounded border border-cyber-blue/30">
          <p className="text-xs font-mono text-cyber-blue/70">WALLET</p>
          <p className="font-mono text-cyber-blue text-sm break-all">
            {address}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={handleWeb3SignIn}
            disabled={isSigningIn}
            className="flex-1 bg-cyber-blue hover:bg-cyber-blue/80 text-cyber-dark font-mono"
          >
            {isSigningIn ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                SIGNING...
              </>
            ) : (
              'SIGN.IN'
            )}
          </Button>
          <Button
            onClick={() => disconnect()}
            variant="outline"
            className="border-red-500/30 text-red-400 hover:bg-red-500/10 font-mono"
          >
            DISCONNECT
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {connectors.map((connector) => (
        <Button
          key={connector.uid}
          onClick={() => connect({ connector })}
          disabled={isPending}
          variant="outline"
          className="w-full border-cyber-blue/30 text-cyber-blue hover:bg-cyber-blue/10 font-mono"
        >
          <Wallet className="w-4 h-4 mr-2" />
          {isPending ? 'CONNECTING...' : `CONNECT.${connector.name.toUpperCase()}`}
        </Button>
      ))}
    </div>
  );
};

export default Web3AuthButton;
