# Design Guidelines: HTTPOT - ASCII Terminal Theme

## Design Approach

**ASCII/Terminal Aesthetic**: Inspired by classic DOS terminals, hacker culture, and retro computing. The design embraces monospace typography, ASCII box-drawing characters, and terminal color schemes to create a nostalgic yet functional crypto lottery experience.

**Core Principles**:
- **Terminal Authenticity**: Pure ASCII characters, monospace fonts, terminal colors
- **Retro Computing**: DOS/Unix terminal aesthetic with modern usability
- **Text-Based Interface**: Minimal graphics, maximum character-based design
- **Hacker Culture**: Green-on-black or amber-on-black color schemes

---

## Typography System

**Primary Font**: JetBrains Mono (monospace only)
- All text uses monospace font for authentic terminal feel
- Hero Jackpot Amount: 700 weight, 5rem (80px) desktop / 3rem mobile
- Section Headers: 700 weight, 2rem (32px) desktop / 1.5rem mobile  
- Body Text: 400 weight, 1rem (16px)
- Micro Copy: 400 weight, 0.875rem (14px)

**ASCII Art Elements**:
- Box-drawing characters: ┌─┐│└─┘├─┤┬┴
- Decorative: ═ ║ ╔ ╗ ╚ ╝ ╠ ╣ ╦ ╩ ╬
- Bullets: • ◆ ► ▪ ▸
- Separators: ─ ━ ═ ·

**Number Formatting**: 
- Always use tabular-nums for aligned digits
- Monospace ensures perfect alignment naturally

---

## Color System

**Terminal Green Theme** (Primary):
- Background: #0a0a0a (nearly black)
- Foreground: #00ff00 (bright green)
- Muted: #00aa00 (darker green)
- Accent: #00ffaa (cyan-green)
- Border: #004400 (very dark green)

**Terminal Amber Theme** (Alternative):
- Background: #0a0a0a (nearly black)
- Foreground: #ffb000 (amber)
- Muted: #aa7700 (darker amber)
- Accent: #ffd700 (gold)
- Border: #443300 (very dark amber)

**Semantic Colors**:
- Success: #00ff00 (green)
- Warning: #ffaa00 (orange)
- Error: #ff0000 (red)
- Info: #00aaff (blue)

---

## ASCII Box Components

**Card/Container Pattern**:
```
┌─────────────────────────┐
│ TITLE                   │
├─────────────────────────┤
│ Content goes here       │
│                         │
└─────────────────────────┘
```

**Stats Display**:
```
╔═══════════════════════════╗
║  JACKPOT POOL: 1.50 SOL   ║
╚═══════════════════════════╝
```

**Separator Lines**:
```
────────────────────────────
════════════════════════════
```

---

## Layout System

**Spacing Scale**: Tailwind units of **2, 3, 4, 6, 8, 12**
- Tighter spacing for terminal aesthetic
- Component padding: p-4 (cards), p-6 (containers)
- Section spacing: py-12 (mobile), py-16 (desktop)
- Element gaps: gap-3 (tight), gap-6 (sections)

**Container Strategy**:
- Max-width: max-w-6xl for main content
- Full-width ASCII borders
- Monospace grid alignment

---

## Component Library

### Hero Section
**ASCII Art Header**:
```
╔═══════════════════════════════════════╗
║                                       ║
║       H T T P O T   L O T T O         ║
║                                       ║
║         JACKPOT: XX.XX SOL            ║
║                                       ║
╚═══════════════════════════════════════╝
```

### Entry Cards
```
┌─────────────────────┐
│ ENTRY #001          │
│ wallet: 0x1234...   │
│ amount: 0.05 SOL    │
│ time: 14:23:45      │
└─────────────────────┘
```

### Buttons
```
[ ENTER JACKPOT ]
[ HOW IT WORKS  ]
[    CANCEL     ]
```

### Stats Dashboard
```
╔════════════════╗  ╔════════════════╗  ╔════════════════╗
║ TOTAL POOL     ║  ║ TOTAL ENTRIES  ║  ║ TIME LEFT      ║
║ 1.50 SOL       ║  ║ 30 PLAYERS     ║  ║ 12:34          ║
╚════════════════╝  ╚════════════════╝  ╚════════════════╝
```

---

## Interactive States

**Button States**:
- Default: `[ BUTTON TEXT ]`
- Hover: `► [ BUTTON TEXT ] ◄`
- Active: `▸ [ BUTTON TEXT ] ◂`
- Loading: `[ ▪ ▪ ▪ LOADING... ]`
- Success: `[ ✓ SUCCESS ]`
- Error: `[ ✗ ERROR ]`

**Loading Indicators**:
- Spinner: `|`, `/`, `─`, `\` (rotating)
- Progress: `[████░░░░░░] 40%`
- Dots: `Loading...`, `Loading.  `, `Loading.. `

---

## ASCII Decorations

**Headers**:
```
╔════════════════════════════════════════╗
║        SECTION TITLE                   ║
╚════════════════════════════════════════╝
```

**Dividers**:
```
════════════════════════════════════════════
────────────────────────────────────────────
• • • • • • • • • • • • • • • • • • • • • •
```

**Lists**:
```
► Item one
► Item two
► Item three
```

**Tables**:
```
┌──────────┬──────────┬──────────┐
│ WALLET   │ AMOUNT   │ TIME     │
├──────────┼──────────┼──────────┤
│ 0x1234   │ 0.05 SOL │ 14:23    │
└──────────┴──────────┴──────────┘
```

---

## Animation Budget

**Permitted**:
1. Text cursor blink (terminal caret)
2. Loading spinner rotation
3. Text typing effect (optional)
4. Simple fade in/out (instant)

**Prohibited**:
- Smooth transitions
- Gradients
- Shadows
- Complex animations

---

## Responsive Breakpoints

- **Mobile** (< 768px): Simplified ASCII, smaller boxes
- **Tablet** (768px - 1024px): Medium ASCII art
- **Desktop** (> 1024px): Full ASCII art experience

**Mobile Considerations**:
- Smaller ASCII boxes
- Simplified borders
- Maintained monospace alignment

---

## Trust & Transparency

**Blockchain Verification**:
```
┌─────────────────────────────────┐
│ TX: 0x1234...5678               │
│ BLOCK: #12345678                │
│ STATUS: ✓ CONFIRMED             │
│ [ VIEW ON SOLSCAN ]             │
└─────────────────────────────────┘
```

This ASCII theme creates an authentic terminal experience that appeals to crypto/hacker culture while maintaining full functionality of the lottery platform.
