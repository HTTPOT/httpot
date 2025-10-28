import { TrendingUp, Sparkles, Trophy, Clock, Users, Coins, CreditCard, Copy, Check, AlertCircle, Shield } from "lucide-react";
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

export default function Home() {
  const { toast } = useToast();
  const [showConfetti, setShowConfetti] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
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
      toast({
        title: "Entry Failed",
        description: error.message || "Failed to enter jackpot. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Draw winner mutation (admin function - in production would be automated)
  const drawWinnerMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/jackpot/draw", {});
    },
    onSuccess: (data: any) => {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 5000);
      
      // Safely extract winner data
      const winner = data?.winner || data;
      const walletAddress = winner?.walletAddress || 'Unknown';
      const amount = winner?.amount || '0';
      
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

            {/* Demo Mode Helper */}
            <div className="flex items-center justify-between p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
              <div className="flex items-center gap-2 text-sm">
                <Shield className="w-4 h-4 text-yellow-600" />
                <span className="text-yellow-600 font-medium">Demo Mode Active</span>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleDemoPayment}
                data-testid="button-demo-payment"
              >
                Generate Mock Signature
              </Button>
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

      {/* Winner celebration overlay with confetti */}
      {showConfetti && (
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
          <div className="fixed inset-0 pointer-events-none z-[101] flex items-center justify-center">
            <div className="bg-card border-4 border-primary rounded-lg p-12 shadow-2xl animate-bounce">
              <Trophy className="w-32 h-32 text-primary mx-auto" />
            </div>
          </div>
        </>
      )}

      <Navigation />

      {/* Cinematic Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        {/* Animated Gradient Mesh Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/40 via-indigo-900/30 to-cyan-900/40 animate-gradient" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-500/20 via-transparent to-transparent" />
        
        {/* Floating Accent Orbs */}
        <div className="absolute top-20 left-10 w-64 h-64 bg-purple-500/30 rounded-full blur-3xl opacity-50" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-cyan-500/30 rounded-full blur-3xl opacity-40" />
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-magenta-500/20 rounded-full blur-3xl opacity-30" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center z-10">
          {/* Live Badge with Pulse Glow */}
          <Badge className="mb-12 text-sm px-6 py-2 glass border-cyan-500/30 animate-pulse-glow" data-testid="badge-live">
            <div className="w-2.5 h-2.5 bg-cyan-400 rounded-full mr-3 animate-pulse" />
            <span className="text-cyan-100 font-medium tracking-wide">LIVE NOW</span>
          </Badge>
          
          {/* Massive Jackpot Amount with Glow */}
          <div className="mb-6 animate-count-up">
            <h1 className="text-8xl sm:text-9xl lg:text-[12rem] font-black mb-4 tabular-nums tracking-tight leading-none"
                style={{ 
                  background: 'linear-gradient(135deg, #fff 0%, #a78bfa 50%, #06b6d4 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  letterSpacing: '-0.02em'
                }}>
              {isJackpotLoading ? (
                <span className="opacity-50">0.00</span>
              ) : (
                <span data-testid="text-jackpot-amount" className="drop-shadow-2xl">{totalPool.toFixed(2)}</span>
              )}
            </h1>
            <div className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-widest text-cyan-300/90 uppercase">
              SOL
            </div>
          </div>
          
          <p className="text-xl sm:text-2xl text-foreground/70 mb-12 font-light tracking-wide">
            CURRENT JACKPOT POOL
          </p>

          {/* Premium CTA with Glow Effect */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
            <Button
              size="lg"
              className="text-xl px-12 py-8 h-auto gap-3 glow-effect hover:scale-105 transition-all duration-200 font-bold tracking-wide border-2 border-primary/50"
              disabled={enterMutation.isPending}
              onClick={handleEnterJackpot}
              data-testid="button-enter-jackpot"
            >
              <Trophy className="w-6 h-6" />
              {enterMutation.isPending ? "PROCESSING..." : "ENTER JACKPOT"}
              <Badge variant="secondary" className="ml-2 px-3 py-1 text-base font-bold">0.01 SOL</Badge>
            </Button>
            
            {/* Admin button for testing */}
            {entryCount > 0 && (
              <Button
                size="lg"
                variant="outline"
                className="text-xl px-10 py-8 h-auto gap-2 glass border-white/20 hover:border-cyan-400/50 hover:scale-105 transition-all duration-200 font-bold tracking-wide"
                disabled={drawWinnerMutation.isPending}
                onClick={() => drawWinnerMutation.mutate()}
                data-testid="button-draw-winner"
              >
                {drawWinnerMutation.isPending ? "DRAWING..." : "DRAW WINNER (TEST)"}
              </Button>
            )}
          </div>

          {/* Glassmorphism Info Ticker */}
          <div className="max-w-2xl mx-auto glass rounded-2xl px-8 py-5 border-white/10">
            <p className="text-sm sm:text-base text-foreground/80 font-medium tracking-wide">
              {enterMutation.isPending ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
                  Processing x402 payment...
                </span>
              ) : (
                "⚡ Instant blockchain payment • 🎲 Provably fair • ⏰ Auto-draw every 15 minutes"
              )}
            </p>
          </div>
        </div>
      </section>

      {/* Enhanced Stats Dashboard */}
      <section className="py-24 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-card/20 to-background" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-black mb-4 tracking-tight">Live Statistics</h2>
            <p className="text-lg text-muted-foreground">Real-time jackpot metrics updated every 5 seconds</p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Total Pool Card */}
            <Card className="p-8 text-center hover-elevate border-2 border-purple-500/20 hover:border-purple-500/40 transition-all duration-300 group relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative">
                <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-purple-500/20 to-purple-600/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Coins className="w-8 h-8 text-purple-400" />
                </div>
                <div className="text-5xl font-black tabular-nums mb-3 bg-gradient-to-br from-purple-300 to-purple-500 bg-clip-text text-transparent" data-testid="text-total-pool">
                  {isJackpotLoading ? (
                    <div className="h-14 bg-muted rounded animate-pulse" />
                  ) : (
                    `${totalPool.toFixed(2)}`
                  )}
                </div>
                <div className="text-sm text-muted-foreground font-semibold tracking-wider uppercase">Total Pool (SOL)</div>
              </div>
            </Card>

            {/* Total Entries Card */}
            <Card className="p-8 text-center hover-elevate border-2 border-cyan-500/20 hover:border-cyan-500/40 transition-all duration-300 group relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative">
                <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-cyan-600/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Users className="w-8 h-8 text-cyan-400" />
                </div>
                <div className="text-5xl font-black tabular-nums mb-3 bg-gradient-to-br from-cyan-300 to-cyan-500 bg-clip-text text-transparent" data-testid="text-total-entries">
                  {isJackpotLoading ? (
                    <div className="h-14 bg-muted rounded animate-pulse" />
                  ) : (
                    entryCount
                  )}
                </div>
                <div className="text-sm text-muted-foreground font-semibold tracking-wider uppercase">Total Entries</div>
              </div>
            </Card>

            {/* Odds Card */}
            <Card className="p-8 text-center hover-elevate border-2 border-magenta-500/20 hover:border-magenta-500/40 transition-all duration-300 group relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-magenta-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative">
                <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-magenta-500/20 to-magenta-600/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <TrendingUp className="w-8 h-8 text-magenta-400" />
                </div>
                <div className="text-5xl font-black mb-3 bg-gradient-to-br from-magenta-300 to-magenta-500 bg-clip-text text-transparent" data-testid="text-odds">
                  {isJackpotLoading ? (
                    <div className="h-14 bg-muted rounded animate-pulse" />
                  ) : (
                    odds
                  )}
                </div>
                <div className="text-sm text-muted-foreground font-semibold tracking-wider uppercase">Odds to Win</div>
              </div>
            </Card>

            {/* Countdown Card */}
            <Card className="p-8 text-center hover-elevate border-2 border-amber-500/20 hover:border-amber-500/40 transition-all duration-300 group relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative">
                <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-amber-500/20 to-amber-600/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Clock className="w-8 h-8 text-amber-400" />
                </div>
                <div className="text-5xl font-black tabular-nums mb-3 bg-gradient-to-br from-amber-300 to-amber-500 bg-clip-text text-transparent" data-testid="text-time-to-draw">
                  {isJackpotLoading ? (
                    <div className="h-14 bg-muted rounded animate-pulse" />
                  ) : timeRemaining > 0 ? (
                    formatTimeRemaining(timeRemaining)
                  ) : (
                    "Drawing..."
                  )}
                </div>
                <div className="text-sm text-muted-foreground font-semibold tracking-wider uppercase">Next Auto-Draw</div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Live Entries Feed */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-purple-950/10 to-background" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-black mb-4 tracking-tight">Recent Entries</h2>
            <p className="text-lg text-muted-foreground">Latest blockchain-verified jackpot participants</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isEntriesLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <Card key={i} className="p-6 animate-pulse">
                  <div className="h-5 bg-muted rounded w-3/4 mb-3" />
                  <div className="h-4 bg-muted rounded w-1/2" />
                </Card>
              ))
            ) : recentEntries && recentEntries.length > 0 ? (
              recentEntries.slice(0, 6).map((entry: any, i: number) => (
                <Card key={i} className="p-6 glass border-cyan-500/20 hover:border-cyan-500/40 hover-elevate transition-all duration-300 group" data-testid={`card-entry-${i}`}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500/20 to-cyan-600/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Sparkles className="w-6 h-6 text-cyan-400" />
                    </div>
                    <div className="flex-1">
                      <code className="text-base font-mono font-semibold text-cyan-100 block" data-testid={`text-wallet-${i}`}>
                        {entry.walletAddress?.slice(0, 6)}...{entry.walletAddress?.slice(-4)}
                      </code>
                      <div className="text-xs text-muted-foreground mt-1">
                        {new Date(entry.timestamp).toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary" className="text-xs font-semibold">Entry #{i + 1}</Badge>
                    <span className="text-sm font-bold text-cyan-400 tabular-nums">0.01 SOL</span>
                  </div>
                </Card>
              ))
            ) : (
              <div className="col-span-full glass rounded-2xl p-16 text-center">
                <Sparkles className="w-16 h-16 mx-auto mb-6 text-muted-foreground/50" />
                <p className="text-xl font-semibold text-muted-foreground">No entries yet</p>
                <p className="text-muted-foreground/70 mt-2">Be the first to enter the jackpot!</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Recent Winners */}
      <section className="py-24 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-amber-950/10 to-background" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-black mb-4 tracking-tight">Recent Winners</h2>
            <p className="text-lg text-muted-foreground">Real payouts, instantly verified on Solana blockchain</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isWinnersLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <Card key={i} className="p-8 animate-pulse">
                  <div className="h-6 bg-muted rounded w-3/4 mb-4" />
                  <div className="h-5 bg-muted rounded w-1/2 mb-3" />
                  <div className="h-4 bg-muted rounded w-2/3" />
                </Card>
              ))
            ) : recentWinners && recentWinners.length > 0 ? (
              recentWinners.slice(0, 3).map((winner: any, i: number) => (
                <Card key={i} className="p-8 glass border-amber-500/20 hover:border-amber-500/40 hover-elevate transition-all duration-300 group relative overflow-hidden" data-testid={`card-winner-${i}`}>
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-amber-500/10 to-transparent rounded-full blur-2xl" />
                  
                  <div className="relative">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500/30 to-amber-600/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Trophy className="w-7 h-7 text-amber-400" />
                      </div>
                      <div>
                        <h4 className="font-black text-xl text-amber-300 uppercase tracking-wide">Winner</h4>
                        <div className="text-xs text-muted-foreground">
                          {new Date(winner.timestamp).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    
                    <code className="text-lg font-mono font-bold block mb-4 text-foreground/90" data-testid={`text-winner-wallet-${i}`}>
                      {winner.walletAddress?.slice(0, 8)}...{winner.walletAddress?.slice(-8)}
                    </code>
                    
                    <div className="text-4xl font-black mb-6 tabular-nums bg-gradient-to-br from-amber-300 to-amber-500 bg-clip-text text-transparent" data-testid={`text-winner-amount-${i}`}>
                      {parseFloat(winner.amount).toFixed(2)} SOL
                    </div>
                    
                    <a
                      href={`https://solscan.io/tx/${winner.transactionSignature}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm font-semibold text-amber-400 hover:text-amber-300 transition-colors group/link"
                      data-testid={`link-explorer-${i}`}
                    >
                      <Shield className="w-4 h-4" />
                      <span>View on Solscan</span>
                      <span className="group-hover/link:translate-x-1 transition-transform">→</span>
                    </a>
                  </div>
                </Card>
              ))
            ) : (
              <div className="col-span-full glass rounded-2xl p-16 text-center">
                <Trophy className="w-16 h-16 mx-auto mb-6 text-muted-foreground/50" />
                <p className="text-xl font-semibold text-muted-foreground">No winners yet</p>
                <p className="text-muted-foreground/70 mt-2">Be the first to win the jackpot!</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-purple-950/5 to-background" />
        
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-black mb-4 tracking-tight">Frequently Asked Questions</h2>
            <p className="text-lg text-muted-foreground">Everything you need to know about x402 Jackpot</p>
          </div>
          
          <Accordion type="single" collapsible className="space-y-4">
            <AccordionItem value="item-1" className="glass border-purple-500/20 rounded-xl px-6 hover:border-purple-500/30 transition-colors">
              <AccordionTrigger className="hover:no-underline font-semibold" data-testid="accordion-how-winner">
                How is the winner chosen?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed">
                The winner is selected using Solana's blockhash for provably fair randomness. Each entry has an equal chance of winning, and the selection process is completely transparent and verifiable on the blockchain.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-2" className="glass border-cyan-500/20 rounded-xl px-6 hover:border-cyan-500/30 transition-colors">
              <AccordionTrigger className="hover:no-underline font-semibold" data-testid="accordion-payment">
                What is x402 payment?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed">
                x402 is an HTTP-based payment protocol built on Solana for instant micropayments. When you click "Enter Jackpot", your 0.01 SOL payment is processed directly via the Solana blockchain without needing to connect a wallet first. All transactions are verifiable on Solscan.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-3" className="glass border-amber-500/20 rounded-xl px-6 hover:border-amber-500/30 transition-colors">
              <AccordionTrigger className="hover:no-underline font-semibold" data-testid="accordion-payout">
                When will the winner be paid?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed">
                Winners are paid automatically and instantly when the draw occurs. The entire prize pool is transferred directly via Solana blockchain with sub-second finality and minimal fees.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-4" className="glass border-magenta-500/20 rounded-xl px-6 hover:border-magenta-500/30 transition-colors">
              <AccordionTrigger className="hover:no-underline font-semibold" data-testid="accordion-odds">
                What are my odds of winning?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed">
                Your odds are simply 1 divided by the total number of entries. For example, if there are 100 entries, your odds are 1 in 100. The more entries, the bigger the pool, but the lower the individual odds.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      {/* Enhanced Footer with Trust Signals */}
      <footer className="py-16 border-t border-border/50 relative">
        <div className="absolute inset-0 bg-gradient-to-t from-card/30 to-transparent" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Trust Badge Section */}
          <div className="glass rounded-2xl p-8 mb-12 border-purple-500/20">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500/30 to-cyan-500/30 rounded-2xl flex items-center justify-center">
                  <Shield className="w-8 h-8 text-cyan-400" />
                </div>
                <div>
                  <h4 className="font-black text-xl mb-1">Verified on Solana</h4>
                  <p className="text-sm text-muted-foreground">All transactions publicly auditable</p>
                </div>
              </div>
              <div className="flex gap-3">
                <a
                  href="https://solscan.io/account/DLiciyuupw23xrtkDhLGXu3GUWjn3C3kQoJsHBe4CiDR"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass border-cyan-500/30 hover:border-cyan-500/50 px-6 py-3 rounded-xl text-sm font-semibold transition-colors inline-flex items-center gap-2"
                  data-testid="link-pool-address"
                >
                  <Shield className="w-4 h-4 text-cyan-400" />
                  View Pool Address
                </a>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500/30 via-cyan-500/30 to-magenta-500/30 rounded-xl flex items-center justify-center">
                  <Sparkles className="w-7 h-7 text-white" />
                </div>
                <span className="font-black text-2xl tracking-tight">x402 Jackpot</span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                A provably fair lottery built on Solana blockchain with instant x402 payments. Every transaction is verifiable, every draw is transparent, every winner is real.
              </p>
              <Badge variant="secondary" className="gap-2 px-3 py-1.5 font-semibold" data-testid="badge-solana-devnet">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                Running on Solana Devnet
              </Badge>
            </div>

            <div>
              <h5 className="font-black text-sm uppercase tracking-wider mb-4 text-cyan-400">Transparency</h5>
              <ul className="space-y-3 text-sm">
                <li>
                  <a href="#" className="text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2 group" data-testid="link-provably-fair">
                    <Shield className="w-4 h-4 text-cyan-400/70 group-hover:text-cyan-400 transition-colors" />
                    Provably Fair System
                  </a>
                </li>
                <li>
                  <a href="https://solscan.io" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2 group" data-testid="link-solscan">
                    <AlertCircle className="w-4 h-4 text-cyan-400/70 group-hover:text-cyan-400 transition-colors" />
                    View on Solscan
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h5 className="font-black text-sm uppercase tracking-wider mb-4 text-purple-400">Resources</h5>
              <ul className="space-y-3 text-sm">
                <li>
                  <Link href="/how-it-works">
                    <div className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer" data-testid="link-how-it-works">
                      How It Works
                    </div>
                  </Link>
                </li>
                <li>
                  <a href="#" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-terms">
                    Terms of Service
                  </a>
                </li>
                <li>
                  <a href="#" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-responsible-gaming">
                    Responsible Gaming
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-border/30 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              © 2025 x402 Jackpot • Powered by Solana
            </p>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Built for</span>
              <Badge variant="secondary" className="gap-1.5 px-2.5 py-1 text-xs font-bold">
                <span className="text-cyan-400">⚡</span>
                Transparency & Fairness
              </Badge>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
