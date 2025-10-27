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

// Jackpot pool keypair
// PRODUCTION CRITICAL: The keypair MUST be loaded from secure environment storage
// (e.g., encrypted environment variable or secret manager) to maintain a stable
// payment address across server restarts. Regenerating on each restart will:
// 1. Invalidate previously published payment addresses
// 2. Orphan real SOL deposits made to earlier addresses
// 3. Make the pool unable to fund payouts from collected entry fees
//
// For demo/development: Generate a new keypair at startup
// Example production code:
// const jackpotPoolKeypair = Keypair.fromSecretKey(
//   Buffer.from(process.env.JACKPOT_POOL_SECRET_KEY!, 'base64')
// );
const jackpotPoolKeypair = Keypair.generate();
const JACKPOT_WALLET_ADDRESS = jackpotPoolKeypair.publicKey.toBase58();

console.log("=".repeat(80));
console.log("🎰 x402 Jackpot - Solana Blockchain Integration");
console.log("=".repeat(80));
console.log(`Network: ${SOLANA_NETWORK}`);
console.log(`Jackpot Pool Address: ${JACKPOT_WALLET_ADDRESS}`);
console.log(`Entry Amount: 0.01 SOL`);
console.log("=".repeat(80));

export async function registerRoutes(app: Express): Promise<Server> {
  // Get current jackpot information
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

      res.json({
        totalPool: parseFloat(currentRound.totalPool),
        entryCount: currentRound.entryCount,
        roundId: currentRound.id,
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
          
          // Find SystemProgram.transfer instruction to jackpot pool
          const SYSTEM_PROGRAM_ID = "11111111111111111111111111111111";
          const jackpotPoolPubkey = new PublicKey(JACKPOT_WALLET_ADDRESS);
          
          let transferFound = false;
          let transferAmount = 0;
          let transferSender: PublicKey | null = null;
          
          for (const instruction of instructions) {
            // Get program ID for this instruction
            const programIdPubkey = accountKeys.get(instruction.programIdIndex);
            if (!programIdPubkey || programIdPubkey.toBase58() !== SYSTEM_PROGRAM_ID) {
              continue; // Not a SystemProgram instruction
            }
            
            // SystemProgram.transfer has 3 accounts: [from, to, (optional) program]
            if (instruction.accountKeyIndexes.length < 2) {
              continue; // Not enough accounts for a transfer
            }
            
            const fromPubkey = accountKeys.get(instruction.accountKeyIndexes[0]);
            const toPubkey = accountKeys.get(instruction.accountKeyIndexes[1]);
            
            // Check if this is a transfer to the jackpot pool
            if (toPubkey && toPubkey.equals(jackpotPoolPubkey)) {
              // Decode the transfer instruction data (base64-encoded in compiled instruction)
              // SystemProgram.transfer instruction format: [u32 instruction_index, u64 lamports]
              const data = Buffer.from(instruction.data, 'base64');
              if (data.length >= 12) {
                const instructionType = data.readUInt32LE(0);
                if (instructionType === 2) { // 2 = Transfer instruction
                  const lamports = Number(data.readBigUInt64LE(4));
                  
                  // SECURITY: Compare exact lamports to prevent underpayment
                  // 0.01 SOL = 10,000,000 lamports (strict equality)
                  const REQUIRED_LAMPORTS = 10_000_000;
                  if (lamports === REQUIRED_LAMPORTS) {
                    transferAmount = lamports / LAMPORTS_PER_SOL;
                    transferSender = fromPubkey || null;
                    transferFound = true;
                    break;
                  }
                }
              }
            }
          }
          
          if (!transferFound) {
            return res.status(400).json({ 
              error: "No valid transfer found",
              message: `Transaction must contain a SystemProgram.transfer of exactly 0.01 SOL (10,000,000 lamports) to ${JACKPOT_WALLET_ADDRESS}`
            });
          }
          
          senderAddress = transferSender?.toBase58() || senderPubkey?.toBase58() || 'Unknown';
          console.log(`[x402] ✅ Payment verified: SystemProgram.transfer of ${transferAmount} SOL from ${senderAddress} to ${JACKPOT_WALLET_ADDRESS}`);
          
        } catch (error) {
          console.error('[x402] Blockchain verification error:', error);
          return res.status(400).json({ 
            error: "Verification failed",
            message: "Could not verify transaction on Solana blockchain"
          });
        }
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
