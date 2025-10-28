import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertEntrySchema, insertWinnerSchema } from "@shared/schema";
import { z } from "zod";
import { 
  Connection, 
  PublicKey, 
  Keypair, 
  LAMPORTS_PER_SOL,
  SystemProgram,
  Transaction,
  sendAndConfirmTransaction
} from "@solana/web3.js";
import { getAccount, getAssociatedTokenAddress } from "@solana/spl-token";

// Initialize Solana connection (using devnet for testing, switch to mainnet-beta for production)
const SOLANA_NETWORK = process.env.SOLANA_NETWORK || "https://api.devnet.solana.com";
const connection = new Connection(SOLANA_NETWORK, 'confirmed');

// SECURITY: Demo mode allows mock x402_ signatures to bypass blockchain verification
// This MUST be disabled in production to prevent free entries without payment
// Set ENABLE_DEMO_MODE=true ONLY for development/testing
const ENABLE_DEMO_MODE = process.env.ENABLE_DEMO_MODE === 'true';

if (ENABLE_DEMO_MODE) {
  console.warn("⚠️  WARNING: Demo mode enabled - mock signatures will bypass blockchain verification!");
  console.warn("⚠️  Set ENABLE_DEMO_MODE=false or remove this variable for production!");
}

// Jackpot pool keypair - persistent across restarts
// Load from environment variable or generate new one (first run only)
let jackpotPoolKeypair: Keypair;

if (process.env.JACKPOT_POOL_SECRET_KEY) {
  // Load existing keypair from secure environment variable
  try {
    const secretKeyBuffer = Buffer.from(process.env.JACKPOT_POOL_SECRET_KEY, 'base64');
    jackpotPoolKeypair = Keypair.fromSecretKey(secretKeyBuffer);
    console.log('✅ Loaded persistent jackpot pool keypair from environment');
  } catch (error) {
    console.error('❌ Failed to load keypair from environment:', error);
    throw new Error('Invalid JACKPOT_POOL_SECRET_KEY format');
  }
} else {
  // Generate new keypair (first run only)
  jackpotPoolKeypair = Keypair.generate();
  const secretKeyBase64 = Buffer.from(jackpotPoolKeypair.secretKey).toString('base64');
  
  console.log('================================================================================');
  console.log('⚠️  NEW KEYPAIR GENERATED - SAVE THIS IMMEDIATELY!');
  console.log('================================================================================');
  console.log('Add this to your Replit Secrets or .env file:');
  console.log('');
  console.log('JACKPOT_POOL_SECRET_KEY=' + secretKeyBase64);
  console.log('');
  console.log('Without this, the wallet address will change on next restart!');
  console.log('================================================================================');
}

const JACKPOT_WALLET_ADDRESS = jackpotPoolKeypair.publicKey.toBase58();

// SPL Token gating configuration
const REQUIRED_SPL_TOKEN_MINT = process.env.REQUIRED_SPL_TOKEN_MINT;
const REQUIRED_TOKEN_BALANCE = process.env.REQUIRED_TOKEN_BALANCE ? parseInt(process.env.REQUIRED_TOKEN_BALANCE) : 0;

console.log("=".repeat(80));
console.log("🎰 x402 Jackpot - Solana Blockchain Integration");
console.log("=".repeat(80));
console.log(`Network: ${SOLANA_NETWORK}`);
console.log(`Jackpot Pool Address: ${JACKPOT_WALLET_ADDRESS}`);
console.log(`Entry Amount: 0.01 SOL`);
console.log(`Auto-Draw: Every 15 minutes`);
if (REQUIRED_SPL_TOKEN_MINT && REQUIRED_TOKEN_BALANCE > 0) {
  console.log(`Token Requirement: ${REQUIRED_TOKEN_BALANCE.toLocaleString()} tokens of ${REQUIRED_SPL_TOKEN_MINT}`);
}
console.log("=".repeat(80));

// Auto-draw configuration
const AUTO_DRAW_INTERVAL_MS = 15 * 60 * 1000; // 15 minutes

