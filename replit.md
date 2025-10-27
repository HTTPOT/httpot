# x402 Jackpot - Solana Lottery Platform

## Project Overview
x402 Jackpot is a Solana-based lottery application where users pay 0.01 SOL to enter a jackpot pool. One random winner is selected and receives the entire pool. The system emphasizes transparency, provable fairness, and instant payouts on the Solana blockchain.

## Tech Stack
- **Frontend**: React + TypeScript, Wouter (routing), TanStack Query (data fetching), Tailwind CSS + Shadcn UI
- **Backend**: Express.js + TypeScript
- **Storage**: In-memory storage (MemStorage) for development
- **Blockchain**: Solana (simulated wallet integration for demo)

## Project Structure
```
├── client/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── home.tsx          # Main landing page with all jackpot features
│   │   │   └── not-found.tsx     # 404 page
│   │   ├── lib/
│   │   │   ├── wallet-context.tsx # Simulated Solana wallet provider
│   │   │   └── queryClient.ts     # TanStack Query configuration
│   │   ├── components/ui/         # Shadcn UI components
│   │   ├── App.tsx                # Root component with providers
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
1. **Wallet Connection**: Simulated Solana wallet connection (Phantom/Solflare compatible)
2. **Entry System**: Pay exactly 0.01 SOL to enter the current jackpot round
3. **Live Statistics**: Real-time dashboard showing total pool, entry count, odds, and draw status
4. **Recent Entries Feed**: Auto-updating list of recent jackpot entries
5. **Winner Announcements**: Recent winners displayed with prize amounts and transaction links
6. **Provably Fair**: Transparent selection process explained in FAQ

### Technical Features
1. **Real-time Updates**: Data refreshes every 3-5 seconds using TanStack Query
2. **Responsive Design**: Mobile-first approach with breakpoints for tablet and desktop
3. **Loading States**: Beautiful skeleton loaders and spinners
4. **Error Handling**: Toast notifications for all user actions
5. **Accessibility**: Full keyboard navigation and screen reader support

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

## API Endpoints

### GET /api/jackpot/current
Returns current active jackpot round data including total pool and entry count.

### POST /api/entries
Submit a new jackpot entry. Requires wallet address, amount, and transaction signature.

### GET /api/entries/recent
Returns the most recent jackpot entries across all rounds (default: 10).

### GET /api/entries/current
Returns all entries for the current active round.

### POST /api/jackpot/draw
Selects a random winner from current round entries, pays out the prize, and starts a new round.

### GET /api/winners/recent
Returns recent winners with prize amounts and transaction details (default: 10).

## Design System

The application follows a premium lottery aesthetic with:
- **Color Palette**: Purple/blue/cyan gradients for primary actions
- **Typography**: Inter for UI text, JetBrains Mono for wallet addresses and amounts
- **Spacing**: Consistent 4/8/12/16/24px scale
- **Components**: Shadcn UI with custom hover/active states
- **Animations**: Subtle transitions, confetti on winner announcement

See `design_guidelines.md` for comprehensive design documentation.

## User Flow

1. **Landing**: User sees current jackpot pool and recent activity
2. **Connect**: Click "Connect Wallet" button to link Solana wallet
3. **Enter**: Click "Enter Jackpot" button to pay 0.01 SOL
4. **Confirm**: Transaction is signed and sent to blockchain
5. **Wait**: Entry appears in recent entries feed
6. **Draw**: Random winner selected (automated or manual trigger)
7. **Celebrate**: Winner announced with confetti, prize transferred instantly

## Development Notes

### Current Implementation
- Wallet integration is simulated for demo purposes
- Transaction signatures are mock data
- Winner selection uses Math.random() (would use Solana blockhash in production)
- All data stored in-memory (resets on server restart)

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
