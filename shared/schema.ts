import { pgTable, text, varchar, timestamp, decimal, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Jackpot entry schema
export const entries = pgTable("entries", {
  id: varchar("id").primaryKey(),
  walletAddress: text("wallet_address").notNull(),
  amount: decimal("amount", { precision: 18, scale: 9 }).notNull(),
  transactionSignature: text("transaction_signature").notNull(),
  roundId: varchar("round_id").notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

export const insertEntrySchema = createInsertSchema(entries).omit({
  id: true,
  timestamp: true,
});

export type InsertEntry = z.infer<typeof insertEntrySchema>;
export type Entry = typeof entries.$inferSelect;

// Jackpot round schema
export const rounds = pgTable("rounds", {
  id: varchar("id").primaryKey(),
  totalPool: decimal("total_pool", { precision: 18, scale: 9 }).notNull().default("0"),
  entryCount: integer("entry_count").notNull().default(0),
  status: text("status").notNull().default("active"), // active, completed
  winnerAddress: text("winner_address"),
  winnerTransactionSignature: text("winner_transaction_signature"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const insertRoundSchema = createInsertSchema(rounds).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export type InsertRound = z.infer<typeof insertRoundSchema>;
export type Round = typeof rounds.$inferSelect;

// Winner history schema
export const winners = pgTable("winners", {
  id: varchar("id").primaryKey(),
  walletAddress: text("wallet_address").notNull(),
  amount: decimal("amount", { precision: 18, scale: 9 }).notNull(),
  roundId: varchar("round_id").notNull(),
  transactionSignature: text("transaction_signature").notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

export const insertWinnerSchema = createInsertSchema(winners).omit({
  id: true,
  timestamp: true,
});

export type InsertWinner = z.infer<typeof insertWinnerSchema>;
export type Winner = typeof winners.$inferSelect;

// Used transaction signatures (prevent replay attacks across all rounds)
export const usedSignatures = pgTable("used_signatures", {
  signature: text("signature").primaryKey(),
  usedAt: timestamp("used_at").notNull().defaultNow(),
  roundId: varchar("round_id").notNull(),
});

export const insertUsedSignatureSchema = createInsertSchema(usedSignatures).omit({
  usedAt: true,
});

export type InsertUsedSignature = z.infer<typeof insertUsedSignatureSchema>;
export type UsedSignature = typeof usedSignatures.$inferSelect;
