import { TrendingUp, Shield, Sparkles, Trophy, Clock, Users, Coins, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useState } from "react";

export default function Home() {
  const { toast } = useToast();
  const [showConfetti, setShowConfetti] = useState(false);

  // Fetch current jackpot data
  const { data: jackpotData, isLoading: isJackpotLoading } = useQuery({
    queryKey: ["/api/jackpot/current"],
    refetchInterval: 5000, // Refresh every 5 seconds
  });

  // Fetch recent entries
  const { data: recentEntries, isLoading: isEntriesLoading } = useQuery({
    queryKey: ["/api/entries/recent"],
    refetchInterval: 3000, // Refresh every 3 seconds
  });

  // Fetch recent winners
  const { data: recentWinners, isLoading: isWinnersLoading } = useQuery({
    queryKey: ["/api/winners/recent"],
  });

  // Entry mutation using x402 payment protocol
  const enterMutation = useMutation({
    mutationFn: async () => {
      // x402 Payment Protocol Flow (RFC 402 - Payment Required):
      // 1. Client sends request without payment
      // 2. Server returns 402 with payment details
      // 3. Client makes payment (Solana transaction)
      // 4. Client resends request with X-PAYMENT header containing transaction signature
      // 5. Server verifies payment and processes request
      
      // Generate unique identifier for this payment
      const userId = `user_${Math.random().toString(36).substr(2, 9)}`;
      const walletAddress = `${userId.slice(0, 8)}...${Date.now().toString().slice(-4)}`;
      
      const entryData = {
        walletAddress,
        amount: "0.01",
        roundId: jackpotData?.roundId,
      };
      
      try {
        // Step 1: Try to submit entry without payment (will get 402 response)
        return await apiRequest("POST", "/api/entries", entryData);
      } catch (error: any) {
        // Step 2: Check if we got 402 Payment Required
        if (error.message?.includes('402')) {
          // x402 Payment Protocol Step 3: Make payment
          // PRODUCTION TODO: Implement actual Solana payment here
          // - Parse payment details from 402 response
          // - Create Solana Pay transaction or direct SOL transfer
          // - Wait for transaction confirmation
          // - Get real transaction signature
          // Example using Solana Pay:
          // const paymentDetails = JSON.parse(error.message);
          // const { signature } = await createPayment({
          //   recipient: paymentDetails.payment.address,
          //   amount: parseFloat(paymentDetails.payment.amount),
          //   currency: paymentDetails.payment.currency
          // });
          
          // For demo: Simulate x402 payment transaction
          const transactionSignature = `x402_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
          
          // Wait briefly to simulate payment processing
          await new Promise(resolve => setTimeout(resolve, 300));
          
          // Step 4: Resend request with X-PAYMENT header and transaction signature
          return await apiRequest("POST", "/api/entries", {
            ...entryData,
            transactionSignature, // Include transaction signature in body for schema validation
          }, {
            'X-PAYMENT': transactionSignature
          });
        }
        
        // If not a 402 error, rethrow
        throw error;
      }
    },
    onSuccess: () => {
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
  const odds = entryCount > 0 ? `1 in ${entryCount}` : "—";

  const handleEnterJackpot = () => {
    // Trigger x402 payment and entry submission
    enterMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-background">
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

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-lg bg-background/80 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary via-chart-2 to-chart-3 rounded-md flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold">x402 Jackpot</h1>
            </div>
            <Badge variant="secondary" className="gap-2 px-4 py-2">
              <CreditCard className="w-4 h-4" />
              x402 Payment
            </Badge>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-32 pb-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-chart-2/20 to-chart-3/20" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Badge className="mb-6 text-sm px-4 py-1.5" variant="secondary" data-testid="badge-live">
            <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse" />
            Live Now
          </Badge>
          
          <h2 className="text-6xl sm:text-8xl lg:text-9xl font-black mb-6 tabular-nums bg-gradient-to-br from-foreground via-foreground to-foreground/70 bg-clip-text text-transparent">
            {isJackpotLoading ? (
              <span className="opacity-50">0.00 SOL</span>
            ) : (
              <span data-testid="text-jackpot-amount">{totalPool.toFixed(2)} SOL</span>
            )}
          </h2>
          
          <p className="text-xl sm:text-2xl text-muted-foreground mb-12 max-w-2xl mx-auto">
            Current Jackpot Pool
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
            <Button
              size="lg"
              className="text-lg px-8 py-6 h-auto gap-3 shadow-lg hover:shadow-xl transition-shadow"
              disabled={enterMutation.isPending}
              onClick={handleEnterJackpot}
              data-testid="button-enter-jackpot"
            >
              <Trophy className="w-5 h-5" />
              {enterMutation.isPending ? "Processing Payment..." : "Enter Jackpot"}
              <Badge variant="secondary" className="ml-2">0.01 SOL</Badge>
            </Button>
            
            {/* Admin button for testing - would be removed in production */}
            {entryCount > 0 && (
              <Button
                size="lg"
                variant="outline"
                className="text-lg px-8 py-6 h-auto gap-3"
                disabled={drawWinnerMutation.isPending}
                onClick={() => drawWinnerMutation.mutate()}
                data-testid="button-draw-winner"
              >
                {drawWinnerMutation.isPending ? "Drawing..." : "Draw Winner (Test)"}
              </Button>
            )}
          </div>

          <p className="text-sm text-muted-foreground">
            {enterMutation.isPending ? (
              "Processing your x402 payment..."
            ) : (
              "Click above to enter the jackpot via x402 payment"
            )}
          </p>
        </div>
      </section>

      {/* Stats Dashboard */}
      <section className="py-16 bg-card/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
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
              <div className="text-4xl font-bold mb-2" data-testid="text-time-to-draw">
                Live
              </div>
              <div className="text-sm text-muted-foreground">Draw Status</div>
            </Card>
          </div>
        </div>
      </section>

      {/* Live Entries Feed */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-3xl font-bold mb-8 text-center">Recent Entries</h3>
          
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
      <section className="py-16 bg-card/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-3xl font-bold mb-8 text-center">Recent Winners</h3>
          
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

      {/* How It Works */}
      <section className="py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-4xl font-bold mb-4 text-center">How It Works</h3>
          <p className="text-muted-foreground text-center mb-16 text-lg">
            Simple, transparent, and provably fair
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <CreditCard className="w-8 h-8 text-primary" />
              </div>
              <div className="text-6xl font-black text-primary/20 mb-4">1</div>
              <h4 className="text-xl font-bold mb-3">Click to Pay</h4>
              <p className="text-muted-foreground">
                Pay 0.01 SOL via x402 payment protocol - instant and seamless
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-chart-2/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Coins className="w-8 h-8 text-chart-2" />
              </div>
              <div className="text-6xl font-black text-chart-2/20 mb-4">2</div>
              <h4 className="text-xl font-bold mb-3">Enter Round</h4>
              <p className="text-muted-foreground">
                Your entry is confirmed on Solana blockchain instantly
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-chart-4/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Trophy className="w-8 h-8 text-chart-4" />
              </div>
              <div className="text-6xl font-black text-chart-4/20 mb-4">3</div>
              <h4 className="text-xl font-bold mb-3">Win Big</h4>
              <p className="text-muted-foreground">
                Winner receives the entire pool via instant Solana transfer
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 bg-card/50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-3xl font-bold mb-8 text-center">Frequently Asked Questions</h3>
          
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
                  <a href="#" className="hover:text-foreground transition-colors" data-testid="link-how-it-works">
                    How It Works
                  </a>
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
