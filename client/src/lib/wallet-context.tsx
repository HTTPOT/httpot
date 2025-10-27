import { createContext, useContext, useState, ReactNode, useEffect } from "react";

interface WalletContextType {
  connected: boolean;
  publicKey: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;
  signAndSendTransaction: (amount: number) => Promise<string>;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [connected, setConnected] = useState(false);
  const [publicKey, setPublicKey] = useState<string | null>(null);

  // Check for Phantom wallet on mount
  useEffect(() => {
    const checkWallet = async () => {
      if ("solana" in window) {
        const provider = (window as any).solana;
        if (provider?.isPhantom) {
          // Auto-connect if previously connected
          const resp = await provider.connect({ onlyIfTrusted: true }).catch(() => null);
          if (resp?.publicKey) {
            setPublicKey(resp.publicKey.toString());
            setConnected(true);
          }
        }
      }
    };
    checkWallet();
  }, []);

  const connect = async () => {
    try {
      if ("solana" in window) {
        const provider = (window as any).solana;
        if (provider?.isPhantom) {
          const resp = await provider.connect();
          setPublicKey(resp.publicKey.toString());
          setConnected(true);
          return;
        }
      }

      // Fallback to demo mode if no wallet detected
      console.warn("No Solana wallet detected. Using demo mode.");
      await new Promise(resolve => setTimeout(resolve, 500));
      const mockPublicKey = "7xK2mN4pQ8vR6sT9wU3yA5bC1dE2fG3hJ4kL5mN6pQ8";
      setPublicKey(mockPublicKey);
      setConnected(true);
    } catch (error) {
      console.error("Wallet connection failed:", error);
      throw error;
    }
  };

  const disconnect = () => {
    if ("solana" in window) {
      const provider = (window as any).solana;
      if (provider?.disconnect) {
        provider.disconnect();
      }
    }
    setPublicKey(null);
    setConnected(false);
  };

  const signAndSendTransaction = async (amount: number): Promise<string> => {
    if (!connected || !publicKey) {
      throw new Error("Wallet not connected");
    }

    // NOTE: In production, this would:
    // 1. Create a SOL transfer transaction using @solana/web3.js
    // 2. Set the receiver to the jackpot pool address
    // 3. Request wallet to sign and send the transaction
    // 4. Return the real transaction signature
    
    // For demo purposes, simulate transaction
    if ("solana" in window) {
      const provider = (window as any).solana;
      if (provider?.isPhantom) {
        // Would implement real transaction here
        console.warn("Production Solana transaction would be created here");
      }
    }
    
    // Simulate transaction signing and sending
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Generate mock transaction signature (in production, this comes from Solana blockchain)
    const signature = `${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`;
    return signature;
  };

  // Expose signAndSendTransaction globally for wallet context consumers
  useEffect(() => {
    (window as any).signAndSendTransaction = signAndSendTransaction;
  }, [connected, publicKey]);

  return (
    <WalletContext.Provider
      value={{
        connected,
        publicKey,
        connect,
        disconnect,
        signAndSendTransaction,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error("useWallet must be used within a WalletProvider");
  }
  return context;
}
