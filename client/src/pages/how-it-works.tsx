import { Shield, Zap, CheckCircle2, Clock, Coins, Lock, Database, Code2, ChevronRight, AlertCircle, CreditCard } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";

export default function HowItWorks() {
  const [location] = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-700 via-gray-600 to-gray-700 p-4 sm:p-8 lg:p-12">
      {/* Old White Computer Frame */}
      <div className="max-w-7xl mx-auto bg-gradient-to-b from-gray-100 via-gray-50 to-gray-200 rounded-2xl p-8 shadow-2xl border-4 border-gray-300">
        {/* Computer Screen Bezel */}
        <div className="bg-gray-800 rounded-xl p-2 shadow-inner">
          {/* Screen Container - Fixed Height */}
          <div className="bg-black rounded-lg overflow-hidden shadow-[inset_0_0_60px_rgba(255,255,255,0.1)] h-[calc(100vh-12rem)] flex flex-col">
            {/* Terminal Title Bar with Navigation */}
            <div className="bg-gray-800 px-4 py-2 font-mono text-xs text-white flex items-center justify-between border-b border-gray-700 flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                </div>
                <span className="font-bold">HTTPOT@MAINNET:~$</span>
              </div>
              
              {/* Navigation Buttons */}
              <div className="flex items-center gap-2">
                <Button 
                  asChild
                  variant={location === "/" ? "secondary" : "ghost"} 
                  size="sm"
                  className="h-7 font-mono text-xs"
                  data-testid="button-nav-home"
                >
                  <Link href="/">{location === "/" ? "► HOME" : "HOME"}</Link>
                </Button>
                <Button 
                  asChild
                  variant={location === "/how-it-works" ? "secondary" : "ghost"}
                  size="sm"
                  className="h-7 font-mono text-xs"
                  data-testid="button-nav-how-it-works"
                >
                  <Link href="/how-it-works">{location === "/how-it-works" ? "► HOW IT WORKS" : "HOW IT WORKS"}</Link>
                </Button>
                <Badge variant="secondary" className="h-7 gap-1 px-2 font-mono text-xs" data-testid="badge-x402-protocol">
                  <CreditCard className="w-3 h-3" />
                  x402
                </Badge>
              </div>
            </div>

            {/* Scrollable Content Area */}
            <div className="bg-black overflow-y-auto flex-1">
      
      {/* Hero Section */}
      <section className="relative pt-20 pb-12 border-b">
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Badge className="mb-4 text-xs px-3 py-1" variant="secondary" data-testid="badge-page-category">
            Documentation
          </Badge>
          
          <h1 className="text-4xl font-bold mb-3">
            How HTTPOT Works
          </h1>
          
          <p className="text-lg text-muted-foreground max-w-3xl">
            A transparent, blockchain-powered lottery using the x402 HTTP payment protocol for instant micropayments and Solana for verifiable randomness.
          </p>
        </div>
      </section>

      {/* Main Content with Sidebar Layout */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex gap-12">
          {/* Sidebar TOC */}
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <div className="sticky top-20">
              <h3 className="text-sm font-semibold mb-4 text-foreground">On this page</h3>
              <nav className="space-y-1 text-sm border-l border-border">
                <a 
                  href="#overview" 
                  className="block py-1.5 px-4 -ml-px border-l-2 border-transparent text-muted-foreground hover:text-foreground hover:border-muted-foreground transition-colors"
                >
                  Overview
                </a>
                
                <a 
                  href="#x402-protocol" 
                  className="block py-1.5 px-4 -ml-px border-l-2 border-transparent text-muted-foreground hover:text-foreground hover:border-muted-foreground transition-colors"
                >
                  x402 Payment Protocol
                </a>
                <a 
                  href="#entry-process" 
                  className="block py-1 pl-8 pr-4 text-muted-foreground/80 hover:text-foreground transition-colors"
                >
                  Entry Process
                </a>
                
                <a 
                  href="#verification" 
                  className="block py-1.5 px-4 -ml-px border-l-2 border-transparent text-muted-foreground hover:text-foreground hover:border-muted-foreground transition-colors"
                >
                  Blockchain Verification
                </a>
                <a 
                  href="#security" 
                  className="block py-1 pl-8 pr-4 text-muted-foreground/80 hover:text-foreground transition-colors"
                >
                  Security Features
                </a>
                <a 
                  href="#native-sol" 
                  className="block py-1 pl-8 pr-4 text-muted-foreground/80 hover:text-foreground transition-colors"
                >
                  Native SOL Requirement
                </a>
                <a 
                  href="#token-gating" 
                  className="block py-1 pl-8 pr-4 text-muted-foreground/80 hover:text-foreground transition-colors"
                >
                  Token-Gating
                </a>
                
                <a 
                  href="#winner-selection" 
                  className="block py-1.5 px-4 -ml-px border-l-2 border-transparent text-muted-foreground hover:text-foreground hover:border-muted-foreground transition-colors"
                >
                  Winner Selection
                </a>
                <a 
                  href="#randomness" 
                  className="block py-1 pl-8 pr-4 text-muted-foreground/80 hover:text-foreground transition-colors"
                >
                  Provably Fair Randomness
                </a>
                <a 
                  href="#auto-draw" 
                  className="block py-1 pl-8 pr-4 text-muted-foreground/80 hover:text-foreground transition-colors"
                >
                  Auto-Draw System
                </a>
                
                <a 
                  href="#payouts" 
                  className="block py-1.5 px-4 -ml-px border-l-2 border-transparent text-muted-foreground hover:text-foreground hover:border-muted-foreground transition-colors"
                >
                  Payouts
                </a>
                
                <a 
                  href="#database" 
                  className="block py-1.5 px-4 -ml-px border-l-2 border-transparent text-muted-foreground hover:text-foreground hover:border-muted-foreground transition-colors"
                >
                  Database Architecture
                </a>
                
                <a 
                  href="#technical" 
                  className="block py-1.5 px-4 -ml-px border-l-2 border-transparent text-muted-foreground hover:text-foreground hover:border-muted-foreground transition-colors"
                >
                  Technical Details
                </a>
              </nav>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            <div className="prose prose-slate dark:prose-invert max-w-none">
              
              {/* Overview */}
              <section id="overview" className="mb-12">
                <h2 className="text-3xl font-bold mb-4 flex items-center gap-3">
                  <Zap className="w-7 h-7 text-white" />
                  Overview
                </h2>
                <Card className="p-6 not-prose">
                  <p className="text-muted-foreground mb-4">
                    HTTPOT is a decentralized lottery built on the Solana blockchain. Users pay exactly 0.05 SOL to enter a shared jackpot pool. Every 15 minutes, the system automatically selects one random winner who receives the entire pool. The winner selection uses Solana's blockhash for provably fair, verifiable randomness.
                  </p>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="flex items-start gap-3">
                      <Coins className="w-5 h-5 text-chart-1 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-sm">Entry Cost</p>
                        <p className="text-sm text-muted-foreground">0.05 SOL (native only)</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Clock className="w-5 h-5 text-chart-2 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-sm">Draw Interval</p>
                        <p className="text-sm text-muted-foreground">Every 15 minutes</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Shield className="w-5 h-5 text-chart-3 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-sm">Network</p>
                        <p className="text-sm text-muted-foreground">Solana Mainnet</p>
                      </div>
                    </div>
                  </div>
                </Card>
              </section>

              {/* x402 Payment Protocol */}
              <section id="x402-protocol" className="mb-12">
                <h2 className="text-3xl font-bold mb-4 flex items-center gap-3">
                  <Code2 className="w-7 h-7 text-chart-2" />
                  x402 Payment Protocol
                </h2>
                <p className="text-muted-foreground mb-4">
                  The x402 protocol is an HTTP-based payment system built on RFC 402 (Payment Required). It enables instant micropayments without complex wallet integrations through a simple challenge-response flow.
                </p>

                <Card className="p-4 not-prose mb-6 bg-white/5 border-white/20">
                  <div className="flex items-start gap-3">
                    <Zap className="w-5 h-5 text-white flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm text-foreground">
                        <span className="font-semibold">Powered by PAYAI Facilitator:</span> Our x402 payment infrastructure is facilitated by{" "}
                        <a 
                          href="https://x.com/PayAINetwork" 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-white hover:underline font-medium"
                          data-testid="link-payai"
                        >
                          PAYAI Network
                        </a>
                        , enabling seamless blockchain payments for HTTPOT.
                      </p>
                    </div>
                  </div>
                </Card>

                <h3 id="entry-process" className="text-xl font-semibold mb-4">Entry Process</h3>
                <Card className="p-6 not-prose mb-6">
                  <div className="space-y-6">
                    <div className="flex gap-4">
                      <div className="flex-shrink-0 w-8 h-8 bg-white/10 rounded-full flex items-center justify-center text-sm font-bold text-white">
                        1
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">Initial Request</h4>
                        <p className="text-sm text-muted-foreground">
                          Click "Enter Jackpot" to send a POST request to <code className="text-xs bg-muted px-1.5 py-0.5 rounded">/api/entries</code> without payment information.
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <div className="flex-shrink-0 w-8 h-8 bg-white/10 rounded-full flex items-center justify-center text-sm font-bold text-white">
                        2
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">402 Payment Required</h4>
                        <p className="text-sm text-muted-foreground mb-2">
                          Server responds with HTTP 402 status code and payment details:
                        </p>
                        <div className="bg-muted rounded-lg p-3 text-xs font-mono">
                          <code>{`{
  "error": "Payment Required",
  "payment": {
    "address": "6PH4LUjtDF21JBM5YH9eqrHWHeiPQYhnahVRphoukPEC",
    "amount": "0.05",
    "currency": "SOL",
    "chain": "solana",
    "network": "mainnet-beta"
  }
}`}</code>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <div className="flex-shrink-0 w-8 h-8 bg-white/10 rounded-full flex items-center justify-center text-sm font-bold text-white">
                        3
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">Send Payment</h4>
                        <p className="text-sm text-muted-foreground">
                          Transfer exactly 0.05 SOL (native) to the provided address using any Solana wallet (Phantom, Solflare, etc.). The transaction is recorded on the blockchain.
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <div className="flex-shrink-0 w-8 h-8 bg-white/10 rounded-full flex items-center justify-center text-sm font-bold text-white">
                        4
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">Submit Transaction Signature</h4>
                        <p className="text-sm text-muted-foreground">
                          Paste your transaction signature into the payment modal. The signature is sent in the <code className="text-xs bg-muted px-1.5 py-0.5 rounded">X-PAYMENT</code> HTTP header.
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <div className="flex-shrink-0 w-8 h-8 bg-white/10 rounded-full flex items-center justify-center text-sm font-bold text-white">
                        5
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">Blockchain Verification</h4>
                        <p className="text-sm text-muted-foreground">
                          Server fetches and verifies your payment on the Solana blockchain, checking recipient, amount, and confirmation status.
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <div className="flex-shrink-0 w-8 h-8 bg-white/10 rounded-full flex items-center justify-center text-sm font-bold text-white">
                        6
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">$HTTPOT Token Balance Verification</h4>
                        <p className="text-sm text-muted-foreground">
                          System checks if your wallet holds at least 500,000 $HTTPOT tokens. Once both payment and token requirements are met, your entry is created.
                        </p>
                      </div>
                    </div>
                  </div>
                </Card>
              </section>

              {/* Blockchain Verification */}
              <section id="verification" className="mb-12">
                <h2 className="text-3xl font-bold mb-4 flex items-center gap-3">
                  <Shield className="w-7 h-7 text-chart-1" />
                  Blockchain Verification
                </h2>
                <p className="text-muted-foreground mb-6">
                  All payments are verified on-chain using the Solana blockchain. The system performs comprehensive validation to ensure payment integrity.
                </p>

                <h3 id="security" className="text-xl font-semibold mb-4">Security Features</h3>
                <Card className="p-6 not-prose mb-6">
                  <div className="space-y-4">
                    <div className="flex gap-3">
                      <CheckCircle2 className="w-5 h-5 text-chart-1 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-sm mb-1">Replay Attack Prevention</p>
                        <p className="text-sm text-muted-foreground">
                          Transaction signatures are permanently stored in the <code className="text-xs bg-muted px-1.5 py-0.5 rounded">used_signatures</code> database table. Once used, a signature can never be reused across any round.
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <CheckCircle2 className="w-5 h-5 text-chart-1 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-sm mb-1">Exact Amount Validation</p>
                        <p className="text-sm text-muted-foreground">
                          System verifies exactly 50,000,000 lamports (0.05 SOL). Underpayment or overpayment is rejected. Instruction-level parsing ensures the transfer amount matches requirements.
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <CheckCircle2 className="w-5 h-5 text-chart-1 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-sm mb-1">Recipient Verification</p>
                        <p className="text-sm text-muted-foreground">
                          Confirms the payment was sent to the correct jackpot pool address: <code className="text-xs bg-muted px-1.5 py-0.5 rounded">6PH4LUjtDF21JBM5YH9eqrHWHeiPQYhnahVRphoukPEC</code>
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <CheckCircle2 className="w-5 h-5 text-chart-1 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-sm mb-1">Confirmation Status</p>
                        <p className="text-sm text-muted-foreground">
                          Only confirmed transactions with no errors are accepted. Failed or pending transactions are rejected.
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <CheckCircle2 className="w-5 h-5 text-chart-1 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-sm mb-1">Program Validation</p>
                        <p className="text-sm text-muted-foreground">
                          Verifies the transaction uses Solana's System Program (<code className="text-xs bg-muted px-1.5 py-0.5 rounded">11111111111111111111111111111111</code>) for native SOL transfers.
                        </p>
                      </div>
                    </div>
                  </div>
                </Card>

                <h3 id="native-sol" className="text-xl font-semibold mb-4">Native SOL Requirement</h3>
                <Card className="p-6 not-prose border-amber-500/20 bg-amber-500/5 mb-6">
                  <div className="flex gap-3">
                    <Lock className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold mb-2 text-amber-600 dark:text-amber-400">Important: Native SOL Only</p>
                      <p className="text-sm text-muted-foreground mb-3">
                        You <strong>must send native SOL</strong>, not wrapped SOL (wSOL). Wrapped SOL is rejected because it cannot be paid out through the automated payout system.
                      </p>
                      <div className="bg-background rounded-lg p-3 text-sm space-y-2">
                        <p className="font-medium">If you have wSOL in your wallet:</p>
                        <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                          <li>Open your Solana wallet (e.g., Phantom)</li>
                          <li>Find "wSOL" or "Wrapped SOL" in your token list</li>
                          <li>Click on wSOL → Manage → Unwrap</li>
                          <li>Convert all wSOL back to native SOL</li>
                          <li>Then send native SOL to the jackpot address</li>
                        </ol>
                      </div>
                    </div>
                  </div>
                </Card>

                <h3 id="token-gating" className="text-xl font-semibold mb-4">$HTTPOT Token Requirement (Token-Gating)</h3>
                <Card className="p-6 not-prose border-white/20 bg-white/5">
                  <div className="flex gap-3">
                    <Shield className="w-5 h-5 text-white flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold mb-2 text-white">$HTTPOT Token Holders Only</p>
                      <p className="text-sm text-muted-foreground mb-3">
                        To enter the jackpot, your wallet must hold a minimum balance of 500,000 $HTTPOT tokens. This ensures only community members can participate.
                      </p>
                      <div className="bg-background rounded-lg p-4 space-y-3 text-sm">
                        <div>
                          <p className="font-semibold mb-1">Required Token: $HTTPOT</p>
                          <code className="text-xs bg-muted px-2 py-1 rounded block break-all">
                            B3mE4bqCV1arx8K5CyaKkjEPXPyQ3S8w88M3J2vvcvbB
                          </code>
                        </div>
                        <div>
                          <p className="font-semibold mb-1">Minimum Balance</p>
                          <p className="text-muted-foreground">500,000 $HTTPOT tokens</p>
                        </div>
                        <div className="border-t border-border pt-3">
                          <p className="font-semibold mb-2">How It Works</p>
                          <div className="space-y-2 text-muted-foreground">
                            <div className="flex gap-2">
                              <span className="text-white">•</span>
                              <span>After verifying your 0.05 SOL payment, the system checks your wallet's $HTTPOT token balance</span>
                            </div>
                            <div className="flex gap-2">
                              <span className="text-white">•</span>
                              <span>If you hold at least 500,000 $HTTPOT tokens, your entry is approved</span>
                            </div>
                            <div className="flex gap-2">
                              <span className="text-white">•</span>
                              <span>If your balance is below the requirement, entry is rejected with an error showing your current balance</span>
                            </div>
                            <div className="flex gap-2">
                              <span className="text-white">•</span>
                              <span>Token check happens on-chain using Solana's SPL token program</span>
                            </div>
                          </div>
                        </div>
                        <div className="border-t border-destructive/20 pt-3 mt-3 bg-destructive/5 rounded-lg p-3">
                          <p className="font-semibold mb-2 text-destructive flex items-center gap-2">
                            <AlertCircle className="w-4 h-4" />
                            Important Warning
                          </p>
                          <p className="text-sm text-muted-foreground">
                            If you send 0.05 SOL without holding the required 500,000 $HTTPOT tokens, your entry will be <strong>rejected</strong> and your <strong>funds will be added to the jackpot pool</strong>. Always verify your token balance before sending payment.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              </section>

              {/* Winner Selection */}
              <section id="winner-selection" className="mb-12">
                <h2 className="text-3xl font-bold mb-4 flex items-center gap-3">
                  <Clock className="w-7 h-7 text-chart-4" />
                  Winner Selection
                </h2>

                <h3 id="randomness" className="text-xl font-semibold mb-4">Provably Fair Randomness</h3>
                <p className="text-muted-foreground mb-6">
                  Winners are selected using Solana's latest blockhash, a cryptographically secure random value generated by the blockchain network. This ensures the selection is tamper-proof and verifiable by anyone.
                </p>
                
                <Card className="p-6 not-prose mb-6">
                  <h4 className="font-semibold mb-3">Random Selection Algorithm</h4>
                  <div className="bg-muted rounded-lg p-4 font-mono text-xs mb-4">
                    <code>{`// 1. Fetch latest Solana blockhash
const { blockhash } = await connection.getLatestBlockhash();

// 2. Convert blockhash to numeric value
const hashBuffer = Buffer.from(blockhash);
const randomNumber = hashBuffer.readUInt32BE(0);

// 3. Apply modulo to get index within entry count
const winnerIndex = randomNumber % entries.length;

// 4. Select entry at the resulting index
const winner = entries[winnerIndex];`}</code>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    The blockhash changes with every Solana block (~400ms), providing a continuously refreshing source of randomness that is publicly verifiable on the blockchain.
                  </p>
                </Card>

                <h3 id="auto-draw" className="text-xl font-semibold mb-4">Auto-Draw System</h3>
                <p className="text-muted-foreground mb-6">
                  Winners are selected automatically every 15 minutes. No manual intervention is required.
                </p>

                <Card className="p-6 not-prose">
                  <div className="grid md:grid-cols-3 gap-6 mb-6">
                    <div className="text-center">
                      <div className="w-14 h-14 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-3">
                        <Clock className="w-7 h-7 text-white" />
                      </div>
                      <h4 className="font-semibold mb-2 text-sm">Timer Check</h4>
                      <p className="text-xs text-muted-foreground">
                        Server checks every 60 seconds if 15 minutes have elapsed since round creation
                      </p>
                    </div>

                    <div className="text-center">
                      <div className="w-14 h-14 bg-chart-2/10 rounded-full flex items-center justify-center mx-auto mb-3">
                        <Shield className="w-7 h-7 text-chart-2" />
                      </div>
                      <h4 className="font-semibold mb-2 text-sm">Winner Selection</h4>
                      <p className="text-xs text-muted-foreground">
                        Uses Solana blockhash for verifiable randomness to select winner from entries
                      </p>
                    </div>

                    <div className="text-center">
                      <div className="w-14 h-14 bg-chart-3/10 rounded-full flex items-center justify-center mx-auto mb-3">
                        <Coins className="w-7 h-7 text-chart-3" />
                      </div>
                      <h4 className="font-semibold mb-2 text-sm">Instant Payout</h4>
                      <p className="text-xs text-muted-foreground">
                        Entire pool sent to winner via blockchain transfer, new round starts immediately
                      </p>
                    </div>
                  </div>

                  <div className="bg-muted/50 rounded-lg p-4">
                    <h4 className="font-semibold mb-2 text-sm">Round Lifecycle</h4>
                    <div className="space-y-2 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <ChevronRight className="w-4 h-4" />
                        <span>New round created when server starts (if none exists) or after winner is drawn</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <ChevronRight className="w-4 h-4" />
                        <span>Users enter by sending 0.05 SOL, pool grows with each entry</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <ChevronRight className="w-4 h-4" />
                        <span>After 15 minutes, system draws winner (if entries exist)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <ChevronRight className="w-4 h-4" />
                        <span>Winner receives entire pool, round completes, new round begins</span>
                      </div>
                    </div>
                  </div>
                </Card>
              </section>

              {/* Payouts */}
              <section id="payouts" className="mb-12">
                <h2 className="text-3xl font-bold mb-4 flex items-center gap-3">
                  <Coins className="w-7 h-7 text-chart-3" />
                  Payouts
                </h2>
                <p className="text-muted-foreground mb-6">
                  When a winner is selected, the entire jackpot pool is automatically sent to their wallet address via a Solana blockchain transfer. The process is fully automated and completes within seconds.
                </p>

                <Card className="p-6 not-prose">
                  <h4 className="font-semibold mb-4">Payout Process</h4>
                  <div className="space-y-3 text-sm">
                    <div className="flex gap-2">
                      <span className="text-white font-bold">1.</span>
                      <div>
                        <p className="font-medium mb-1">Calculate Payout Amount</p>
                        <p className="text-muted-foreground">Total pool amount (0.05 SOL × number of entries)</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <span className="text-white font-bold">2.</span>
                      <div>
                        <p className="font-medium mb-1">Create Transfer Transaction</p>
                        <p className="text-muted-foreground">System Program transfer from pool keypair to winner's address</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <span className="text-white font-bold">3.</span>
                      <div>
                        <p className="font-medium mb-1">Send & Confirm</p>
                        <p className="text-muted-foreground">Transaction signed with pool private key and confirmed on blockchain</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <span className="text-white font-bold">4.</span>
                      <div>
                        <p className="font-medium mb-1">Record Winner</p>
                        <p className="text-muted-foreground">Winner info and payout signature saved to database and displayed on homepage</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-muted/50 rounded-lg p-4 mt-6">
                    <h4 className="font-semibold mb-2 text-sm">Payout Transaction Example</h4>
                    <div className="bg-background rounded-lg p-3 font-mono text-xs">
                      <code>{`const transaction = new Transaction().add(
  SystemProgram.transfer({
    fromPubkey: poolKeypair.publicKey,
    toPubkey: winnerPublicKey,
    lamports: totalPoolLamports
  })
);

const signature = await sendAndConfirmTransaction(
  connection,
  transaction,
  [poolKeypair]
);`}</code>
                    </div>
                  </div>
                </Card>
              </section>

              {/* Database Architecture */}
              <section id="database" className="mb-12">
                <h2 className="text-3xl font-bold mb-4 flex items-center gap-3">
                  <Database className="w-7 h-7 text-chart-5" />
                  Database Architecture
                </h2>
                <p className="text-muted-foreground mb-6">
                  All jackpot data is stored in a PostgreSQL database using Drizzle ORM. Data persists across server restarts, ensuring no data loss and continuous operation.
                </p>

                <Card className="p-6 not-prose">
                  <h4 className="font-semibold mb-4">Database Tables</h4>
                  <div className="space-y-6">
                    <div>
                      <h5 className="font-mono text-sm font-semibold mb-2">rounds</h5>
                      <p className="text-sm text-muted-foreground mb-2">Stores jackpot rounds (active or completed)</p>
                      <div className="bg-muted rounded-lg p-3 text-xs font-mono space-y-1">
                        <div><span className="text-chart-1">id</span> <span className="text-muted-foreground">varchar</span> (primary key)</div>
                        <div><span className="text-chart-1">totalPool</span> <span className="text-muted-foreground">decimal</span> (accumulated SOL)</div>
                        <div><span className="text-chart-1">entryCount</span> <span className="text-muted-foreground">integer</span> (number of entries)</div>
                        <div><span className="text-chart-1">status</span> <span className="text-muted-foreground">text</span> (active/completed)</div>
                        <div><span className="text-chart-1">createdAt</span> <span className="text-muted-foreground">timestamp</span> (for 15-min timer)</div>
                        <div><span className="text-chart-1">winnerAddress</span> <span className="text-muted-foreground">text</span> (winner wallet)</div>
                      </div>
                    </div>

                    <div>
                      <h5 className="font-mono text-sm font-semibold mb-2">entries</h5>
                      <p className="text-sm text-muted-foreground mb-2">Records all jackpot entries</p>
                      <div className="bg-muted rounded-lg p-3 text-xs font-mono space-y-1">
                        <div><span className="text-chart-1">id</span> <span className="text-muted-foreground">varchar</span> (primary key)</div>
                        <div><span className="text-chart-1">walletAddress</span> <span className="text-muted-foreground">text</span> (sender address)</div>
                        <div><span className="text-chart-1">amount</span> <span className="text-muted-foreground">decimal</span> (0.05 SOL)</div>
                        <div><span className="text-chart-1">transactionSignature</span> <span className="text-muted-foreground">text</span> (Solana tx sig)</div>
                        <div><span className="text-chart-1">roundId</span> <span className="text-muted-foreground">varchar</span> (foreign key to rounds)</div>
                        <div><span className="text-chart-1">timestamp</span> <span className="text-muted-foreground">timestamp</span></div>
                      </div>
                    </div>

                    <div>
                      <h5 className="font-mono text-sm font-semibold mb-2">winners</h5>
                      <p className="text-sm text-muted-foreground mb-2">Historical record of all winners</p>
                      <div className="bg-muted rounded-lg p-3 text-xs font-mono space-y-1">
                        <div><span className="text-chart-1">id</span> <span className="text-muted-foreground">varchar</span> (primary key)</div>
                        <div><span className="text-chart-1">walletAddress</span> <span className="text-muted-foreground">text</span> (winner address)</div>
                        <div><span className="text-chart-1">amount</span> <span className="text-muted-foreground">decimal</span> (prize amount)</div>
                        <div><span className="text-chart-1">roundId</span> <span className="text-muted-foreground">varchar</span> (which round they won)</div>
                        <div><span className="text-chart-1">transactionSignature</span> <span className="text-muted-foreground">text</span> (payout tx sig)</div>
                        <div><span className="text-chart-1">timestamp</span> <span className="text-muted-foreground">timestamp</span></div>
                      </div>
                    </div>

                    <div>
                      <h5 className="font-mono text-sm font-semibold mb-2">used_signatures</h5>
                      <p className="text-sm text-muted-foreground mb-2">Prevents replay attacks by tracking all used transaction signatures</p>
                      <div className="bg-muted rounded-lg p-3 text-xs font-mono space-y-1">
                        <div><span className="text-chart-1">signature</span> <span className="text-muted-foreground">text</span> (primary key, unique)</div>
                        <div><span className="text-chart-1">usedAt</span> <span className="text-muted-foreground">timestamp</span></div>
                        <div><span className="text-chart-1">roundId</span> <span className="text-muted-foreground">varchar</span></div>
                      </div>
                      <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-3 mt-2 text-xs">
                        <p className="text-amber-600 dark:text-amber-400">
                          <strong>Important:</strong> Signatures are never deleted. Once used, they cannot be reused in any future round, providing permanent replay protection.
                        </p>
                      </div>
                    </div>
                  </div>
                </Card>
              </section>

              {/* Technical Details */}
              <section id="technical" className="mb-12">
                <h2 className="text-3xl font-bold mb-4">Technical Details</h2>
                
                <Card className="p-6 not-prose mb-6">
                  <h4 className="font-semibold mb-4">Technology Stack</h4>
                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="font-medium mb-2">Frontend</p>
                      <ul className="space-y-1 text-muted-foreground">
                        <li>• React + TypeScript</li>
                        <li>• Wouter (routing)</li>
                        <li>• TanStack Query (data fetching)</li>
                        <li>• Tailwind CSS + Shadcn UI</li>
                      </ul>
                    </div>
                    <div>
                      <p className="font-medium mb-2">Backend</p>
                      <ul className="space-y-1 text-muted-foreground">
                        <li>• Express.js + TypeScript</li>
                        <li>• @solana/web3.js SDK</li>
                        <li>• PostgreSQL + Drizzle ORM</li>
                        <li>• x402 HTTP Payment Protocol</li>
                      </ul>
                    </div>
                  </div>
                </Card>

                <Card className="p-6 not-prose">
                  <h4 className="font-semibold mb-4">Pool Wallet Details</h4>
                  <div className="space-y-3 text-sm">
                    <div>
                      <p className="font-medium mb-1">Address</p>
                      <code className="text-xs bg-muted px-2 py-1 rounded block break-all">
                        DLiciyuupw23xrtkDhLGXu3GUWjn3C3kQoJsHBe4CiDR
                      </code>
                    </div>
                    <div>
                      <p className="font-medium mb-1">Network</p>
                      <Badge variant="secondary">Solana Mainnet</Badge>
                    </div>
                    <div>
                      <p className="font-medium mb-1">Persistence</p>
                      <p className="text-muted-foreground">
                        Pool keypair loaded from <code className="text-xs bg-muted px-1.5 py-0.5 rounded">JACKPOT_POOL_SECRET_KEY</code> environment variable. Same address across all restarts and rounds.
                      </p>
                    </div>
                    <div>
                      <p className="font-medium mb-1">Verification</p>
                      <p className="text-muted-foreground">
                        View pool balance and transaction history on Solana explorers:
                        <a href="https://solscan.io/account/DLiciyuupw23xrtkDhLGXu3GUWjn3C3kQoJsHBe4CiDR" target="_blank" rel="noopener noreferrer" className="text-white hover:underline ml-1">
                          Solscan
                        </a>
                        {" | "}
                        <a href="https://explorer.solana.com/address/DLiciyuupw23xrtkDhLGXu3GUWjn3C3kQoJsHBe4CiDR" target="_blank" rel="noopener noreferrer" className="text-white hover:underline">
                          Solana Explorer
                        </a>
                      </p>
                    </div>
                  </div>
                </Card>
              </section>

            </div>
          </main>
        </div>
      </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