// SPL Token verification helper function
async function verifyTokenBalance(walletAddress: string): Promise<{ hasEnoughTokens: boolean; balance: number; error?: string }> {
  try {
    // Skip token verification if not configured
    if (!REQUIRED_SPL_TOKEN_MINT || REQUIRED_TOKEN_BALANCE <= 0) {
      return { hasEnoughTokens: true, balance: 0 };
    }

    const ownerPubkey = new PublicKey(walletAddress);
    const mintPubkey = new PublicKey(REQUIRED_SPL_TOKEN_MINT);

    // Get the associated token account address
    const tokenAccountAddress = await getAssociatedTokenAddress(
      mintPubkey,
      ownerPubkey
    );

    // Get token account info
    const tokenAccount = await getAccount(connection, tokenAccountAddress);
    const balance = Number(tokenAccount.amount);

    console.log(`[TOKEN-GATE] Wallet ${walletAddress} has ${balance.toLocaleString()} tokens (requires ${REQUIRED_TOKEN_BALANCE.toLocaleString()})`);

    return {
      hasEnoughTokens: balance >= REQUIRED_TOKEN_BALANCE,
      balance: balance
    };
  } catch (error: any) {
    // If account doesn't exist, user has 0 tokens
    if (error.name === 'TokenAccountNotFoundError' || error.message?.includes('could not find account')) {
      console.log(`[TOKEN-GATE] Wallet ${walletAddress} has no token account (0 tokens)`);
      return {
        hasEnoughTokens: false,
        balance: 0
      };
    }
    
    console.error('[TOKEN-GATE] Error verifying token balance:', error);
    return {
      hasEnoughTokens: false,
      balance: 0,
      error: error.message || 'Failed to verify token balance'
    };
  }
}

