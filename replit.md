# x402 Jackpot - Solana Lottery Platform

## Project Overview
x402 Jackpot is a Solana-based lottery application using the **x402 HTTP Payment Protocol** for instant micropayments. Users pay exactly 0.01 SOL to enter a jackpot pool via blockchain-verified payments. One random winner is selected using provably fair Solana blockhash randomness and receives the entire pool instantly.

## Tech Stack
- **Frontend**: React + TypeScript, Wouter (routing), TanStack Query (data fetching), Tailwind CSS + Shadcn UI
- **Backend**: Express.js + TypeScript with @solana/web3.js SDK
- **Storage**: In-memory storage (MemStorage) for development
- **Blockchain**: Solana (devnet for testing, mainnet-ready)
- **Payment Protocol**: x402 (RFC 402 - Payment Required)

## Project Structure
```
├── client/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── home.tsx          # Main landing page with jackpot features
│   │   │   ├── how-it-works.tsx  # Dedicated informational page explaining x402, Solana, and lottery mechanics
│   │   │   └── not-found.tsx     # 404 page
│   │   ├── components/
│   │   │   ├── navigation.tsx    # Shared navigation header with routing
│   │   │   └── ui/               # Shadcn UI components
│   │   ├── lib/
│   │   │   ├── wallet-context.tsx # Simulated Solana wallet provider
│   │   │   └── queryClient.ts     # TanStack Query configuration
│   │   ├── App.tsx                # Root component with providers and routes
│   │   └── index.css              # Global styles with design tokens
├── server/
│   ├── routes.ts                  # API endpoints for jackpot operations
│   └── storage.ts                 # In-memory data storage interface
├── shared/
│   └── schema.ts                  # Shared data models and types
└── design_guidelines.md           # Comprehensive design system documentation
```

## Key Features

### User Features
1. **x402 Payment Protocol**: HTTP-based payment flow - no wallet connection UI required
2. **Blockchain Verification**: All payments verified on Solana blockchain before entry creation
3. **Entry System**: Pay exactly 0.01 SOL to jackpot pool address via any Solana wallet
4. **Live Statistics**: Real-time dashboard showing total pool, entry count, odds, and draw status
5. **Recent Entries Feed**: Auto-updating list of verified blockchain entries
6. **Winner Announcements**: Real payouts with verifiable Solana transaction signatures
7. **Provably Fair**: Winner selected using Solana blockhash for verifiable randomness
8. **Navigation System**: Dedicated header with Home and How It Works page links using wouter routing
9. **Informational Page**: Comprehensive "How It Works" page explaining x402 protocol, Solana integration, security features, and lottery mechanics

### Technical Features
1. **x402 Protocol Handshake**: 402 Payment Required → Payment → X-PAYMENT Header Verification
2. **On-chain Verification**: Transaction amount, recipient, and confirmation status verified via Solana SDK
3. **Automated Payouts**: Winners receive SOL directly from pool keypair via blockchain transfer
4. **Provably Fair Randomness**: Solana blockhash used for deterministic, verifiable winner selection
5. **Real-time Updates**: Data refreshes every 3-5 seconds using TanStack Query
6. **Responsive Design**: Mobile-first approach with breakpoints for tablet and desktop
7. **Error Handling**: Toast notifications for all user actions with detailed blockchain feedback

## Data Models

### Entry
- `id`: Unique entry identifier
- `walletAddress`: Solana wallet address of participant
- `amount`: Entry amount (0.01 SOL)
- `transactionSignature`: Solana transaction hash
- `roundId`: Associated jackpot round
- `timestamp`: Entry creation time

### Round
- `id`: Unique round identifier
- `totalPool`: Accumulated SOL in current round
- `entryCount`: Number of participants
- `status`: "active" or "completed"
- `winnerAddress`: Winner's wallet (if completed)
- `winnerTransactionSignature`: Payout transaction hash
- `createdAt`: Round start time
- `completedAt`: Round end time

### Winner
- `id`: Unique winner identifier
- `walletAddress`: Winner's Solana wallet
- `amount`: Prize amount (total pool)
- `roundId`: Associated round
- `transactionSignature`: Payout transaction hash
- `timestamp`: Win time

## x402 Payment Protocol

The application implements RFC 402 (Payment Required) for HTTP-based micropayments:

