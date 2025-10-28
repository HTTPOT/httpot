import { TrendingUp, Sparkles, Trophy, Clock, Users, Coins, CreditCard, Copy, Check, AlertCircle, Shield, XCircle, Info, Lock } from "lucide-react";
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
import { useState } from "react";
import { Navigation } from "@/components/navigation";
import { Link } from "wouter";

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
  const [showConfetti, setShowConfetti] = useState(false);
  const [winnerData, setWinnerData] = useState<WinnerData | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [errorDetails, setErrorDetails] = useState<ErrorDetails | null>(null);
  const [paymentDetails, setPaymentDetails] = useState<PaymentDetails | null>(null);
  const [transactionSignature, setTransactionSignature] = useState("");
  const [copied, setCopied] = useState(false);

  // Fetch current jackpot data
  const { data: jackpotData, isLoading: isJackpotLoading } = useQuery<JackpotData>({
    queryKey: ["/api/jackpot/current"],
    refetchInterval: 5000, // Refresh every 5 seconds
  });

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
        amount: "0.01",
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
  const timeRemaining = jackpotData?.timeRemaining || 0;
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
    <div className="min-h-screen bg-background">
      {/* x402 Payment Modal */}
      <Dialog open={showPaymentModal} onOpenChange={setShowPaymentModal}>
        <DialogContent className="sm:max-w-[550px]" data-testid="dialog-payment">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-primary" />
              402 Payment Required
            </DialogTitle>
            <DialogDescription>
              Send 0.01 SOL to the jackpot pool address to enter
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Payment Details */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="jackpot-address" className="text-sm font-medium">
                  Jackpot Pool Address
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="jackpot-address"
                    value={paymentDetails?.address || ""}
                    readOnly
                    className="font-mono text-sm"
                    data-testid="input-jackpot-address"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={handleCopyAddress}
                    data-testid="button-copy-address"
                  >
                    {copied ? (
                      <Check className="w-4 h-4 text-green-500" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Amount</Label>
                  <div className="px-3 py-2 bg-muted rounded-md font-mono text-sm" data-testid="text-payment-amount">
                    {paymentDetails?.amount} {paymentDetails?.currency}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Network</Label>
                  <div className="px-3 py-2 bg-muted rounded-md text-sm" data-testid="text-payment-network">
                    {paymentDetails?.network}
                  </div>
                </div>
              </div>
            </div>

            {/* Instructions */}
            <div className="bg-muted/50 rounded-lg p-4 space-y-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                <div className="space-y-1 text-sm">
                  <p className="font-medium">Payment Instructions:</p>
                  <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                    <li>Send exactly 0.01 SOL to the address above</li>
                    <li>Wait for transaction confirmation</li>
                    <li>Paste the transaction signature below</li>
                    <li>Click Submit to complete entry</li>
                  </ol>
                </div>
              </div>
            </div>

            {/* Transaction Signature Input */}
            <div className="space-y-2">
              <Label htmlFor="tx-signature" className="text-sm font-medium">
                Transaction Signature
              </Label>
              <Input
                id="tx-signature"
                placeholder="Enter Solana transaction signature"
                value={transactionSignature}
                onChange={(e) => setTransactionSignature(e.target.value)}
                className="font-mono text-sm"
                data-testid="input-transaction-signature"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowPaymentModal(false)}
              data-testid="button-cancel-payment"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmitPayment}
              disabled={!transactionSignature.trim() || enterMutation.isPending}
              data-testid="button-submit-payment"
            >
              {enterMutation.isPending ? "Verifying..." : "Submit Payment"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Error Dialog with Better Explanations */}
      <Dialog open={showErrorDialog} onOpenChange={setShowErrorDialog}>
        <DialogContent className="sm:max-w-[600px]" data-testid="dialog-error">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <XCircle className="w-5 h-5 text-destructive" />
              {errorDetails?.error || "Entry Failed"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Main Error Message */}
            <Card className="p-4 border-destructive/20 bg-destructive/5">
              <div className="flex gap-3">
                <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                <div className="space-y-2 flex-1">
                  <p className="text-sm font-medium">{errorDetails?.message}</p>
                </div>
              </div>
            </Card>

            {/* Token Balance Details (if token error) */}
            {errorDetails?.required !== undefined && (
              <Card className="p-4 border-primary/20 bg-primary/5">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-primary" />
                    <p className="text-sm font-semibold text-primary">Token Requirement</p>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Required Balance:</span>
                      <span className="font-mono font-semibold">{errorDetails.required.toLocaleString()} tokens</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Your Balance:</span>
                      <span className="font-mono font-semibold">{errorDetails.current?.toLocaleString() || '0'} tokens</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Shortfall:</span>
                      <span className="font-mono font-semibold text-destructive">
                        {((errorDetails.required || 0) - (errorDetails.current || 0)).toLocaleString()} tokens
                      </span>
                    </div>
                  </div>
                  {errorDetails.tokenMint && (
                    <div className="pt-2 border-t border-border">
                      <p className="text-xs text-muted-foreground mb-1">Token Mint Address:</p>
                      <code className="text-xs bg-background px-2 py-1 rounded block break-all font-mono">
                        {errorDetails.tokenMint}
                      </code>
                    </div>
                  )}
                </div>
              </Card>
            )}

            {/* Helpful Hint */}
            {errorDetails?.hint && (
              <Card className="p-4 border-chart-2/20 bg-chart-2/5">
                <div className="flex gap-3">
                  <Info className="w-5 h-5 text-chart-2 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-chart-2 mb-1">How to Fix</p>
                    <p className="text-sm text-muted-foreground">{errorDetails.hint}</p>
                  </div>
                </div>
              </Card>
            )}

            {/* Common Solutions */}
            <div className="bg-muted/50 rounded-lg p-4">
              <p className="text-sm font-medium mb-2">Common Solutions:</p>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {errorDetails?.error?.includes("Transaction not found") && (
                  <>
                    <li className="flex gap-2">
                      <span className="text-primary">•</span>
                      <span>Wait a few seconds for the transaction to confirm on the blockchain</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="text-primary">•</span>
                      <span>Check that you copied the complete transaction signature</span>
                    </li>
                  </>
                )}
                {errorDetails?.error?.includes("Transaction already used") && (
                  <>
                    <li className="flex gap-2">
                      <span className="text-primary">•</span>
                      <span>This transaction has already been used for an entry</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="text-primary">•</span>
                      <span>Send a new payment of 0.01 SOL to enter again</span>
                    </li>
                  </>
                )}
                {errorDetails?.error?.includes("Wrapped SOL") && (
                  <>
                    <li className="flex gap-2">
                      <span className="text-primary">•</span>
                      <span>Open your wallet and find "wSOL" in your token list</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="text-primary">•</span>
                      <span>Click on wSOL → Manage → Unwrap to convert to native SOL</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="text-primary">•</span>
                      <span>Then send native SOL (not from your wSOL token account)</span>
                    </li>
                  </>
                )}
                {errorDetails?.error?.includes("No valid transfer") && (
                  <>
                    <li className="flex gap-2">
                      <span className="text-primary">•</span>
                      <span>Ensure you sent exactly 0.01 SOL (not more, not less)</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="text-primary">•</span>
                      <span>Verify the payment was sent to the correct jackpot address</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="text-primary">•</span>
                      <span>Make sure you sent native SOL, not wrapped SOL or other tokens</span>
                    </li>
                  </>
                )}
                {errorDetails?.required !== undefined && (
                  <>
                    <li className="flex gap-2">
                      <span className="text-primary">•</span>
                      <span>You need to acquire more tokens to meet the minimum balance requirement</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="text-primary">•</span>
                      <span>Check that you're using the correct wallet that holds the tokens</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="text-primary">•</span>
                      <span>Visit <Link href="/how-it-works" className="text-primary hover:underline">How It Works</Link> to learn more about token requirements</span>
                    </li>
                  </>
                )}
              </ul>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowErrorDialog(false)}
              data-testid="button-close-error"
            >
              Close
            </Button>
            <Button
              onClick={() => {
                setShowErrorDialog(false);
                handleEnterJackpot();
              }}
              data-testid="button-try-again"
            >
              Try Again
            </Button>
          </DialogFooter>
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
            <Card className="bg-card border-4 border-primary shadow-2xl animate-bounce max-w-md w-full" data-testid="card-winner-celebration">
              <div className="p-8 text-center space-y-4">
                <Trophy className="w-24 h-24 text-primary mx-auto" />
                <div>
                  <h2 className="text-3xl font-black mb-2 text-primary">Winner!</h2>
                  <p className="text-sm text-muted-foreground mb-4">Congratulations to the lucky winner</p>
                </div>
                <div className="bg-muted/50 rounded-lg p-4 space-y-3">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Winner Address</p>
                    <code className="text-lg font-mono font-bold" data-testid="text-winner-address">
                      {winnerData.walletAddress.slice(0, 8)}...{winnerData.walletAddress.slice(-8)}
                    </code>
                  </div>
                  <div className="border-t border-border pt-3">
                    <p className="text-xs text-muted-foreground mb-1">Prize Amount</p>
                    <div className="text-4xl font-black tabular-nums text-primary" data-testid="text-winner-amount">
                      {parseFloat(winnerData.amount).toFixed(2)} SOL
                    </div>
                  </div>
                </div>
                <Badge variant="secondary" className="text-xs px-3 py-1">
                  <Sparkles className="w-3 h-3 mr-1" />
                  Blockchain Verified
                </Badge>
              </div>
            </Card>
          </div>
        </>
      )}

      <Navigation />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-chart-2/10 to-chart-3/10" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent" />
        
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Badge className="mb-8 text-sm px-4 py-1.5" variant="secondary" data-testid="badge-live">
            <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse" />
            Live Now
          </Badge>
          
          <h2 className="text-7xl sm:text-8xl lg:text-9xl font-black mb-4 tabular-nums bg-gradient-to-br from-foreground via-foreground to-foreground/60 bg-clip-text text-transparent">
            {isJackpotLoading ? (
              <span className="opacity-50">0.00 SOL</span>
            ) : (
              <span data-testid="text-jackpot-amount">{totalPool.toFixed(2)} SOL</span>
            )}
          </h2>
          
          <p className="text-lg sm:text-xl text-muted-foreground mb-10">
            Current Jackpot Pool
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-8">
            <Button
              size="lg"
              className="text-lg px-10 py-7 h-auto gap-3 shadow-lg hover:shadow-xl transition-all"
              disabled={enterMutation.isPending}
              onClick={handleEnterJackpot}
              data-testid="button-enter-jackpot"
            >
              <Trophy className="w-5 h-5" />
              {enterMutation.isPending ? "Processing..." : "Enter Jackpot"}
              <Badge variant="secondary" className="ml-1 px-2.5">0.01 SOL</Badge>
            </Button>
          </div>

          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            {enterMutation.isPending ? (
              "Processing your x402 payment..."
            ) : (
              "Instant blockchain payment • Provably fair • Auto-draw every 15 minutes"
            )}
          </p>
        </div>
      </section>

      {/* Stats Dashboard */}
      <section className="py-12 bg-card/30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-6 text-center hover-elevate">
              <Coins className="w-8 h-8 mx-auto mb-4 text-primary" />
              <div className="text-4xl font-bold tabular-nums mb-2" data-testid="text-total-pool">
                {isJackpotLoading ? (
                  <div className="h-10 bg-muted rounded animate-pulse" />
                ) : (
                  `${totalPool.toFixed(2)}`
                )}
              </div>
              <div className="text-sm text-muted-foreground">Total Pool (SOL)</div>
            </Card>

            <Card className="p-6 text-center hover-elevate">
              <Users className="w-8 h-8 mx-auto mb-4 text-chart-2" />
              <div className="text-4xl font-bold tabular-nums mb-2" data-testid="text-total-entries">
                {isJackpotLoading ? (
                  <div className="h-10 bg-muted rounded animate-pulse" />
                ) : (
                  entryCount
                )}
              </div>
              <div className="text-sm text-muted-foreground">Total Entries</div>
            </Card>

            <Card className="p-6 text-center hover-elevate">
              <TrendingUp className="w-8 h-8 mx-auto mb-4 text-chart-3" />
              <div className="text-4xl font-bold mb-2" data-testid="text-odds">
                {isJackpotLoading ? (
                  <div className="h-10 bg-muted rounded animate-pulse" />
                ) : (
                  odds
                )}
              </div>
              <div className="text-sm text-muted-foreground">Odds to Win</div>
            </Card>

            <Card className="p-6 text-center hover-elevate">
              <Clock className="w-8 h-8 mx-auto mb-4 text-chart-4" />
              <div className="text-4xl font-bold tabular-nums mb-2" data-testid="text-time-to-draw">
                {isJackpotLoading ? (
                  <div className="h-10 bg-muted rounded animate-pulse" />
                ) : timeRemaining > 0 ? (
                  formatTimeRemaining(timeRemaining)
                ) : (
                  "Drawing..."
                )}
              </div>
              <div className="text-sm text-muted-foreground">Next Auto-Draw</div>
            </Card>
          </div>
        </div>
      </section>

      {/* Live Entries Feed */}
      <section className="py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h3 className="text-3xl font-bold mb-2">Recent Entries</h3>
            <p className="text-muted-foreground">Latest blockchain-verified jackpot entries</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {isEntriesLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <Card key={i} className="p-4 animate-pulse">
                  <div className="h-4 bg-muted rounded w-3/4 mb-2" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                </Card>
              ))
            ) : recentEntries && recentEntries.length > 0 ? (
              recentEntries.slice(0, 6).map((entry: any, i: number) => (
                <Card key={i} className="p-4 backdrop-blur-sm bg-card/50 hover-elevate" data-testid={`card-entry-${i}`}>
                  <div className="flex items-center justify-between mb-2">
                    <code className="text-sm font-mono text-foreground" data-testid={`text-wallet-${i}`}>
                      {entry.walletAddress?.slice(0, 4)}...{entry.walletAddress?.slice(-4)}
                    </code>
                    <Badge variant="secondary" className="text-xs">Entry #{i + 1}</Badge>
                  </div>
                  <div className="text-xs text-muted-foreground flex items-center gap-2">
                    <span>{new Date(entry.timestamp).toLocaleTimeString()}</span>
                    <span>•</span>
                    <span>0.01 SOL</span>
                  </div>
                </Card>
              ))
            ) : (
              <div className="col-span-full text-center py-12 text-muted-foreground">
                No entries yet. Be the first to enter!
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Recent Winners */}
      <section className="py-12 bg-card/30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h3 className="text-3xl font-bold mb-2">Recent Winners</h3>
            <p className="text-muted-foreground">Real payouts, verified on Solana</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isWinnersLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <Card key={i} className="p-6 animate-pulse">
                  <div className="h-6 bg-muted rounded w-3/4 mb-3" />
                  <div className="h-4 bg-muted rounded w-1/2 mb-2" />
                  <div className="h-3 bg-muted rounded w-2/3" />
                </Card>
              ))
            ) : recentWinners && recentWinners.length > 0 ? (
              recentWinners.slice(0, 3).map((winner: any, i: number) => (
                <Card key={i} className="p-6 hover-elevate" data-testid={`card-winner-${i}`}>
                  <div className="flex items-center gap-2 mb-4">
                    <Trophy className="w-6 h-6 text-chart-4" />
                    <h4 className="font-bold text-lg">Winner</h4>
                  </div>
                  <code className="text-sm font-mono block mb-3" data-testid={`text-winner-wallet-${i}`}>
                    {winner.walletAddress?.slice(0, 6)}...{winner.walletAddress?.slice(-6)}
                  </code>
                  <div className="text-2xl font-bold mb-3 tabular-nums text-primary" data-testid={`text-winner-amount-${i}`}>
                    {parseFloat(winner.amount).toFixed(2)} SOL
                  </div>
                  <div className="text-xs text-muted-foreground mb-3">
                    {new Date(winner.timestamp).toLocaleDateString()}
                  </div>
                  <a
                    href={`https://solscan.io/tx/${winner.transactionSignature}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline"
                    data-testid={`link-explorer-${i}`}
                  >
                    View on Solscan →
                  </a>
                </Card>
              ))
            ) : (
              <div className="col-span-full text-center py-12 text-muted-foreground">
                No winners yet. Be the first!
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h3 className="text-3xl font-bold mb-2">Frequently Asked Questions</h3>
            <p className="text-muted-foreground">Everything you need to know</p>
          </div>
          
          <Accordion type="single" collapsible className="space-y-4">
            <AccordionItem value="item-1" className="bg-card border rounded-md px-6">
              <AccordionTrigger className="hover:no-underline" data-testid="accordion-how-winner">
                How is the winner chosen?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                The winner is selected using Solana's blockhash for provably fair randomness. Each entry has an equal chance of winning, and the selection process is completely transparent and verifiable on the blockchain.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-2" className="bg-card border rounded-md px-6">
              <AccordionTrigger className="hover:no-underline" data-testid="accordion-payment">
                What is x402 payment?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                x402 is an HTTP-based payment protocol built on Solana for instant micropayments. When you click "Enter Jackpot", your 0.01 SOL payment is processed directly via the Solana blockchain without needing to connect a wallet first. All transactions are verifiable on Solscan.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-3" className="bg-card border rounded-md px-6">
              <AccordionTrigger className="hover:no-underline" data-testid="accordion-payout">
                When will the winner be paid?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Winners are paid automatically and instantly when the draw occurs. The entire prize pool is transferred directly via Solana blockchain with sub-second finality and minimal fees.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-4" className="bg-card border rounded-md px-6">
              <AccordionTrigger className="hover:no-underline" data-testid="accordion-odds">
                What are my odds of winning?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Your odds are simply 1 divided by the total number of entries. For example, if there are 100 entries, your odds are 1 in 100. The more entries, the bigger the pool, but the lower the individual odds.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t bg-card/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-primary via-chart-2 to-chart-3 rounded-md flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-lg">x402 Jackpot</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Provably fair lottery on Solana blockchain
              </p>
            </div>

            <div>
              <h5 className="font-semibold mb-3">Transparency</h5>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <a href="#" className="hover:text-foreground transition-colors flex items-center gap-2" data-testid="link-provably-fair">
                    <Shield className="w-4 h-4" />
                    Provably Fair
                  </a>
                </li>
                <li>
                  <a href="https://solscan.io" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors" data-testid="link-solscan">
                    View on Solscan
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h5 className="font-semibold mb-3">Resources</h5>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="/how-it-works">
                    <div className="hover:text-foreground transition-colors cursor-pointer" data-testid="link-how-it-works">
                      How It Works
                    </div>
                  </Link>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition-colors" data-testid="link-terms">
                    Terms of Service
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition-colors" data-testid="link-responsible-gaming">
                    Responsible Gaming
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t text-center text-sm text-muted-foreground">
            <p>Powered by Solana • Built for transparency and fairness</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
