import { TrendingUp, Sparkles, Trophy, Clock, Users, Coins, CreditCard, Copy, Check, AlertCircle, Shield, XCircle, Info, Lock, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { AsciiBox } from "@/components/ascii-box";
import { WindowsHeader } from "@/components/windows-header";

interface JackpotData {
  totalPool: number;
  entryCount: number;
  roundId: string;
  timeRemaining: number; // milliseconds until auto-draw
  drawInterval: number; // total draw interval in ms
}

interface PaymentDetails {
  address: string;
  amount: string;
  currency: string;
  network: string;
}

interface ErrorDetails {
  error: string;
  message: string;
  hint?: string;
  required?: number;
  current?: number;
  tokenMint?: string;
}

interface WinnerData {
  walletAddress: string;
  amount: string;
}

export default function Home() {
  const { toast } = useToast();
  const [location] = useLocation();
  const [showConfetti, setShowConfetti] = useState(false);
  const [winnerData, setWinnerData] = useState<WinnerData | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [errorDetails, setErrorDetails] = useState<ErrorDetails | null>(null);
  const [paymentDetails, setPaymentDetails] = useState<PaymentDetails | null>(null);
  const [transactionSignature, setTransactionSignature] = useState("");
  const [copied, setCopied] = useState(false);
  const [localTimeRemaining, setLocalTimeRemaining] = useState(0);

  // Fetch current jackpot data
  const { data: jackpotData, isLoading: isJackpotLoading } = useQuery<JackpotData>({
    queryKey: ["/api/jackpot/current"],
    refetchInterval: 5000, // Refresh every 5 seconds
  });

  // Client-side countdown timer that updates every second
  useEffect(() => {
    if (jackpotData?.timeRemaining) {
      setLocalTimeRemaining(jackpotData.timeRemaining);
    }
  }, [jackpotData?.timeRemaining]);

  useEffect(() => {
    const interval = setInterval(() => {
      setLocalTimeRemaining((prev) => {
        const newValue = prev - 1000; // Decrease by 1 second
        
        // When timer hits 0, force refetch after brief delay
        if (prev > 0 && newValue <= 0) {
          setTimeout(() => {
            queryClient.invalidateQueries({ queryKey: ["/api/jackpot/current"] });
            queryClient.invalidateQueries({ queryKey: ["/api/entries/recent"] });
          }, 2000); // Wait 2 seconds for backend to process draw
        }
        
        return Math.max(0, newValue);
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Fetch recent entries
  const { data: recentEntries, isLoading: isEntriesLoading } = useQuery<any[]>({
    queryKey: ["/api/entries/recent"],
    refetchInterval: 3000, // Refresh every 3 seconds
  });

  // Fetch recent winners
  const { data: recentWinners, isLoading: isWinnersLoading } = useQuery<any[]>({
    queryKey: ["/api/winners/recent"],
  });

  // Entry mutation using x402 payment protocol
  const enterMutation = useMutation({
    mutationFn: async (signature?: string) => {
      // Generate unique identifier for this payment
      const userId = `user_${Math.random().toString(36).substr(2, 9)}`;
      const walletAddress = `${userId.slice(0, 8)}...${Date.now().toString().slice(-4)}`;
      
      const entryData = {
        walletAddress,
        amount: "0.05",
        roundId: jackpotData?.roundId,
      };
      
      // If signature provided, submit with payment
      if (signature) {
        return await apiRequest("POST", "/api/entries", {
          ...entryData,
          transactionSignature: signature,
        }, {
          'X-PAYMENT': signature
        });
      }
      
      // Step 1: Initial request without payment (will trigger 402)
      try {
        return await apiRequest("POST", "/api/entries", entryData);
      } catch (error: any) {
        // Step 2: Check if we got 402 Payment Required
        if (error.message?.includes('402')) {
          // Parse payment details from error message
          try {
            const errorData = JSON.parse(error.message.substring(error.message.indexOf('{')));
            if (errorData.payment) {
              setPaymentDetails(errorData.payment);
              setShowPaymentModal(true);
              // Return null to prevent showing error toast
              return null;
            }
          } catch (parseError) {
            // If parsing fails, throw the original error
          }
        }
        throw error;
      }
    },
    onSuccess: (data) => {
      // If data is null, payment modal was shown (don't show success yet)
      if (!data) return;
      
      // Close payment modal if open
      setShowPaymentModal(false);
      setTransactionSignature("");
      
      toast({
        title: "Entry Confirmed!",
        description: "You're in the jackpot. Good luck!",
      });
      
      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ["/api/jackpot/current"] });
      queryClient.invalidateQueries({ queryKey: ["/api/entries/recent"] });
    },
    onError: (error: any) => {
      // Parse structured error from backend
      try {
        const errorMessage = error.message || "";
        
        // Try to extract JSON error details from the message
        let errorData: ErrorDetails | null = null;
        
        // Check if error message contains JSON
        const jsonMatch = errorMessage.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          try {
            errorData = JSON.parse(jsonMatch[0]);
          } catch (e) {
            // Not valid JSON
          }
        }
        
        // If we couldn't parse JSON, create a simple error object
        if (!errorData) {
          errorData = {
            error: "Entry Failed",
            message: errorMessage || "Failed to enter jackpot. Please try again.",
          };
        }
        
        // Show detailed error dialog
        setErrorDetails(errorData);
        setShowErrorDialog(true);
      } catch (e) {
        // Fallback to simple toast
        toast({
          title: "Entry Failed",
          description: error.message || "Failed to enter jackpot. Please try again.",
          variant: "destructive",
        });
      }
    },
  });

  // Draw winner mutation (admin function - in production would be automated)
  const drawWinnerMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/jackpot/draw", {});
    },
    onSuccess: (data: any) => {
      // Safely extract winner data
      const winner = data?.winner || data;
      const walletAddress = winner?.walletAddress || 'Unknown';
      const amount = winner?.amount || '0';
      
      // Store winner data for display in animation
      setWinnerData({
        walletAddress,
        amount,
      });
      
      // Show confetti animation
      setShowConfetti(true);
      setTimeout(() => {
        setShowConfetti(false);
        setWinnerData(null);
      }, 5000);
      
      toast({
        title: "Winner Selected!",
        description: `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)} won ${parseFloat(amount).toFixed(2)} SOL!`,
      });
      
      // Invalidate all queries
      queryClient.invalidateQueries({ queryKey: ["/api/jackpot/current"] });
      queryClient.invalidateQueries({ queryKey: ["/api/entries/recent"] });
      queryClient.invalidateQueries({ queryKey: ["/api/winners/recent"] });
    },
    onError: (error: any) => {
      toast({
        title: "Draw Failed",
        description: error.message || "Failed to draw winner.",
        variant: "destructive",
      });
    },
  });

  const totalPool = jackpotData?.totalPool || 0;
  const entryCount = jackpotData?.entryCount || 0;
  const odds = entryCount > 0 ? `1 in ${entryCount}` : "—";

  // Format time remaining as mm:ss
  const formatTimeRemaining = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleEnterJackpot = () => {
    // Trigger x402 payment flow (will show payment modal on 402 response)
    enterMutation.mutate(undefined);
  };

  const handleCopyAddress = () => {
    if (paymentDetails?.address) {
      navigator.clipboard.writeText(paymentDetails.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSubmitPayment = () => {
    if (!transactionSignature.trim()) {
      toast({
        title: "Signature Required",
        description: "Please enter a transaction signature",
        variant: "destructive",
      });
      return;
    }
    
    // Submit entry with transaction signature
    enterMutation.mutate(transactionSignature);
  };

  const handleDemoPayment = () => {
    // Generate mock x402 signature for demo mode
    const mockSignature = `x402_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    setTransactionSignature(mockSignature);
    toast({
      title: "Demo Payment Generated",
      description: "Mock transaction signature created for testing",
    });
  };

  return (
    <div className="min-h-screen bg-black">
      {/* Windows 95 Style Header */}
      <WindowsHeader />
          {/* x402 Payment Modal - Windows 95 Style */}
          <Dialog open={showPaymentModal} onOpenChange={setShowPaymentModal}>
        <DialogContent 
          className="sm:max-w-[520px] p-0 gap-0 font-mono border-0"
          style={{
            background: '#c0c0c0',
            border: '2px solid',
            borderColor: '#ffffff #000000 #000000 #ffffff',
            boxShadow: 'inset 1px 1px 0 #dfdfdf, inset -1px -1px 0 #808080',
          }}
          data-testid="dialog-payment"
        >
          {/* Windows 95 Title Bar */}
          <div 
            className="h-7 px-1 flex items-center justify-between text-white text-xs font-bold cursor-move"
            style={{
              background: 'linear-gradient(to right, #000080, #1084d0)',
            }}
          >
            <div className="flex items-center gap-2 px-1">
              <CreditCard className="w-3.5 h-3.5" />
              <span>402 Payment Required</span>
            </div>
            <button
              onClick={() => setShowPaymentModal(false)}
              className="w-5 h-5 flex items-center justify-center"
              style={{
                background: '#c0c0c0',
                border: '1px solid',
                borderColor: '#ffffff #000000 #000000 #ffffff',
                boxShadow: 'inset 1px 1px 0 #dfdfdf, inset -1px -1px 0 #808080',
              }}
            >
              <X className="w-2.5 h-2.5 text-black" strokeWidth={3} />
            </button>
          </div>

          {/* Windows 95 Content Area */}
          <div className="p-4 space-y-3 text-black">
            <p className="text-xs mb-3">Send 0.05 SOL to the jackpot pool address to enter</p>

            {/* Payment Details */}
            <div className="space-y-2">
              <div className="text-xs font-bold">Jackpot Pool Address:</div>
              <div className="flex gap-2">
                <input
                  id="jackpot-address"
                  value={paymentDetails?.address || ""}
                  readOnly
                  className="flex-1 px-2 py-1 text-xs"
                  style={{
                    background: '#ffffff',
                    border: '2px solid',
                    borderColor: '#808080 #dfdfdf #dfdfdf #808080',
                    boxShadow: 'inset -1px -1px 0 #ffffff, inset 1px 1px 0 #000000',
                  }}
                  data-testid="input-jackpot-address"
                />
                <button
                  onClick={handleCopyAddress}
                  className="px-3 h-7 text-xs"
                  style={{
                    background: '#c0c0c0',
                    border: '2px solid',
                    borderColor: '#ffffff #000000 #000000 #ffffff',
                    boxShadow: 'inset 1px 1px 0 #dfdfdf, inset -1px -1px 0 #808080',
                  }}
                  data-testid="button-copy-address"
                >
                  {copied ? "✓" : "COPY"}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <div className="text-xs font-bold mb-1">Amount:</div>
                  <div 
                    className="px-2 py-1 text-xs"
                    style={{
                      background: '#ffffff',
                      border: '2px solid',
                      borderColor: '#808080 #dfdfdf #dfdfdf #808080',
                    }}
                    data-testid="text-payment-amount"
                  >
                    {paymentDetails?.amount} {paymentDetails?.currency}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-bold mb-1">Network:</div>
                  <div 
                    className="px-2 py-1 text-xs"
                    style={{
                      background: '#ffffff',
                      border: '2px solid',
                      borderColor: '#808080 #dfdfdf #dfdfdf #808080',
                    }}
                    data-testid="text-payment-network"
                  >
                    {paymentDetails?.network}
                  </div>
                </div>
              </div>
            </div>

            {/* Combined Notices */}
            <div className="space-y-2">
              <div 
                className="p-2"
                style={{
                  background: '#ffffcc',
                  border: '2px solid',
                  borderColor: '#808080 #dfdfdf #dfdfdf #808080',
                }}
              >
                <div className="flex items-start gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-black mt-0.5 flex-shrink-0" />
                  <p className="text-xs">
                    <span className="font-bold">Token Required:</span> Hold 500,000+ $HTTPOT tokens
                  </p>
                </div>
              </div>

              <div 
                className="p-2"
                style={{
                  background: '#ffcccc',
                  border: '2px solid',
                  borderColor: '#808080 #dfdfdf #dfdfdf #808080',
                }}
              >
                <div className="flex items-start gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 text-black mt-0.5 flex-shrink-0" />
                  <p className="text-xs">
                    <span className="font-bold">Warning:</span> Payment without tokens = funds added to jackpot
                  </p>
                </div>
              </div>
            </div>

            {/* Instructions */}
            <div 
              className="p-2"
              style={{
                background: '#ffffff',
                border: '2px solid',
                borderColor: '#808080 #dfdfdf #dfdfdf #808080',
              }}
            >
              <div className="text-xs">
                <p className="font-bold mb-1">Payment Instructions:</p>
                <ol className="list-decimal list-inside space-y-0.5">
                  <li>Ensure you hold 500,000+ $HTTPOT tokens</li>
                  <li>Send exactly 0.05 SOL (native) to the address above</li>
                  <li>Wait for transaction confirmation</li>
                  <li>Paste the transaction signature below</li>
                  <li>Click Submit to complete entry</li>
                </ol>
              </div>
            </div>

            {/* Transaction Signature Input */}
            <div>
              <div className="text-xs font-bold mb-1">Transaction Signature:</div>
              <input
                id="tx-signature"
                placeholder="Enter Solana transaction signature..."
                value={transactionSignature}
                onChange={(e) => setTransactionSignature(e.target.value)}
                className="w-full px-2 py-1 text-xs"
                style={{
                  background: '#ffffff',
                  border: '2px solid',
                  borderColor: '#808080 #dfdfdf #dfdfdf #808080',
                  boxShadow: 'inset -1px -1px 0 #ffffff, inset 1px 1px 0 #000000',
                }}
                data-testid="input-transaction-signature"
              />
            </div>
          </div>

          {/* Windows 95 Button Area */}
          <div className="px-4 pb-4 flex justify-end gap-2">
            <button
              onClick={() => setShowPaymentModal(false)}
              className="px-6 h-7 text-xs font-bold"
              style={{
                background: '#c0c0c0',
                border: '2px solid',
                borderColor: '#ffffff #000000 #000000 #ffffff',
                boxShadow: 'inset 1px 1px 0 #dfdfdf, inset -1px -1px 0 #808080',
              }}
              data-testid="button-cancel-payment"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmitPayment}
              disabled={!transactionSignature.trim() || enterMutation.isPending}
              className="px-6 h-7 text-xs font-bold disabled:opacity-50"
              style={{
                background: '#c0c0c0',
                border: '2px solid',
                borderColor: '#ffffff #000000 #000000 #ffffff',
                boxShadow: 'inset 1px 1px 0 #dfdfdf, inset -1px -1px 0 #808080',
              }}
              data-testid="button-submit-payment"
            >
              {enterMutation.isPending ? "Verifying..." : "Submit Payment"}
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Error Dialog - Windows 95 Style */}
      <Dialog open={showErrorDialog} onOpenChange={setShowErrorDialog}>
        <DialogContent 
          className="sm:max-w-[600px] p-0 gap-0 font-mono border-0"
          style={{
            background: '#c0c0c0',
            border: '2px solid',
            borderColor: '#ffffff #000000 #000000 #ffffff',
            boxShadow: 'inset 1px 1px 0 #dfdfdf, inset -1px -1px 0 #808080',
          }}
          data-testid="dialog-error"
        >
          {/* Windows 95 Title Bar */}
          <div 
            className="h-7 px-1 flex items-center justify-between text-white text-xs font-bold"
            style={{
              background: 'linear-gradient(to right, #000080, #1084d0)',
            }}
          >
            <div className="flex items-center gap-2 px-1">
              <XCircle className="w-3.5 h-3.5" />
              <span>{errorDetails?.error || "Entry Failed"}</span>
            </div>
            <button
              onClick={() => setShowErrorDialog(false)}
              className="w-5 h-5 flex items-center justify-center"
              style={{
                background: '#c0c0c0',
                border: '1px solid',
                borderColor: '#ffffff #000000 #000000 #ffffff',
                boxShadow: 'inset 1px 1px 0 #dfdfdf, inset -1px -1px 0 #808080',
              }}
            >
              <X className="w-2.5 h-2.5 text-black" strokeWidth={3} />
            </button>
          </div>

          {/* Windows 95 Content Area */}
          <div className="p-4 space-y-3 text-black max-h-[70vh] overflow-y-auto">
            {/* Main Error Message */}
            <div 
              className="p-3"
              style={{
                background: '#ffcccc',
                border: '2px solid',
                borderColor: '#808080 #dfdfdf #dfdfdf #808080',
              }}
            >
              <div className="flex gap-2">
                <AlertCircle className="w-4 h-4 text-black flex-shrink-0 mt-0.5" />
                <p className="text-xs font-bold">{errorDetails?.message}</p>
              </div>
            </div>

            {/* Token Balance Details (if token error) */}
            {errorDetails?.required !== undefined && (
              <div 
                className="p-3"
                style={{
                  background: '#ffffff',
                  border: '2px solid',
                  borderColor: '#808080 #dfdfdf #dfdfdf #808080',
                }}
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Lock className="w-3.5 h-3.5 text-black" />
                    <p className="text-xs font-bold">Token Requirement</p>
                  </div>
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span>Required Balance:</span>
                      <span className="font-bold">{errorDetails.required.toLocaleString()} tokens</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Your Balance:</span>
                      <span className="font-bold">{errorDetails.current?.toLocaleString() || '0'} tokens</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Shortfall:</span>
                      <span className="font-bold">
                        {((errorDetails.required || 0) - (errorDetails.current || 0)).toLocaleString()} tokens
                      </span>
                    </div>
                  </div>
                  {errorDetails.tokenMint && (
                    <div className="pt-2 border-t border-black/20">
                      <p className="text-xs mb-1">Token Mint Address:</p>
                      <code className="text-[10px] bg-white px-2 py-1 block break-all border border-black/20">
                        {errorDetails.tokenMint}
                      </code>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Helpful Hint */}
            {errorDetails?.hint && (
              <div 
                className="p-3"
                style={{
                  background: '#ffffcc',
                  border: '2px solid',
                  borderColor: '#808080 #dfdfdf #dfdfdf #808080',
                }}
              >
                <div className="flex gap-2">
                  <Info className="w-3.5 h-3.5 text-black flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold mb-1">How to Fix</p>
                    <p className="text-xs">{errorDetails.hint}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Common Solutions */}
            <div 
              className="p-3"
              style={{
                background: '#ffffff',
                border: '2px solid',
                borderColor: '#808080 #dfdfdf #dfdfdf #808080',
              }}
            >
              <p className="text-xs font-bold mb-2">Common Solutions:</p>
              <ul className="space-y-1 text-xs">
                {errorDetails?.error?.includes("Transaction not found") && (
                  <>
                    <li className="flex gap-1.5">
                      <span>•</span>
                      <span>Wait a few seconds for the transaction to confirm on the blockchain</span>
                    </li>
                    <li className="flex gap-1.5">
                      <span>•</span>
                      <span>Check that you copied the complete transaction signature</span>
                    </li>
                  </>
                )}
                {errorDetails?.error?.includes("Transaction already used") && (
                  <>
                    <li className="flex gap-1.5">
                      <span>•</span>
                      <span>This transaction has already been used for an entry</span>
                    </li>
                    <li className="flex gap-1.5">
                      <span>•</span>
                      <span>Send a new payment of 0.05 SOL to enter again</span>
                    </li>
                  </>
                )}
                {errorDetails?.error?.includes("Wrapped SOL") && (
                  <>
                    <li className="flex gap-1.5">
                      <span>•</span>
                      <span>Open your wallet and find "wSOL" in your token list</span>
                    </li>
                    <li className="flex gap-1.5">
                      <span>•</span>
                      <span>Click on wSOL → Manage → Unwrap to convert to native SOL</span>
                    </li>
                    <li className="flex gap-1.5">
                      <span>•</span>
                      <span>Then send native SOL (not from your wSOL token account)</span>
                    </li>
                  </>
                )}
                {errorDetails?.error?.includes("No valid transfer") && (
                  <>
                    <li className="flex gap-1.5">
                      <span>•</span>
                      <span>Ensure you sent exactly 0.05 SOL (not more, not less)</span>
                    </li>
                    <li className="flex gap-1.5">
                      <span>•</span>
                      <span>Verify the payment was sent to the correct jackpot address</span>
                    </li>
                    <li className="flex gap-1.5">
                      <span>•</span>
                      <span>Make sure you sent native SOL, not wrapped SOL or other tokens</span>
                    </li>
                  </>
                )}
                {errorDetails?.required !== undefined && (
                  <>
                    <li className="flex gap-1.5">
                      <span>•</span>
                      <span>You need to acquire more tokens to meet the minimum balance requirement</span>
                    </li>
                    <li className="flex gap-1.5">
                      <span>•</span>
                      <span>Check that you're using the correct wallet that holds the tokens</span>
                    </li>
                    <li className="flex gap-1.5">
                      <span>•</span>
                      <span>Visit <Link href="/how-it-works" className="underline">How It Works</Link> to learn more about token requirements</span>
                    </li>
                  </>
                )}
              </ul>
            </div>
          </div>

          {/* Windows 95 Button Area */}
          <div className="px-4 pb-4 flex justify-end gap-2">
            <button
              onClick={() => setShowErrorDialog(false)}
              className="px-6 h-7 text-xs font-bold"
              style={{
                background: '#c0c0c0',
                border: '2px solid',
                borderColor: '#ffffff #000000 #000000 #ffffff',
                boxShadow: 'inset 1px 1px 0 #dfdfdf, inset -1px -1px 0 #808080',
              }}
              data-testid="button-close-error"
            >
              Close
            </button>
            <button
              onClick={() => {
                setShowErrorDialog(false);
                handleEnterJackpot();
              }}
              className="px-6 h-7 text-xs font-bold"
              style={{
                background: '#c0c0c0',
                border: '2px solid',
                borderColor: '#ffffff #000000 #000000 #ffffff',
                boxShadow: 'inset 1px 1px 0 #dfdfdf, inset -1px -1px 0 #808080',
              }}
              data-testid="button-try-again"
            >
              Try Again
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Winner celebration overlay with confetti */}
      {showConfetti && winnerData && (
        <>
          <div className="fixed inset-0 pointer-events-none z-[100] overflow-hidden">
            {/* Confetti particles falling from top */}
            {Array.from({ length: 60 }).map((_, i) => {
              const colors = ['hsl(var(--primary))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))'];
              const randomColor = colors[Math.floor(Math.random() * colors.length)];
              const randomDelay = Math.random() * 0.3;
              const randomDuration = 2 + Math.random() * 1.5;
              const randomLeft = Math.random() * 100;
              
              return (
                <div
                  key={i}
                  className="absolute animate-confetti"
                  style={{
                    left: `${randomLeft}%`,
                    top: '-5%',
                    animationDelay: `${randomDelay}s`,
                    animationDuration: `${randomDuration}s`,
                  }}
                >
                  <Sparkles
                    className="w-3 h-3 sm:w-4 sm:h-4"
                    style={{ color: randomColor }}
                  />
                </div>
              );
            })}
          </div>
          <div className="fixed inset-0 pointer-events-none z-[101] flex items-center justify-center p-4">
            {/* Windows 95 Winner Dialog */}
            <div 
              className="max-w-md w-full font-mono"
              style={{
                background: '#c0c0c0',
                border: '2px solid',
                borderColor: '#ffffff #000000 #000000 #ffffff',
                boxShadow: 'inset 1px 1px 0 #dfdfdf, inset -1px -1px 0 #808080',
              }}
              data-testid="card-winner-celebration"
            >
              {/* Windows 95 Title Bar */}
              <div 
                className="h-7 px-1 flex items-center text-white text-xs font-bold"
                style={{
                  background: 'linear-gradient(to right, #000080, #1084d0)',
                }}
              >
                <div className="flex items-center gap-2 px-1">
                  <Trophy className="w-3.5 h-3.5" />
                  <span>Winner Announcement</span>
                </div>
              </div>

              {/* Windows 95 Content */}
              <div className="p-6 text-center space-y-4 text-black">
                <Trophy className="w-20 h-20 text-black mx-auto" />
                <div>
                  <h2 className="text-2xl font-black mb-1">WINNER!</h2>
                  <p className="text-xs">Congratulations to the lucky winner</p>
                </div>
                <div 
                  className="p-4 space-y-3"
                  style={{
                    background: '#ffffff',
                    border: '2px solid',
                    borderColor: '#808080 #dfdfdf #dfdfdf #808080',
                  }}
                >
                  <div>
                    <p className="text-[10px] mb-1">Winner Address</p>
                    <code className="text-sm font-bold" data-testid="text-winner-address">
                      {winnerData.walletAddress.slice(0, 8)}...{winnerData.walletAddress.slice(-8)}
                    </code>
                  </div>
                  <div 
                    className="pt-2"
                    style={{
                      borderTop: '1px solid #808080',
                    }}
                  >
                    <p className="text-[10px] mb-1">Prize Amount</p>
                    <div className="text-3xl font-black tabular-nums" data-testid="text-winner-amount">
                      {parseFloat(winnerData.amount).toFixed(2)} SOL
                    </div>
                  </div>
                </div>
                <div 
                  className="inline-flex items-center gap-1 text-xs px-3 py-1"
                  style={{
                    background: '#c0c0c0',
                    border: '2px solid',
                    borderColor: '#ffffff #000000 #000000 #ffffff',
                    boxShadow: 'inset 1px 1px 0 #dfdfdf, inset -1px -1px 0 #808080',
                  }}
                >
                  <Sparkles className="w-3 h-3" />
                  Blockchain Verified
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Hero Section */}
      <section className="relative pt-4 pb-8 overflow-hidden bg-black">
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* ASCII Art Header */}
          <div className="mb-4 text-center">
            <pre className="font-mono text-white leading-tight text-sm inline-block">{`
██╗  ██╗████████╗████████╗██████╗  ██████╗ ████████╗
██║  ██║╚══██╔══╝╚══██╔══╝██╔══██╗██╔═══██╗╚══██╔══╝
███████║   ██║      ██║   ██████╔╝██║   ██║   ██║   
██╔══██║   ██║      ██║   ██╔═══╝ ██║   ██║   ██║   
██║  ██║   ██║      ██║   ██║     ╚██████╔╝   ██║   
╚═╝  ╚═╝   ╚═╝      ╚═╝   ╚═╝      ╚═════╝    ╚═╝   
`}</pre>
            <p className="text-xs text-white/70 font-mono mt-2 tracking-wide">FIRST x402 LOTTERY ON SOLANA VIA PAYAI</p>
          </div>

          <div className="text-center mb-4">
            <Badge className="text-sm px-4 py-1.5 border-white bg-white/10 text-white font-mono" data-testid="badge-live">
              <div className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse" />
              ■ SYSTEM ONLINE
            </Badge>
          </div>
          
          <div className="mb-4 border-4 border-white bg-black p-4">
            <div className="text-center">
              <div className="text-xs text-white mb-1 font-mono tracking-widest">╔═ CURRENT JACKPOT POOL ═╗</div>
              <div className="text-5xl sm:text-6xl lg:text-7xl font-bold tabular-nums tracking-tight text-white my-4">
                {isJackpotLoading ? (
                  <span className="opacity-50 animate-pulse">0.00</span>
                ) : (
                  <span data-testid="text-jackpot-amount">{totalPool.toFixed(2)}</span>
                )}
              </div>
              <div className="text-xl font-mono text-white mb-1">SOL</div>
              <div className="text-xs text-white font-mono tracking-widest">╚═══════════════════════╝</div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-4">
            <Button
              size="lg"
              className="text-base px-12 py-6 h-auto gap-3 font-semibold font-mono bg-white text-black hover:bg-white/90 border-2 border-white"
              disabled={enterMutation.isPending}
              onClick={handleEnterJackpot}
              data-testid="button-enter-jackpot"
            >
              {enterMutation.isPending ? "■ PROCESSING..." : "▸ ENTER JACKPOT"}
              <Badge variant="secondary" className="ml-2 px-3 py-0.5 text-xs font-bold bg-black text-white border border-white">0.05 SOL</Badge>
            </Button>
          </div>

          <div className="text-center">
            <p className="text-xs sm:text-sm text-white max-w-2xl mx-auto leading-relaxed font-mono border border-white/30 bg-white/5 p-3">
              {enterMutation.isPending 
                ? "> PROCESSING X402 PAYMENT PROTOCOL..."
                : "> ENTRY: 0.05 SOL • TOKEN-GATED • AUTO-DRAW: 15 MIN • PROVABLY FAIR"
              }
            </p>
          </div>
        </div>
      </section>

      {/* Stats Dashboard */}
      <section className="py-10 bg-black border-t-4 border-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 font-mono text-white text-sm">
            ═══════════════════ SYSTEM STATUS ═══════════════════
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center border-2 border-white bg-white/5 p-6">
              <div className="text-xs tracking-wide text-white mb-3 font-bold font-mono">[ TOTAL POOL ]</div>
              <div className="text-3xl font-bold tabular-nums mb-1 text-white" data-testid="text-total-pool">
                {isJackpotLoading ? (
                  <div className="h-9 bg-white/20 animate-pulse" />
                ) : (
                  `${totalPool.toFixed(2)}`
                )}
              </div>
              <div className="text-xs text-white font-medium font-mono">SOL</div>
            </div>

            <div className="text-center border-2 border-white bg-white/5 p-6">
              <div className="text-xs tracking-wide text-white mb-3 font-bold font-mono">[ ENTRIES ]</div>
              <div className="text-3xl font-bold tabular-nums mb-1 text-white" data-testid="text-total-entries">
                {isJackpotLoading ? (
                  <div className="h-9 bg-white/20 animate-pulse" />
                ) : (
                  entryCount
                )}
              </div>
              <div className="text-xs text-white font-medium font-mono">PARTICIPANTS</div>
            </div>

            <div className="text-center border-2 border-white bg-white/5 p-6">
              <div className="text-xs tracking-wide text-white mb-3 font-bold font-mono">[ WIN ODDS ]</div>
              <div className="text-3xl font-bold mb-1 text-white" data-testid="text-odds">
                {isJackpotLoading ? (
                  <div className="h-9 bg-white/20 animate-pulse" />
                ) : (
                  odds
                )}
              </div>
              <div className="text-xs text-white font-medium font-mono">CHANCE</div>
            </div>

            <div className="text-center border-2 border-white bg-white/5 p-6">
              <div className="text-xs tracking-wide text-white mb-3 font-bold font-mono">[ NEXT DRAW ]</div>
              <div className="text-3xl font-bold tabular-nums mb-1 text-white" data-testid="text-time-to-draw">
                {isJackpotLoading ? (
                  <div className="h-9 bg-white/20 animate-pulse" />
                ) : localTimeRemaining > 0 ? (
                  formatTimeRemaining(localTimeRemaining)
                ) : (
                  "Drawing..."
                )}
              </div>
              <div className="text-xs text-white font-medium font-mono">TIME LEFT</div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Entries Feed */}
      <section className="py-10 bg-black border-t-4 border-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <div className="font-mono text-white text-sm mb-4">
              ═══════════════════ RECENT ENTRIES ═══════════════════
            </div>
            <p className="text-xs text-white/70 font-mono">{"> Latest blockchain-verified jackpot entries"}</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {isEntriesLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="border-2 border-white/30 bg-white/5 p-4 animate-pulse">
                  <div className="h-4 bg-white/20 w-3/4 mb-2" />
                  <div className="h-3 bg-white/20 w-1/2" />
                </div>
              ))
            ) : recentEntries && recentEntries.length > 0 ? (
              recentEntries.slice(0, 6).map((entry: any, i: number) => (
                <div key={i} className="border-2 border-white bg-white/5 p-5 hover-elevate font-mono" data-testid={`card-entry-${i}`}>
                  <div className="flex items-center justify-between mb-3">
                    <code className="text-sm text-white font-semibold" data-testid={`text-wallet-${i}`}>
                      {entry.walletAddress?.slice(0, 6)}...{entry.walletAddress?.slice(-6)}
                    </code>
                  </div>
                  <div className="flex items-center justify-between text-xs text-white/70">
                    <span>{new Date(entry.timestamp).toLocaleTimeString()}</span>
                    <span className="font-semibold text-white">0.05 SOL</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-16 text-white font-mono border-2 border-white/30 bg-white/5">
                {"> NO ENTRIES YET • BE THE FIRST TO ENTER"}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Recent Winners */}
      <section className="py-10 bg-black border-t-4 border-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <div className="font-mono text-white text-sm mb-4">
              ═══════════════════ RECENT WINNERS ═══════════════════
            </div>
            <p className="text-xs text-white/70 font-mono">{"> Real payouts • Verified on Solana blockchain"}</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isWinnersLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="border-2 border-white/30 bg-white/5 p-6 animate-pulse">
                  <div className="h-6 bg-white/20 w-3/4 mb-3" />
                  <div className="h-4 bg-white/20 w-1/2 mb-2" />
                  <div className="h-3 bg-white/20 w-2/3" />
                </div>
              ))
            ) : recentWinners && recentWinners.length > 0 ? (
              recentWinners.slice(0, 3).map((winner: any, i: number) => (
                <div key={i} className="border-2 border-white bg-white/5 p-6 hover-elevate font-mono" data-testid={`card-winner-${i}`}>
                  <div className="flex items-center gap-2 mb-4">
                    <div className="text-white text-xl">▲</div>
                    <h4 className="font-semibold text-sm text-white">[ WINNER ]</h4>
                  </div>
                  <code className="text-sm font-mono font-semibold block mb-4 text-white" data-testid={`text-winner-wallet-${i}`}>
                    {winner.walletAddress?.slice(0, 8)}...{winner.walletAddress?.slice(-8)}
                  </code>
                  <div className="text-3xl font-bold mb-4 tabular-nums text-white" data-testid={`text-winner-amount-${i}`}>
                    {parseFloat(winner.amount).toFixed(2)} SOL
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="text-xs text-white/70">
                      {new Date(winner.timestamp).toLocaleDateString()}
                    </div>
                    <a
                      href={`https://solscan.io/tx/${winner.transactionSignature}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-white hover:underline font-medium"
                      data-testid={`link-explorer-${i}`}
                    >
                      VIEW TX →
                    </a>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-16 text-white font-mono border-2 border-white/30 bg-white/5">
                {"> NO WINNERS YET • BE THE FIRST"}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-6 bg-black border-t-4 border-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs text-white font-mono">
              {"> x402 payments powered by "}
              <a 
                href="https://x.com/PayAINetwork" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-white hover:underline font-bold"
                data-testid="link-payai-footer"
              >
                PAYAI Network
              </a>
            </p>
          </div>
        </div>
      </footer>

    </div>
  );
}
