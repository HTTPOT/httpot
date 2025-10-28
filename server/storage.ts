import { type Entry, type InsertEntry, type Round, type InsertRound, type Winner, type InsertWinner, entries, rounds, winners, usedSignatures } from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Entry operations
  createEntry(entry: InsertEntry): Promise<Entry>;
  getEntriesByRound(roundId: string): Promise<Entry[]>;
  getRecentEntries(limit?: number): Promise<Entry[]>;
  isTransactionSignatureUsed(signature: string): Promise<boolean>;
  
  // Round operations
  getCurrentRound(): Promise<Round | undefined>;
  createRound(round: InsertRound): Promise<Round>;
  updateRound(id: string, updates: Partial<Round>): Promise<Round | undefined>;
  completeRound(id: string, winnerAddress: string | null, transactionSignature: string | null): Promise<Round | undefined>;
  
  // Winner operations
  createWinner(winner: InsertWinner): Promise<Winner>;
  getRecentWinners(limit?: number): Promise<Winner[]>;
}

export class DatabaseStorage implements IStorage {
  async createEntry(insertEntry: InsertEntry): Promise<Entry> {
    const id = randomUUID();
    const [entry] = await db
      .insert(entries)
      .values({
        ...insertEntry,
        id,
      })
      .returning();
    
    // Mark transaction signature as used to prevent replay attacks
    await db
      .insert(usedSignatures)
      .values({
        signature: insertEntry.transactionSignature,
        roundId: insertEntry.roundId,
      })
      .onConflictDoNothing();
    
    return entry;
  }

  async isTransactionSignatureUsed(signature: string): Promise<boolean> {
    const [result] = await db
      .select()
      .from(usedSignatures)
      .where(eq(usedSignatures.signature, signature))
      .limit(1);
    return !!result;
  }

  async getEntriesByRound(roundId: string): Promise<Entry[]> {
    return await db
      .select()
      .from(entries)
      .where(eq(entries.roundId, roundId))
      .orderBy(desc(entries.timestamp));
  }

  async getRecentEntries(limit: number = 10): Promise<Entry[]> {
    // Get current active round
    const currentRound = await this.getCurrentRound();
    if (!currentRound) {
      return [];
    }
    
    // Only return entries from the current round (resets after each draw)
    return await db
      .select()
      .from(entries)
      .where(eq(entries.roundId, currentRound.id))
      .orderBy(desc(entries.timestamp))
      .limit(limit);
  }

  async getCurrentRound(): Promise<Round | undefined> {
    const [round] = await db
      .select()
      .from(rounds)
      .where(eq(rounds.status, "active"))
      .limit(1);
    return round || undefined;
  }

  async createRound(insertRound: InsertRound): Promise<Round> {
    const id = randomUUID();
    const [round] = await db
      .insert(rounds)
      .values({
        ...insertRound,
        id,
      })
      .returning();
    return round;
  }

  async updateRound(id: string, updates: Partial<Round>): Promise<Round | undefined> {
    const [round] = await db
      .update(rounds)
      .set(updates)
      .where(eq(rounds.id, id))
      .returning();
    return round || undefined;
  }

  async completeRound(id: string, winnerAddress: string | null, transactionSignature: string | null): Promise<Round | undefined> {
    return this.updateRound(id, {
      status: "completed",
      winnerAddress,
      winnerTransactionSignature: transactionSignature,
      completedAt: new Date(),
    });
  }

  async createWinner(insertWinner: InsertWinner): Promise<Winner> {
    const id = randomUUID();
    const [winner] = await db
      .insert(winners)
      .values({
        ...insertWinner,
        id,
      })
      .returning();
    return winner;
  }

  async getRecentWinners(limit: number = 10): Promise<Winner[]> {
    return await db
      .select()
      .from(winners)
      .orderBy(desc(winners.timestamp))
      .limit(limit);
  }
}

export const storage = new DatabaseStorage();