### Payment Flow
1. **Client Request**: POST /api/entries without X-PAYMENT header
2. **402 Challenge**: Server responds with 402 Payment Required + Solana payment details
3. **Payment**: Client sends 0.01 SOL to provided Solana address (using any wallet/exchange)
4. **Verification Request**: Client resends POST /api/entries with transaction signature in X-PAYMENT header
5. **Blockchain Verification**: Server verifies transaction on Solana blockchain
6. **Entry Creation**: Server creates entry after successful payment verification

### Blockchain Verification (Security-Hardened)
For each payment, the backend performs comprehensive security validation:

**Replay Attack Protection:**
- Maintains `usedSignatures` Set to track all processed transaction signatures
- Rejects duplicate signatures immediately (before blockchain verification)
- Prevents unlimited entries from a single payment

**Instruction-Level Validation:**
- Parses transaction.message.compiledInstructions
- Verifies SystemProgram ID (11111...1)
- Searches for SystemProgram.transfer instruction to jackpot pool
- Decodes base64 instruction data
- Validates instruction type is 2 (Transfer)
- **Strict lamports comparison: requires exactly 10,000,000 lamports (0.01 SOL)**
- Extracts sender from transfer instruction's fromPubkey
- No floating-point tolerance (prevents underpayment/overpayment attacks)

**Transaction Validation:**
- Verifies transaction exists and is confirmed on Solana network
- Checks transaction succeeded (no errors)
- Validates recipient matches jackpot pool address
- Records sender address from verified transfer instruction

## API Endpoints

### GET /api/jackpot/current
Returns current active jackpot round data including total pool and entry count.

### POST /api/entries
**x402 Payment Protocol Endpoint**

Without X-PAYMENT header:
- Returns 402 Payment Required with Solana payment details

With X-PAYMENT header:
- Verifies transaction on Solana blockchain
- Creates entry if payment valid
- Returns entry object

### GET /api/entries/recent
Returns the most recent blockchain-verified jackpot entries across all rounds (default: 10).

### GET /api/entries/current
Returns all entries for the current active round.

### POST /api/jackpot/draw
Selects random winner using Solana blockhash for provable fairness, sends real SOL payout via blockchain transfer, and starts a new round.

### GET /api/winners/recent
Returns recent winners with real Solana payout transaction signatures (default: 10).

## Design System

The application follows a premium lottery aesthetic with:
- **Color Palette**: Purple/blue/cyan gradients for primary actions
- **Typography**: Inter for UI text, JetBrains Mono for wallet addresses and amounts
- **Spacing**: Consistent 4/8/12/16/24px scale
- **Components**: Shadcn UI with custom hover/active states
- **Animations**: Subtle transitions, confetti on winner announcement

See `design_guidelines.md` for comprehensive design documentation.

## User Flow

1. **Landing**: User sees current jackpot pool, jackpot address, and recent activity
2. **Click Enter**: User clicks "Enter Jackpot" button
3. **402 Challenge**: Frontend receives 402 Payment Required with Solana payment details
4. **Payment**: User sends 0.01 SOL to jackpot pool address (using any Solana wallet)
5. **Verification**: Frontend submits transaction signature in X-PAYMENT header
6. **Blockchain Check**: Backend verifies payment on Solana network
7. **Entry Confirmed**: Entry appears in recent entries feed with verified transaction
8. **Draw**: Winner selected using Solana blockhash (provably fair randomness)
9. **Payout**: Winner receives SOL via real blockchain transfer from pool keypair
10. **Celebrate**: Winner announced with confetti, transaction viewable on Solscan

## Development Notes

### Security Configuration

**Demo Mode** (development/testing only):
- **DISABLED BY DEFAULT** for production safety
- Must explicitly set `ENABLE_DEMO_MODE=true` environment variable
- When enabled: signatures starting with "x402_" bypass blockchain verification
- Mock addresses used for sender (e.g., "Demo123...")
- Payouts simulated with demo transaction signatures
- ⚠️ **NEVER enable in production** - allows free entries without payment

**Production Mode** (default):
- Real Solana transaction signatures required
- Full instruction-level blockchain verification
- Replay attack protection active
- Strict lamports validation (exactly 10,000,000 lamports)
- Real payouts sent from pool keypair to winner's address
- Winner selection using Solana blockhash for provable fairness

