# HTTPOT - Solana Lottery Platform

## Overview
HTTPOT is a Solana-based lottery application leveraging the x402 HTTP Payment Protocol for instant micropayments. Users enter a jackpot pool by paying 0.05 SOL, verified via blockchain. A single winner is selected using provably fair Solana blockhash randomness and instantly receives the entire pool. The project aims to provide a transparent, instant, and secure lottery experience on the Solana blockchain with a focus on ease of use and provable fairness.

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
The design follows a vintage computer terminal aesthetic with white (#FFFFFF) text on black background, JetBrains Mono monospace typography, clean centered layouts, and minimal design without clutter. The interface is presented in an old white/beige computer frame with visible borders, simulating a classic desktop computer. The terminal screen has a fixed height with scrollable content area, always keeping the computer frame's bottom border visible. Navigation buttons (HOME, HOW IT WORKS) and x402 badge are integrated into the terminal title bar at the top alongside the traditional red/yellow/green window control dots. The loading screen features HTTPOT ASCII art with subtitle "THE FIRST x402 JACKPOT VIA PAYAI FACILITATOR" and a simple white loading bar that auto-transitions to the home page. Emphasizes the PAYAI facilitator and x402 protocol prominently throughout the interface.

**Technical Implementations & Feature Specifications:**
- **x402 Payment Protocol**: HTTP-based payment flow without requiring direct wallet connection UI for initial payment.
- **Blockchain Verification**: All payments are verified on the Solana blockchain for amount (exactly 0.05 SOL), recipient, and confirmation status, including robust replay attack protection and instruction-level validation (e.g., verifying `SystemProgram.transfer` instruction and exact lamport amount).
- **Jackpot Pool Wallet**: All entries are sent to the jackpot pool address `6PH4LUjtDF21JBM5YH9eqrHWHeiPQYhnahVRphoukPEC` (derived from the `JACKPOT_POOL_SECRET_KEY` environment variable).
- **SPL Token Gating**: Entry verification includes checking if the sender wallet holds a minimum SPL token balance (configured via `REQUIRED_SPL_TOKEN_MINT` and `REQUIRED_TOKEN_BALANCE` environment variables). Currently set to require 500,000 tokens of mint address `B3mE4bqCV1arx8K5CyaKkjEPXPyQ3S8w88M3J2vvcvbB`.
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