import { type Entry, type InsertEntry, type Round, type InsertRound, type Winner, type InsertWinner } from "@shared/schema";
import { randomUUID } from "crypto";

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

export class MemStorage implements IStorage {
  private entries: Map<string, Entry>;
  private rounds: Map<string, Round>;
  private winners: Map<string, Winner>;
  private usedSignatures: Set<string>; // Track used transaction signatures to prevent replay attacks

  constructor() {
    this.entries = new Map();
    this.rounds = new Map();
    this.winners = new Map();
    this.usedSignatures = new Set();
    
    // Create initial round
    const initialRound: Round = {
      id: randomUUID(),
      totalPool: "0",
      entryCount: 0,
      status: "active",
      winnerAddress: null,
      winnerTransactionSignature: null,
      createdAt: new Date(),
      completedAt: null,
    };
    this.rounds.set(initialRound.id, initialRound);
  }

  async createEntry(insertEntry: InsertEntry): Promise<Entry> {
    const id = randomUUID();
    const entry: Entry = {
      ...insertEntry,
      id,
      timestamp: new Date(),
    };
    this.entries.set(id, entry);
    
    // Mark transaction signature as used to prevent replay attacks
    this.usedSignatures.add(insertEntry.transactionSignature);
    
    return entry;
  }

  async isTransactionSignatureUsed(signature: string): Promise<boolean> {
    return this.usedSignatures.has(signature);
  }

  async getEntriesByRound(roundId: string): Promise<Entry[]> {
    return Array.from(this.entries.values())
      .filter((entry) => entry.roundId === roundId)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  async getRecentEntries(limit: number = 10): Promise<Entry[]> {
    return Array.from(this.entries.values())
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  async getCurrentRound(): Promise<Round | undefined> {
    return Array.from(this.rounds.values()).find(
      (round) => round.status === "active"
    );
  }

  async createRound(insertRound: InsertRound): Promise<Round> {
    const id = randomUUID();
    const round: Round = {
      ...insertRound,
      id,
      createdAt: new Date(),
      completedAt: null,
    };
    this.rounds.set(id, round);
    return round;
  }

  async updateRound(id: string, updates: Partial<Round>): Promise<Round | undefined> {
    const round = this.rounds.get(id);
    if (!round) return undefined;
    
    const updatedRound = { ...round, ...updates };
    this.rounds.set(id, updatedRound);
    return updatedRound;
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
    const winner: Winner = {
      ...insertWinner,
      id,
      timestamp: new Date(),
    };
    this.winners.set(id, winner);
    return winner;
  }

  async getRecentWinners(limit: number = 10): Promise<Winner[]> {
    return Array.from(this.winners.values())
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }
}

export const storage = new MemStorage();
