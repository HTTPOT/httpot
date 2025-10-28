# x402 Jackpot - Solana Lottery Platform

## Overview
x402 Jackpot is a Solana-based lottery application leveraging the x402 HTTP Payment Protocol for instant micropayments. Users enter a jackpot pool by paying 0.01 SOL, verified via blockchain. A single winner is selected using provably fair Solana blockhash randomness and instantly receives the entire pool. The project aims to provide a transparent, instant, and secure lottery experience on the Solana blockchain with a focus on ease of use and provable fairness.

## User Preferences
I prefer detailed explanations.
Ask before making major changes.
I want iterative development.
I prefer simple language.
I like functional programming.
Do not make changes to the folder `Z`.
Do not make changes to the file `Y`.

## System Architecture
The application uses a **React + TypeScript** frontend with Wouter, TanStack Query, Tailwind CSS, and Shadcn UI. The backend is an **Express.js + TypeScript** server utilizing the `@solana/web3.js` SDK. **PostgreSQL with Drizzle ORM** serves as the persistent database. The core blockchain integration is with **Solana (mainnet)**, implementing the **x402 HTTP Payment Protocol** (RFC 402).

**UI/UX Decisions:**
The design follows a premium lottery aesthetic with purple/blue/cyan gradients, Inter and JetBrains Mono typography, consistent spacing, custom Shadcn UI components, and subtle animations (e.g., confetti on winner announcement). A responsive, mobile-first approach is employed.

**Technical Implementations & Feature Specifications:**
- **x402 Payment Protocol**: HTTP-based payment flow without requiring direct wallet connection UI for initial payment.
- **Blockchain Verification**: All payments are verified on the Solana blockchain for amount (exactly 0.01 SOL), recipient, and confirmation status, including robust replay attack protection and instruction-level validation (e.g., verifying `SystemProgram.transfer` instruction and exact lamport amount).
- **SPL Token Gating**: Entry verification includes checking if the sender wallet holds a minimum SPL token balance (configured via `REQUIRED_SPL_TOKEN_MINT` and `REQUIRED_TOKEN_BALANCE` environment variables). Currently set to require 500,000 tokens of mint address `3g5HGDWjKhX622BDS8PPXtHHHZTxQqPGmq2TJ9fppump`.
- **Provably Fair Randomness**: Winner selection uses Solana blockhash for verifiable, deterministic randomness.
- **Automated Payouts**: Winners receive SOL directly from the pool keypair via blockchain transfer.
- **Real-time Updates**: Data refreshes every 3-5 seconds using TanStack Query.
- **Persistent Storage**: All jackpot data (rounds, entries, winners, used signatures) persists across server restarts using PostgreSQL.
- **Automated Round Management**: An auto-draw timer (15 minutes) triggers winner selection and new round creation.
- **Entry Reset System**: Recent entries display only shows entries from the current active round, automatically resetting when a new round starts after each draw.
- **Informational Content**: A dedicated "How It Works" page explains the x402 protocol, Solana integration, and lottery mechanics.
- **Streamlined UI**: Clean production interface without FAQ sections or footer, focusing on core jackpot functionality.

**System Design Choices:**
- **Full-stack TypeScript**: Ensures type safety across the entire application.
- **Modular Structure**: Clear separation between client, server, and shared components.
- **API Endpoints**: Defined for current jackpot status, entry submission (x402 protocol), recent entries, current round entries, drawing winners, and recent winners.
- **Security Focus**: Production mode enforces strict blockchain verification, replay attack protection, and exact lamports validation. A disabled-by-default `DEMO_MODE` exists for development/testing only.
- **Database Architecture**: PostgreSQL tables for `rounds`, `entries`, `winners`, and `used_signatures` ensure data integrity and persistence.

## External Dependencies
- **Solana Blockchain**: Primary blockchain for all transactions, payments, and randomness.
- **@solana/web3.js SDK**: Used for interacting with the Solana blockchain (transaction verification, sending SOL).
- **PostgreSQL**: Relational database for persistent storage.
- **Drizzle ORM**: ORM for interacting with PostgreSQL.
- **x402 HTTP Payment Protocol (RFC 402)**: The underlying payment standard implemented for micropayments.
- **TanStack Query**: For data fetching, caching, and real-time updates in the frontend.
- **Wouter**: Client-side routing library for the React frontend.
- **Tailwind CSS**: Utility-first CSS framework for styling.
- **Shadcn UI**: UI component library.
- **Express.js**: Backend web application framework.