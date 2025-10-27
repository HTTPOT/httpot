import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertEntrySchema, insertWinnerSchema } from "@shared/schema";
import { z } from "zod";

// NOTE: In production, would use Solana web3.js to verify transactions on-chain
// import { Connection, PublicKey } from "@solana/web3.js";
// const connection = new Connection("https://api.mainnet-beta.solana.com");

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

  // Submit entry
  app.post("/api/entries", async (req, res) => {
    try {
      const validatedData = insertEntrySchema.parse(req.body);
      
      // PRODUCTION TODO: Verify transaction on Solana blockchain
      // 1. Fetch transaction details using validatedData.transactionSignature
      // 2. Verify amount is exactly 0.01 SOL
      // 3. Verify recipient is the jackpot pool address
      // 4. Verify sender matches validatedData.walletAddress
      // 5. Verify transaction is confirmed
      //
      // Example implementation:
      // const tx = await connection.getTransaction(validatedData.transactionSignature);
      // if (!tx || tx.meta?.err) {
      //   return res.status(400).json({ error: "Invalid transaction" });
      // }
      // Validate amount, recipient, sender from tx data

      // Get current round
      let currentRound = await storage.getCurrentRound();
      if (!currentRound) {
        currentRound = await storage.createRound({
          totalPool: "0",
          entryCount: 0,
          status: "active",
        });
      }

      // Validate entry amount (should be exactly 0.01 SOL)
      const entryAmount = parseFloat(validatedData.amount);
      if (entryAmount !== 0.01) {
        return res.status(400).json({ error: "Entry amount must be exactly 0.01 SOL" });
      }

      // Create entry
      const entry = await storage.createEntry({
        ...validatedData,
        roundId: currentRound.id,
      });

      // Update round totals
      const newTotal = parseFloat(currentRound.totalPool) + entryAmount;
      await storage.updateRound(currentRound.id, {
        totalPool: newTotal.toFixed(9), // Keep precision for SOL amounts
        entryCount: currentRound.entryCount + 1,
      });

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
      
      // PRODUCTION: Use Solana blockhash for provably fair randomness
      // import { Connection } from "@solana/web3.js";
      // const connection = new Connection("https://api.mainnet-beta.solana.com");
      // const recentBlockhash = await connection.getLatestBlockhash();
      // Use blockhash to seed random selection in a deterministic way
      // This ensures transparency and verifiability
      
      // For demo: Simple random selection
      const randomIndex = Math.floor(Math.random() * entries.length);
      const winningEntry = entries[randomIndex];

      // PRODUCTION TODO: Create and send actual SOL transfer transaction
      // 1. Create transfer instruction to winner's address
      // 2. Sign with jackpot pool keypair
      // 3. Send transaction to Solana network
      // 4. Wait for confirmation
      // 5. Store real transaction signature
      //
      // Example:
      // const transaction = new Transaction().add(
      //   SystemProgram.transfer({
      //     fromPubkey: poolPublicKey,
      //     toPubkey: new PublicKey(winningEntry.walletAddress),
      //     lamports: LAMPORTS_PER_SOL * parseFloat(currentRound.totalPool)
      //   })
      // );
      // const signature = await sendAndConfirmTransaction(connection, transaction, [poolKeypair]);

      // Create winner record
      const winner = await storage.createWinner({
        walletAddress: winningEntry.walletAddress,
        amount: currentRound.totalPool,
        roundId: currentRound.id,
        transactionSignature: `demo_payout_${Date.now()}`, // In production: real Solana tx signature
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