### Blockchain Integration
- **Network**: Solana devnet (configurable via SOLANA_NETWORK env var)
- **Pool Keypair**: Generated at startup (production: load from secure environment)
- **Verification**: @solana/web3.js SDK with instruction-level validation
- **Security Features**:
  - Replay attack prevention (usedSignatures tracking)
  - Strict lamports validation (10,000,000 lamports exactly)
  - SystemProgram.transfer instruction parsing
  - Demo mode gating (disabled by default)
- **Payouts**: SystemProgram.transfer() with sendAndConfirmTransaction()
- **Randomness**: Latest blockhash for deterministic, verifiable winner selection

### Production Considerations
- Integrate real Solana wallet adapters (@solana/wallet-adapter-react)
- Implement actual SOL transfer transactions using @solana/web3.js
- Use Solana's blockhash for provably fair randomness
- Migrate to PostgreSQL for persistent data storage
- Add smart contract for decentralized jackpot management
- Implement automated draw scheduling
- Add transaction fee handling
- Implement withdrawal functionality for platform fees

## Testing the Application

1. Start the server: `npm run dev`
2. Open browser and navigate to the app
3. Click "Connect Wallet" to simulate wallet connection
4. Click "Enter Jackpot" to add an entry (simulated 0.01 SOL payment)
5. Add multiple entries from different "wallets"
6. Click "Draw Winner (Test)" to trigger random selection
7. Observe winner announcement and pool reset

## Recent Changes

### Phase 5: UI Navigation & Informational Pages (October 27, 2025)
- Created dedicated "How It Works" page at /how-it-works with comprehensive documentation
- Added Navigation component with links to Home and How It Works pages using wouter routing
- Removed "How It Works" accordion section from homepage (content moved to dedicated page)
- Improved homepage UI: reduced padding, cleaner layout, enhanced visual hierarchy
- Fixed nested anchor tag issues in navigation for proper HTML structure
- Updated footer links to use wouter's Link component for client-side routing
- Added better section headings with descriptions throughout homepage

### Phase 4: Persistent Wallet & Auto-Draw Timer (October 27, 2025)
- Implemented persistent jackpot pool wallet: keypair stored in JACKPOT_POOL_SECRET_KEY environment variable (base64 encoded)
- Wallet address (DLiciyuupw23xrtkDhLGXu3GUWjn3C3kQoJsHBe4CiDR) persists across server restarts
- Added 15-minute auto-draw timer: checks every 60 seconds, automatically draws winner if round age >= 15 minutes
- Auto-draw logic: selects winner using Solana blockhash, sends real SOL payout, completes round, creates new round
- Round reset preserves wallet keypair while resetting pool and entry count
- Frontend countdown timer: displays time remaining until next auto-draw in mm:ss format
- Backend calculates `timeRemaining = max(0, 900000ms - roundAge)` and sends to frontend via /api/jackpot/current
- Timer updates every 5 seconds via TanStack Query refetch interval
- Added `completeRound()` method to storage interface supporting nullable winner parameters (for rounds with no entries)

### Phase 1: Initial Implementation
- Full-stack TypeScript architecture with Express backend and React frontend
- Complete jackpot entry and winner selection system with in-memory storage
- Premium lottery-themed landing page with all required sections
- Real-time data fetching with auto-refresh (3-5 second intervals)
- Simulated Phantom wallet integration with demo fallback mode

### Phase 2: Design Refinement
- Removed all emoji from UI per design guidelines
- Added comprehensive data-testid attributes for testing
- Implemented proper confetti animation with 60 falling Sparkles particles
- Custom keyframe animation (translateY, rotate, fade-out) for realistic confetti effect
- Removed custom button hover/active states per design system

### Phase 3: Bug Fixes & Testing
- Fixed missing roundId in entry submission (POST /api/entries)
- Added defensive null checking for draw winner response handling
- Completed end-to-end testing with playwright validation
- Verified complete user journey: connect → enter → draw → celebrate → reset
- All core flows working: wallet connection, entry submission, winner selection, confetti display, pool reset

## Testing Status
✅ **All Tests Passing**
- Wallet connection flow validated
- Entry submission with proper roundId inclusion
- Winner selection and announcement working
- Confetti animation displaying correctly (60 particles, rotation, fade-out)
- Toast notifications functioning for all actions
- Data refresh and query invalidation working
- Pool reset and new round creation verified
