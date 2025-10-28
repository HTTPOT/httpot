import { ArrowRight, Shield, Zap, CheckCircle2, Trophy, Sparkles, Clock, Coins, Lock, Workflow } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Navigation } from "@/components/navigation";

export default function HowItWorks() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      {/* Hero Section */}
      <section className="relative pt-32 pb-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-chart-2/10 to-chart-3/10" />
        
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Badge className="mb-6 text-sm px-4 py-1.5" variant="secondary" data-testid="badge-page-category">
            <Sparkles className="w-3 h-3 mr-2" />
            Learn How It Works
          </Badge>
          
          <h1 className="text-5xl sm:text-6xl font-black mb-6 bg-gradient-to-br from-foreground via-foreground to-foreground/70 bg-clip-text text-transparent">
            Provably Fair Lottery on Solana
          </h1>
          
          <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            A transparent, blockchain-powered jackpot using the x402 HTTP payment protocol for instant micropayments and Solana for verifiable randomness.
          </p>

          <Button asChild size="lg" variant="outline" className="gap-2" data-testid="button-back-home">
            <Link href="/">
              Back to Jackpot
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* x402 Payment Protocol */}
      <section className="py-16 bg-card/30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
              <Zap className="w-6 h-6 text-primary" />
            </div>
            <h2 className="text-3xl font-bold">x402 Payment Protocol</h2>
          </div>

          <Card className="p-8 mb-8">
            <p className="text-lg text-muted-foreground mb-6">
              The x402 protocol is an HTTP-based payment system that allows instant micropayments without complex wallet integrations. Built on RFC 402 (Payment Required), it provides a simple challenge-response flow.
            </p>

            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-sm font-bold text-primary">
                  1
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Initial Request</h3>
                  <p className="text-muted-foreground">
                    When you click "Enter Jackpot", your browser sends a request to our server without payment information.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-sm font-bold text-primary">
                  2
                </div>
                <div>
                  <h3 className="font-semibold mb-2">402 Payment Required</h3>
                  <p className="text-muted-foreground">
                    The server responds with a 402 status code and payment details: the jackpot pool address, amount (0.01 SOL), and network (Solana devnet).
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-sm font-bold text-primary">
                  3
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Send Payment</h3>
                  <p className="text-muted-foreground">
                    You send exactly 0.01 SOL to the provided address using any Solana wallet (Phantom, Solflare, etc.). The payment is recorded on the blockchain.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-sm font-bold text-primary">
                  4
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Submit Transaction Signature</h3>
                  <p className="text-muted-foreground">
                    You paste your transaction signature into the payment modal and submit. The signature is sent in the X-PAYMENT header.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-sm font-bold text-primary">
                  5
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Blockchain Verification</h3>
                  <p className="text-muted-foreground">
                    Our server verifies your payment on the Solana blockchain, checking the recipient, amount, and confirmation status. Once verified, your entry is created.
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Blockchain Security */}
      <section className="py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-chart-2/10 rounded-lg flex items-center justify-center">
              <Shield className="w-6 h-6 text-chart-2" />
            </div>
            <h2 className="text-3xl font-bold">Security & Verification</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="p-6">
              <Lock className="w-8 h-8 text-chart-2 mb-4" />
              <h3 className="text-xl font-semibold mb-3">Instruction-Level Validation</h3>
              <p className="text-muted-foreground mb-4">
                Every transaction is parsed at the instruction level. We verify the SystemProgram.transfer instruction, decode the exact lamports amount, and ensure it matches exactly 0.01 SOL (10,000,000 lamports).
              </p>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-chart-2 mt-0.5 flex-shrink-0" />
                  <span>Validates SystemProgram ID</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-chart-2 mt-0.5 flex-shrink-0" />
                  <span>Strict lamports comparison (no tolerance)</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-chart-2 mt-0.5 flex-shrink-0" />
                  <span>Extracts sender from transfer instruction</span>
                </li>
              </ul>
            </Card>

            <Card className="p-6">
              <Shield className="w-8 h-8 text-chart-3 mb-4" />
              <h3 className="text-xl font-semibold mb-3">Replay Attack Protection</h3>
              <p className="text-muted-foreground mb-4">
                Each transaction signature can only be used once. We maintain a set of used signatures and reject any duplicates immediately, preventing unlimited entries from a single payment.
              </p>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-chart-3 mt-0.5 flex-shrink-0" />
                  <span>Tracks all processed signatures</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-chart-3 mt-0.5 flex-shrink-0" />
                  <span>Rejects duplicates before verification</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-chart-3 mt-0.5 flex-shrink-0" />
                  <span>Prevents payment reuse attacks</span>
                </li>
              </ul>
            </Card>
          </div>
        </div>
      </section>

      {/* Auto-Draw System */}
      <section className="py-16 bg-card/30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-chart-4/10 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-chart-4" />
            </div>
            <h2 className="text-3xl font-bold">15-Minute Auto-Draw</h2>
          </div>

          <Card className="p-8">
            <p className="text-lg text-muted-foreground mb-6">
              Winners are selected automatically every 15 minutes using provably fair randomness from the Solana blockchain. No manual intervention required.
            </p>

            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Timer Check</h3>
                <p className="text-sm text-muted-foreground">
                  Server checks every 60 seconds if 15 minutes have elapsed since round creation
                </p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-chart-2/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Workflow className="w-8 h-8 text-chart-2" />
                </div>
                <h3 className="font-semibold mb-2">Winner Selection</h3>
                <p className="text-sm text-muted-foreground">
                  Uses Solana blockhash for verifiable randomness to select winner
                </p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-chart-3/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Coins className="w-8 h-8 text-chart-3" />
                </div>
                <h3 className="font-semibold mb-2">Instant Payout</h3>
                <p className="text-sm text-muted-foreground">
                  Entire pool sent to winner via blockchain transfer, new round starts
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-muted/50 rounded-lg p-6">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-primary" />
                  Provably Fair Randomness
                </h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Winners are selected using Solana's latest blockhash, which is a cryptographically secure random value generated by the network. This ensures the selection is tamper-proof and verifiable by anyone on the blockchain.
                </p>
                <div className="bg-background rounded-lg p-4 font-mono text-xs">
                  <code className="text-muted-foreground">
                    1. Fetch latest Solana blockhash<br />
                    2. Convert blockhash to numeric value<br />
                    3. Apply modulo: number % entries.length<br />
                    4. Select entry at resulting index
                  </code>
                </div>
              </div>

              <div className="bg-muted/50 rounded-lg p-6">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Coins className="w-5 h-5 text-chart-3" />
                  Automatic Payout Process
                </h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Once a winner is selected, the entire pool is sent directly to their wallet via a blockchain transfer. The process is fully automated and happens within seconds.
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex gap-2">
                    <span className="text-muted-foreground">1.</span>
                    <span className="text-muted-foreground">Winner receives entire pool amount (0.01 SOL per entry)</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-muted-foreground">2.</span>
                    <span className="text-muted-foreground">Transaction recorded on Solana blockchain with signature</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-muted-foreground">3.</span>
                    <span className="text-muted-foreground">New round starts immediately with fresh pool and timer</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-muted-foreground">4.</span>
                    <span className="text-muted-foreground">Winner announcement shown on homepage with transaction link</span>
                  </div>
                </div>
              </div>

              <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-6">
                <h3 className="font-semibold mb-2 flex items-center gap-2 text-amber-600 dark:text-amber-400">
                  <Lock className="w-5 h-5" />
                  Important: Native SOL Only
                </h3>
                <p className="text-sm text-muted-foreground">
                  You must send <strong>native SOL</strong>, not wrapped SOL (wSOL). Wrapped SOL cannot be paid out and your entry will be rejected. If your wallet has wSOL tokens, unwrap them first before entering the jackpot.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Persistent Wallet */}
      <section className="py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-chart-1/10 rounded-lg flex items-center justify-center">
              <Trophy className="w-6 h-6 text-chart-1" />
            </div>
            <h2 className="text-3xl font-bold">Persistent Jackpot Pool</h2>
          </div>

          <Card className="p-8">
            <p className="text-lg text-muted-foreground mb-6">
              The jackpot pool uses a single persistent Solana wallet that maintains the same address across all rounds and server restarts. This ensures transparency and allows users to verify the pool balance on-chain.
            </p>

            <div className="bg-muted/50 rounded-lg p-6 mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-muted-foreground">Pool Address</span>
                <Badge variant="secondary" data-testid="badge-network">Solana Mainnet</Badge>
              </div>
              <code className="text-sm font-mono block break-all">
                DLiciyuupw23xrtkDhLGXu3GUWjn3C3kQoJsHBe4CiDR
              </code>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="flex gap-3">
                <CheckCircle2 className="w-5 h-5 text-chart-1 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium mb-1">Same Address Forever</p>
                  <p className="text-sm text-muted-foreground">
                    Pool wallet persists across rounds and restarts
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <CheckCircle2 className="w-5 h-5 text-chart-1 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium mb-1">On-Chain Verification</p>
                  <p className="text-sm text-muted-foreground">
                    Anyone can verify pool balance on Solana explorers
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <CheckCircle2 className="w-5 h-5 text-chart-1 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium mb-1">Secure Storage</p>
                  <p className="text-sm text-muted-foreground">
                    Private key stored in encrypted environment variables
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <CheckCircle2 className="w-5 h-5 text-chart-1 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium mb-1">Real Payouts</p>
                  <p className="text-sm text-muted-foreground">
                    Winners receive SOL directly from pool via blockchain
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-16 bg-gradient-to-br from-primary/10 via-chart-2/10 to-chart-3/10">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Trophy className="w-16 h-16 mx-auto mb-6 text-primary" />
          <h2 className="text-4xl font-bold mb-4">Ready to Enter?</h2>
          <p className="text-xl text-muted-foreground mb-8">
            Join the jackpot with just 0.01 SOL and win the entire pool
          </p>
          <Button asChild size="lg" className="gap-2" data-testid="button-enter-jackpot-cta">
            <Link href="/">
              Enter Jackpot Now
              <ArrowRight className="w-5 h-5" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
