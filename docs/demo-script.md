# SuiKart - 3-Minute Demo Script

## Introduction (30 seconds)

"Welcome to SuiKart - a AAA-quality 3D kart racing game built on the Sui blockchain. Unlike traditional blockchain games, SuiKart feels completely like a Web2 game with zero wallet popups, while leveraging the full power of Sui's ecosystem under the hood."

## Feature Showcase (2 minutes)

### 1. Frictionless Onboarding (30 seconds)

**Demo**:
- Open landing page: `http://localhost:3000`
- Click "Sign in with Google"
- Show instant account creation
- Profile page appears with starter kart

**Script**:
"Notice there's no seed phrase, no wallet setup. Users sign in with Google or Apple, and zkLogin creates a Sui account behind the scenes. A starter kart is automatically minted and appears in their inventory."

### 2. On-Chain Assets (20 seconds)

**Demo**:
- Navigate to Profile → Inventory
- Show kart cards with stats
- Click on a kart to see details

**Script**:
"Every kart, upgrade, and skin is a real Sui object stored in a Kiosk for secure custody. Players truly own their assets and can trade them on the marketplace."

### 3. Marketplace (30 seconds)

**Demo**:
- Navigate to Marketplace
- Show item listings with prices
- Filter by rarity
- Show price chart (DeepBook integration)

**Script**:
"The marketplace integrates with DeepBook for price discovery. Players can buy and sell items with automatic swaps - no need to understand crypto or gas fees."

### 4. Racing & Anti-Cheat (30 seconds)

**Demo**:
- Navigate to Play
- Show matchmaking lobby
- Join a race (or show pre-recorded gameplay)
- After race, show results with Seal proof

**Script**:
"Races are multiplayer with server-authoritative physics. Every race generates a Seal proof - a cryptographic guarantee that results haven't been tampered with. This is stored on-chain for tournaments."

### 5. Tournaments (10 seconds)

**Demo**:
- Navigate to Tournaments
- Show active tournament with prize pool
- Show leaderboard

**Script**:
"Hourly tournaments with on-chain escrow. Entry fees go into a smart contract, and winners are automatically paid out via the Tournament Module."

## Technical Highlights (20 seconds)

**Show architecture diagram or code**:

"Under the hood, SuiKart showcases six Sui primitives:
- zkLogin for wallet-less sign-in
- Kiosk for secure asset custody
- DeepBook for marketplace liquidity
- Seal for anti-cheat proofs
- Move contracts for tournaments and asset logic
- SuiNS for human-readable usernames"

## Closing (10 seconds)

"SuiKart proves that blockchain games can feel just as smooth as traditional games while providing true ownership and trustless economies. This is the future of gaming on Sui."

---

## Demo Tips

### Before Recording
- Ensure all services are running (backend, multiplayer, frontend)
- Seed database with sample data for marketplace
- Have 2 browser windows ready for multiplayer demo
- Pre-render any 3D assets for smooth performance
- Test audio/screen recording setup

### During Recording
- Keep pace steady - 3 minutes goes fast
- Show, don't just tell - demonstrate features
- Highlight the "no wallet popup" UX
- Use smooth transitions between sections
- Have backup clips for multiplayer (in case of lag)

### Visual Highlights
- Zoom on zkLogin button → immediate profile
- Hover on kart cards to show animations
- Show Seal proof verification ✓ checkmark
- Highlight prize pool growing in tournament
- Show clean, modern UI throughout

### Post-Production
- Add background music (upbeat, energetic)
- Include text overlays for key points
- Show GitHub repo link at end
- Add captions for accessibility
- Export in 1080p or 4K

---

## Alternative: Live Demo Script

If presenting live instead of recording:

### Setup
- Have application open and logged in
- Open developer console to show on-chain events
- Have Sui Explorer open in another tab
- Prepare to show package ID and transactions

### Interactive Elements
- Invite audience member to try zkLogin
- Show real-time transaction on Sui Explorer
- Demonstrate multiplayer with audience
- Answer questions about architecture

### Technical Deep Dive (if time permits)
- Show Move module code
- Explain zkLogin flow diagram
- Demonstrate Seal proof verification
- Show DeepBook pool integration

---

## FAQ Preparation

Be ready to answer:

**Q: How much does it cost to play?**
A: Gas is sponsored by our backend for most actions. Users can play for free.

**Q: What if I want to use my own wallet?**
A: Advanced users can export their private key, but it's completely optional.

**Q: Is this live on mainnet?**
A: Currently on testnet. Mainnet launch planned after security audits.

**Q: Can I play on mobile?**
A: Yes! WebGL works on mobile browsers. Native apps coming soon.

**Q: How do you prevent cheating?**
A: Server-authoritative physics + Seal cryptographic proofs = trustless verification.

---

## Recording Checklist

- [ ] All services running and tested
- [ ] Sample data seeded in database
- [ ] Browser cache cleared for clean demo
- [ ] Screen recording software configured (1080p+ minimum)
- [ ] Audio levels tested
- [ ] Lighting and background suitable
- [ ] Script practiced 2-3 times
- [ ] Backup footage prepared (gameplay, UI shots)
- [ ] GitHub repo link ready to share
- [ ] Pitch deck PDFprepared
- [ ] Contact information for follow-ups

Good luck with your demo! 🏎️🎬
