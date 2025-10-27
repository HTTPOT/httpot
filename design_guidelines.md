# Design Guidelines: x402 Jackpot - Solana Lottery Platform

## Design Approach

**Reference-Based Approach**: Drawing inspiration from premium crypto platforms (Polymarket, Stake.com) combined with lottery excitement mechanics. The design balances trust, transparency, and excitement to create confidence in the fair gambling experience while leveraging Web3's provably fair nature.

**Core Principles**:
- **Trust Through Transparency**: Blockchain verification visible, real-time updates, clear odds
- **Excitement Without Chaos**: Bold visual hierarchy, controlled animations, premium feel
- **Instant Clarity**: User understands the game within 3 seconds of landing

---

## Typography System

**Primary Font**: Inter (via Google Fonts CDN)
- Hero Jackpot Amount: 900 weight, 6rem (96px) desktop / 3.5rem mobile
- Section Headers: 700 weight, 2.5rem (40px) desktop / 2rem mobile  
- Entry Price/CTAs: 600 weight, 1.25rem (20px)
- Body Text: 400 weight, 1rem (16px)
- Micro Copy (timestamps, addresses): 400 weight, 0.875rem (14px)

**Monospace Font**: JetBrains Mono (for wallet addresses, transaction hashes, amounts)
- Wallet/TX Display: 500 weight, 0.875rem (14px)

**Number Formatting**: 
- Always use tabular-nums utility for aligned digits
- Currency amounts get explicit decimals (0.01 SOL, never .01)

---

## Layout System

**Spacing Scale**: Tailwind units of **2, 4, 6, 8, 12, 16, 20, 24**
- Component padding: p-6 (cards), p-8 (containers)
- Section spacing: py-16 (mobile), py-24 (desktop)
- Element gaps: gap-4 (tight groups), gap-8 (related sections), gap-12 (distinct sections)

**Container Strategy**:
- Max-width: max-w-7xl for main content
- Full-width sections: Hero, live entries feed
- Constrained: How it works, FAQ (max-w-4xl)

**Grid Patterns**:
- Desktop stats: 4 columns (grid-cols-4)
- Recent winners: 3 columns (grid-cols-3)
- Mobile: Always single column (grid-cols-1)

---

## Component Library

### Hero Section (Full Viewport Impact)
**Structure**:
- Dominant jackpot amount display (center-focused, 80vh minimum height)
- Live participant count ticker
- Single prominent "Enter Jackpot" CTA (large, glowing effect)
- Entry price clearly visible below CTA
- Subtle animated gradient background (purple/blue theme)
- Countdown timer to next draw (if applicable)

**Wallet Connection**: 
- Top-right fixed position
- Two states: "Connect Wallet" (outlined) / Wallet address (filled with balance)
- Truncated address format: 0x1234...5678

### Live Entries Feed
**Layout**: Horizontal scrolling ticker (desktop) / Vertical list (mobile)
- Entry card: Wallet address (truncated) + Timestamp + Entry number
- Auto-scrolling animation (3-second intervals)
- Glass morphism effect (backdrop-blur-md, bg-white/5)
- Hover state reveals full wallet address

### Statistics Dashboard
**4-Column Grid** (responsive to 2-col, then 1-col):
1. **Total Jackpot Pool** - Largest emphasis
2. **Total Entries** - Secondary
3. **Odds to Win** - Calculated live (1 in X)
4. **Time to Draw** - Countdown

Each stat card:
- Large number (text-4xl, font-bold, tabular-nums)
- Label below (text-sm, opacity-70)
- Icon above number (32px, subtle gradient)

### Recent Winners Section
**3-Column Grid**:
- Winner card: Wallet address + Amount won + Timestamp + "View on Explorer" link
- Winner gets crown icon
- Transaction hash links to Solscan
- Chronological order (most recent first)

### How It Works
**Step-by-step visual flow**:
- 3 large numbered steps (1. Connect, 2. Pay, 3. Win)
- Icon above each step (wallet, currency, trophy - 64px size)
- Short description (2-3 lines max)
- Subtle connecting lines between steps (desktop only)