// Auto-draw timer function
async function checkAndDrawWinner() {
  try {
    const currentRound = await storage.getCurrentRound();
    if (!currentRound || currentRound.status !== 'active') {
      return;
    }

    // Check if 15 minutes have passed since round creation
    const roundAge = Date.now() - new Date(currentRound.createdAt).getTime();
    if (roundAge >= AUTO_DRAW_INTERVAL_MS) {
      console.log('[AUTO-DRAW] 15 minutes elapsed, drawing winner...');
      
      // Only draw if there are entries
      if (currentRound.entryCount > 0) {
        const entries = await storage.getEntriesByRound(currentRound.id);
        
        // Select random winner using Solana blockhash for fairness
        const { blockhash } = await connection.getLatestBlockhash();
        const hashBuffer = Buffer.from(blockhash);
        const randomIndex = hashBuffer.readUInt32BE(0) % entries.length;
        const winnerEntry = entries[randomIndex];

        // Calculate payout
        const totalPoolSOL = parseFloat(currentRound.totalPool);
        const payoutLamports = Math.floor(totalPoolSOL * LAMPORTS_PER_SOL);

        let payoutSignature = '';
        
        // Send payout if pool has funds
        if (payoutLamports > 0) {
          if (ENABLE_DEMO_MODE && winnerEntry.transactionSignature.startsWith('x402_')) {
            payoutSignature = `x402_payout_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            console.log('[AUTO-DRAW] Demo mode: Simulated payout');
          } else {
            try {
              const transaction = new Transaction().add(
                SystemProgram.transfer({
                  fromPubkey: jackpotPoolKeypair.publicKey,
                  toPubkey: new PublicKey(winnerEntry.walletAddress),
                  lamports: payoutLamports,
                })
              );

              payoutSignature = await sendAndConfirmTransaction(
                connection,
                transaction,
                [jackpotPoolKeypair]
              );
              console.log(`[AUTO-DRAW] Payout sent: ${totalPoolSOL} SOL to ${winnerEntry.walletAddress}`);
            } catch (error) {
              console.error('[AUTO-DRAW] Payout failed:', error);
              payoutSignature = `failed_${Date.now()}`;
            }
          }
        }

        // Record winner
        const winner = await storage.createWinner({
          walletAddress: winnerEntry.walletAddress,
          amount: currentRound.totalPool,
          roundId: currentRound.id,
          transactionSignature: payoutSignature,
        });

        // Complete round
        await storage.completeRound(currentRound.id, winner.walletAddress, payoutSignature);
        
        // Create new round
        await storage.createRound({
          totalPool: "0",
          entryCount: 0,
          status: "active",
        });

        console.log(`[AUTO-DRAW] Winner: ${winnerEntry.walletAddress} - ${totalPoolSOL} SOL`);
        console.log('[AUTO-DRAW] New round started');
      } else {
        console.log('[AUTO-DRAW] No entries, starting new round without drawing');
        // Complete round with no winner
        await storage.completeRound(currentRound.id, null, null);
        // Create new round
        await storage.createRound({
          totalPool: "0",
          entryCount: 0,
          status: "active",
        });
      }
    }
  } catch (error) {
    console.error('[AUTO-DRAW] Error:', error);
  }
}

// Initialize database: Ensure initial round exists
async function initializeDatabase() {
  try {
    const currentRound = await storage.getCurrentRound();
    if (!currentRound) {
      console.log('[INIT] No active round found, creating initial round...');
      await storage.createRound({
        totalPool: "0",
        entryCount: 0,
        status: "active",
      });
      console.log('[INIT] Initial round created');
    } else {
      console.log(`[INIT] Active round found: ${currentRound.id} (${currentRound.entryCount} entries, ${currentRound.totalPool} SOL)`);
    }
  } catch (error) {
    console.error('[INIT] Failed to initialize database:', error);
    throw error;
  }
}

// Initialize on startup and start auto-draw timer
(async () => {
  await initializeDatabase();
  // Start auto-draw timer (check every minute)
  setInterval(checkAndDrawWinner, 60 * 1000);
})();

export async function registerRoutes(app: Express): Promise<Server> {
  // Get current jackpot information with time remaining
  app.get("/api/jackpot/current", async (_req, res) => {
    try {
      const currentRound = await storage.getCurrentRound();
      
      if (!currentRound) {
        return res.json({
          totalPool: 0,
          entryCount: 0,
          roundId: null,
        });
      }

      // Calculate time remaining until auto-draw
      const roundAge = Date.now() - new Date(currentRound.createdAt).getTime();
      const timeRemaining = Math.max(0, AUTO_DRAW_INTERVAL_MS - roundAge);

      res.json({
        totalPool: parseFloat(currentRound.totalPool),
        entryCount: currentRound.entryCount,
        roundId: currentRound.id,
        timeRemaining, // milliseconds until auto-draw
        drawInterval: AUTO_DRAW_INTERVAL_MS, // total interval (15 minutes)
      });
    } catch (error) {
      console.error("Error fetching current jackpot:", error);
      res.status(500).json({ error: "Failed to fetch jackpot data" });
    }
  });

  // x402 Payment Protocol: Submit entry with payment verification
  app.post("/api/entries", async (req, res) => {
    try {
      // x402 Protocol Step 1: Check for X-PAYMENT header
      const paymentHeader = req.headers['x-payment'] as string | undefined;
      
      if (!paymentHeader) {
        // x402 Protocol Step 2: Return 402 Payment Required with real Solana payment details
        return res.status(402).json({
          error: "Payment Required",
          message: "x402 payment protocol: Send 0.01 SOL to the address below, then submit the transaction signature in X-PAYMENT header",
          payment: {
            address: JACKPOT_WALLET_ADDRESS,
            amount: "0.01",
            currency: "SOL",
            chain: "solana",
            network: SOLANA_NETWORK.includes('devnet') ? 'devnet' : 'mainnet-beta',
            protocol: "x402",
          },
        });
      }

      // x402 Protocol Step 3: Check for replay attacks
      const isUsed = await storage.isTransactionSignatureUsed(paymentHeader);
      if (isUsed) {
        return res.status(400).json({
          error: "Transaction already used",
          message: "This transaction signature has already been used for a jackpot entry. Each payment can only be used once."
        });
      }
      
      // x402 Protocol Step 4: Verify payment on Solana blockchain
      console.log(`[x402] Verifying payment: ${paymentHeader}`);
      
      // Accept both formats: "x402_..." (demo - if enabled) or actual Solana transaction signature
      let transactionSignature = paymentHeader;
      let senderAddress = '';
      
      // Check if this is a mock demo signature
      if (paymentHeader.startsWith('x402_')) {
        // SECURITY: Demo mode must be explicitly enabled
        if (!ENABLE_DEMO_MODE) {
          return res.status(400).json({
            error: "Invalid payment signature",
            message: "Demo signatures are not accepted. Please provide a real Solana transaction signature."
          });
        }
        
        console.log('[x402] Demo mode: Mock signature detected, skipping blockchain verification');
        // For demo mode, generate a mock sender address
        senderAddress = `Demo${Math.random().toString(36).substr(2, 9)}`;
      } else {
        // Real Solana transaction verification
        try {
          console.log('[x402] Fetching transaction from Solana blockchain...');
          const transaction = await connection.getTransaction(transactionSignature, {
            maxSupportedTransactionVersion: 0,
          });
          
          if (!transaction) {
            return res.status(400).json({ 
              error: "Transaction not found",
              message: "Could not find transaction on Solana blockchain. Ensure transaction is confirmed."
            });
          }
          
          if (transaction.meta?.err) {
            return res.status(400).json({ 
              error: "Transaction failed",
              message: "The transaction failed on-chain"
            });
          }
          
          // Verify transaction metadata is available
          if (!transaction.meta) {
            return res.status(400).json({ 
              error: "Transaction metadata unavailable",
              message: "Unable to verify transaction details"
            });
          }
          
          // Parse transaction message and account keys
          const message = transaction.transaction.message;
          const accountKeys = message.getAccountKeys();
          const instructions = message.compiledInstructions;
          const senderPubkey = accountKeys.get(0); // Index 0 is always fee payer
          
          // Find SystemProgram.transfer or Token Program transfer to jackpot pool
          const SYSTEM_PROGRAM_ID = "11111111111111111111111111111111";
          const TOKEN_PROGRAM_ID = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA";
          const jackpotPoolPubkey = new PublicKey(JACKPOT_WALLET_ADDRESS);
          const REQUIRED_LAMPORTS = 10_000_000; // 0.01 SOL = 10,000,000 lamports
          
          let transferFound = false;
          let transferAmount = 0;
          let transferSender: PublicKey | null = null;
          let transferType = '';
          
          for (const instruction of instructions) {
            // Get program ID for this instruction
            const programIdPubkey = accountKeys.get(instruction.programIdIndex);
            if (!programIdPubkey) continue;
            
            const programId = programIdPubkey.toBase58();
            
            // Check for SystemProgram.transfer (native SOL)
            if (programId === SYSTEM_PROGRAM_ID) {
              // SystemProgram.transfer has at least 2 accounts: [from, to]
              if (instruction.accountKeyIndexes.length < 2) {
                continue;
              }
              
              const fromPubkey = accountKeys.get(instruction.accountKeyIndexes[0]);
              const toPubkey = accountKeys.get(instruction.accountKeyIndexes[1]);
              
              // Check if this is a transfer to the jackpot pool
              if (toPubkey && toPubkey.equals(jackpotPoolPubkey)) {
                // Decode the transfer instruction data
                // SystemProgram.transfer format: [u32 instruction_index, u64 lamports]
                const data = Buffer.from(instruction.data);
                if (data.length >= 12) {
                  const instructionType = data.readUInt32LE(0);
                  if (instructionType === 2) { // 2 = Transfer instruction
                    const lamports = Number(data.readBigUInt64LE(4));
                    
                    if (lamports === REQUIRED_LAMPORTS) {
                      transferAmount = lamports / LAMPORTS_PER_SOL;
                      transferSender = fromPubkey || null;
                      transferFound = true;
                      transferType = 'native SOL';
                      break;
                    }
                  }
                }
              }
            }
            // Reject Token Program transfers (wSOL or SPL tokens)
            else if (programId === TOKEN_PROGRAM_ID) {
              // Check if this looks like a wSOL transfer attempt
              const data = Buffer.from(instruction.data);
              if (data.length >= 1) {
                const instructionType = data[0];
                
                // 3 = Transfer, 12 = TransferChecked
                if (instructionType === 3 || instructionType === 12) {
                  // This is a token transfer - check if it's wSOL
                  const preBalances = transaction.meta?.preTokenBalances || [];
                  const postBalances = transaction.meta?.postTokenBalances || [];
                  
                  for (const postBalance of postBalances) {
                    const preBalance = preBalances.find(b => b.accountIndex === postBalance.accountIndex);
                    const preAmount = preBalance ? Number(preBalance.uiTokenAmount.amount) : 0;
                    const postAmount = Number(postBalance.uiTokenAmount.amount);
                    const amountReceived = postAmount - preAmount;
                    
                    // Detect if this is a wSOL transfer to jackpot
                    if (amountReceived === REQUIRED_LAMPORTS && postBalance.owner === JACKPOT_WALLET_ADDRESS) {
                      return res.status(400).json({ 
                        error: "Wrapped SOL (wSOL) not accepted",
                        message: `Please send NATIVE SOL only, not wrapped SOL (wSOL). Your transaction sent wSOL tokens which cannot be paid out. Make sure your Phantom wallet is sending from your main SOL balance, not from a wSOL token account. If you see "wSOL" in your wallet, you need to unwrap it first.`,
                        hint: "In Phantom: Click on wSOL token → Manage → Unwrap to convert back to native SOL"
                      });
                    }
                  }
                }
              }
            }
          }
          
          if (!transferFound) {
            return res.status(400).json({ 
              error: "No valid transfer found",
              message: `Transaction must contain a native SOL transfer of exactly 0.01 SOL (10,000,000 lamports) to ${JACKPOT_WALLET_ADDRESS}. Wrapped SOL (wSOL) is NOT accepted - please send native SOL only.`
            });
          }
          
          senderAddress = transferSender?.toBase58() || senderPubkey?.toBase58() || 'Unknown';
          console.log(`[x402] ✅ Payment verified: ${transferType} transfer of ${transferAmount} SOL from ${senderAddress} to ${JACKPOT_WALLET_ADDRESS}`);
          
        } catch (error) {
          console.error('[x402] Blockchain verification error:', error);
          return res.status(400).json({ 
            error: "Verification failed",
            message: "Could not verify transaction on Solana blockchain"
          });
        }
      }

      // x402 Protocol Step 5: Verify SPL token balance (token-gating)
      if (!ENABLE_DEMO_MODE || !paymentHeader.startsWith('x402_')) {
        const tokenVerification = await verifyTokenBalance(senderAddress);
        
        if (!tokenVerification.hasEnoughTokens) {
          if (tokenVerification.error) {
            console.error(`[TOKEN-GATE] Verification error for ${senderAddress}:`, tokenVerification.error);
          }
          
          return res.status(403).json({
            error: "Insufficient token balance",
            message: `You must hold at least ${REQUIRED_TOKEN_BALANCE.toLocaleString()} tokens to enter the jackpot. Your current balance: ${tokenVerification.balance.toLocaleString()} tokens.`,
            required: REQUIRED_TOKEN_BALANCE,
            current: tokenVerification.balance,
            tokenMint: REQUIRED_SPL_TOKEN_MINT,
          });
        }
        
        console.log(`[TOKEN-GATE] ✅ Token requirement met for ${senderAddress}`);
      }

      // Parse entry data from request body (use sender address from verified transaction)
      const entryData = {
        walletAddress: senderAddress || req.body.walletAddress,
        amount: "0.01",
        transactionSignature,
        roundId: req.body.roundId,
      };
      
      const validatedData = insertEntrySchema.parse(entryData);

      // Get current round
      let currentRound = await storage.getCurrentRound();
      if (!currentRound) {
        currentRound = await storage.createRound({
          totalPool: "0",
          entryCount: 0,
          status: "active",
        });
      }

      // Create entry with verified payment
      const entry = await storage.createEntry({
        ...validatedData,
        roundId: currentRound.id,
      });

      // Update round totals
      const entryAmount = 0.01;
      const newTotal = parseFloat(currentRound.totalPool) + entryAmount;
      await storage.updateRound(currentRound.id, {
        totalPool: newTotal.toFixed(9), // Keep precision for SOL amounts
        entryCount: currentRound.entryCount + 1,
      });

      console.log(`[x402] ✅ Entry created: ${entry.id} for round ${currentRound.id}`);
      res.json(entry);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid entry data", details: error.errors });
      }
      console.error("Error creating entry:", error);
      res.status(500).json({ error: "Failed to create entry" });
    }
  });

  // Get recent entries
  app.get("/api/entries/recent", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const entries = await storage.getRecentEntries(limit);
      res.json(entries);
    } catch (error) {
      console.error("Error fetching recent entries:", error);
      res.status(500).json({ error: "Failed to fetch entries" });
    }
  });

  // Get entries for current round
  app.get("/api/entries/current", async (_req, res) => {
    try {
      const currentRound = await storage.getCurrentRound();
      if (!currentRound) {
        return res.json([]);
      }

      const entries = await storage.getEntriesByRound(currentRound.id);
      res.json(entries);
    } catch (error) {
      console.error("Error fetching current entries:", error);
      res.status(500).json({ error: "Failed to fetch current entries" });
    }
  });

  // Select winner and complete round
  app.post("/api/jackpot/draw", async (_req, res) => {
    try {
      const currentRound = await storage.getCurrentRound();
      
      if (!currentRound) {
        return res.status(400).json({ error: "No active round found" });
      }

      if (currentRound.entryCount === 0) {
        return res.status(400).json({ error: "No entries in current round" });
      }

      // Get all entries for current round
      const entries = await storage.getEntriesByRound(currentRound.id);
      
      // Use Solana blockhash for provably fair randomness
      const recentBlockhash = await connection.getLatestBlockhash();
      const blockHashNumber = Buffer.from(recentBlockhash.blockhash, 'base64').readUInt32LE(0);
      const randomIndex = blockHashNumber % entries.length;
      const winningEntry = entries[randomIndex];
      
      console.log(`[x402] 🎰 Drawing winner from ${entries.length} entries using blockhash ${recentBlockhash.blockhash.slice(0, 8)}...`);
      console.log(`[x402] 🏆 Winner selected: ${winningEntry.walletAddress}`);

      // Send payout to winner
      let payoutSignature = `demo_payout_${Date.now()}`;
      
      // Check if winner has real Solana address (not demo mode)
      if (!winningEntry.walletAddress.startsWith('Demo') && !winningEntry.walletAddress.includes('...')) {
        try {
          // Real Solana payout
          const winnerPubkey = new PublicKey(winningEntry.walletAddress);
          const prizeAmount = parseFloat(currentRound.totalPool);
          const lamports = Math.floor(prizeAmount * LAMPORTS_PER_SOL);
          
          console.log(`[x402] 💰 Sending ${prizeAmount} SOL (${lamports} lamports) to winner...`);
          
          // Check pool balance
          const poolBalance = await connection.getBalance(jackpotPoolKeypair.publicKey);
          if (poolBalance < lamports) {
            console.warn(`[x402] ⚠️  Insufficient pool balance (${poolBalance / LAMPORTS_PER_SOL} SOL), using demo payout`);
          } else {
            // Create and send payout transaction
            const transaction = new Transaction().add(
              SystemProgram.transfer({
                fromPubkey: jackpotPoolKeypair.publicKey,
                toPubkey: winnerPubkey,
                lamports,
              })
            );
            
            payoutSignature = await sendAndConfirmTransaction(
              connection,
              transaction,
              [jackpotPoolKeypair],
              { commitment: 'confirmed' }
            );
            
            console.log(`[x402] ✅ Payout complete! Transaction: ${payoutSignature}`);
          }
        } catch (error) {
          console.error(`[x402] ❌ Payout failed, using demo mode:`, error);
          // Fall back to demo payout if real transfer fails
        }
      } else {
        console.log(`[x402] Demo mode: Skipping blockchain payout`);
      }

      // Create winner record
      const winner = await storage.createWinner({
        walletAddress: winningEntry.walletAddress,
        amount: currentRound.totalPool,
        roundId: currentRound.id,
        transactionSignature: payoutSignature,
      });

      // Complete round
      await storage.updateRound(currentRound.id, {
        status: "completed",
        winnerAddress: winningEntry.walletAddress,
        winnerTransactionSignature: winner.transactionSignature,
        completedAt: new Date(),
      });

      // Create new round
      await storage.createRound({
        totalPool: "0",
        entryCount: 0,
        status: "active",
      });

      res.json({
        winner: {
          walletAddress: winner.walletAddress,
          amount: winner.amount,
          transactionSignature: winner.transactionSignature,
        },
        roundCompleted: currentRound.id,
      });
    } catch (error) {
      console.error("Error drawing winner:", error);
      res.status(500).json({ error: "Failed to draw winner" });
    }
  });

  // Get recent winners
  app.get("/api/winners/recent", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const winners = await storage.getRecentWinners(limit);
      res.json(winners);
    } catch (error) {
      console.error("Error fetching recent winners:", error);
      res.status(500).json({ error: "Failed to fetch winners" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