### Entry Action Panel (Sticky on Scroll)
**Fixed bottom on mobile / Sidebar on desktop**:
- Current entry price (0.01 SOL + USD equivalent)
- "Enter Now" primary button (full-width mobile, fixed-width desktop)
- Secondary info: Gas estimate, Transaction speed
- Wallet balance check (prevents insufficient funds)

### FAQ Section
**Accordion pattern**:
- Questions about: How winner chosen, Payment verification, Odds calculation, Withdrawal process
- Expandable with smooth animation
- Links to Solana explorer for transparency

### Footer
**Comprehensive navigation**:
- Smart contract address (verified link)
- Audit report link (if available)
- Social links (Twitter/X, Discord, Telegram)
- Legal: Terms, Responsible Gaming, Provably Fair explanation
- "Powered by Solana" badge

---

## Interactive States

**Primary CTA (Enter Jackpot Button)**:
- Default: Solid fill, large shadow
- Hover: Subtle scale (scale-105), enhanced glow
- Active: Scale down (scale-95)
- Loading: Spinner with "Processing..." text
- Success: Checkmark with "Entry Confirmed"
- Error: Shake animation with error message

**Wallet Connection Flow**:
- Disconnected: "Connect Wallet" button
- Connecting: Loading spinner in button
- Connected: Display truncated address with dropdown (disconnect, copy address, view balance)

**Real-time Updates**:
- New entry: Toast notification slides in top-right
- Jackpot increase: Number count-up animation
- Winner announcement: Full-screen confetti + modal overlay

---

## Images

**Hero Background**: 
- Abstract 3D gradient mesh (purple to blue to cyan spectrum)
- Subtle animated movement (slow parallax on scroll)
- Optional: Solana logo pattern in background (very subtle, 5% opacity)

**Icon Set**:
- Wallet, Currency/Coin, Trophy, Clock, Chart, Check, Users icons
- Source: Heroicons (outline style for UI, solid for emphasis)
- Size: 24px standard, 32px for stats, 64px for "How It Works"

**Winner Celebration**:
- Confetti animation library (canvas-confetti.js)
- Trophy/medal graphics for winner cards
- No custom illustrations needed - rely on iconography and typography

---

## Accessibility & Performance

**Keyboard Navigation**:
- All interactive elements accessible via Tab
- Enter/Space activates buttons
- Escape closes modals
- Focus indicators: 2px outline with 4px offset

**Screen Reader Support**:
- ARIA labels on all wallet addresses (full address read)
- Live region announcements for jackpot changes
- Button states announced ("Processing entry payment")

**Loading States**:
- Skeleton loaders for initial data fetch
- Shimmer animation for pending blockchain confirmations
- Error boundaries with retry options

---

## Animation Budget (Minimal Use)

**Permitted Animations**:
1. Jackpot number count-up on page load (1 second duration)
2. Entry feed auto-scroll (smooth, continuous)
3. Winner confetti (one-time celebration)
4. CTA button hover/active states (instant)
5. Modal fade in/out (200ms)

**Prohibited**:
- Background particle effects
- Excessive parallax
- Rotating/spinning elements
- Autoplay videos

---

## Trust & Transparency Elements

**Blockchain Verification UI**:
- "View on Solscan" links for all transactions
- Smart contract address always visible in footer
- Block height + timestamp for each entry
- Gas fee transparency (show exact cost before entry)

**Provably Fair Section**:
- Explanation of random selection mechanism
- Link to open-source contract code
- Audit badge (if applicable)
- FAQ entry explaining cryptographic fairness

---

## Responsive Breakpoints

- **Mobile** (< 768px): Single column, stacked layout, sticky bottom CTA
- **Tablet** (768px - 1024px): 2-column grids, side-by-side stats
- **Desktop** (> 1024px): Full multi-column layouts, sidebar entry panel

**Mobile-Specific Considerations**:
- Larger touch targets (min 48px height)
- Simplified wallet address display (first/last 4 chars)
- Bottom sheet for wallet connection (not dropdown)
- Jackpot amount scales down gracefully (maintain readability)

This design creates a premium, trustworthy lottery experience that leverages Solana's speed and transparency while maintaining visual excitement appropriate for a jackpot platform.