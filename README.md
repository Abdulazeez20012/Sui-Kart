# 🏎️ SuiKart - AAA 3D Kart Racing dApp

<div align="center">

![SuiKart Logo](./assets/branding/logo.png)

**A global-standard, AAA-quality 3D multiplayer kart racing game powered by Sui blockchain**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Sui Network](https://img.shields.io/badge/Sui-Network-4DA2FF)](https://sui.io)

[Live Demo](#) | [Documentation](./docs) | [API Docs](./docs/api-spec.yaml) | [Pitch Deck](./pitch-deck.pdf)

</div>

---

## 🎮 What is SuiKart?

SuiKart is a fast, colorful, 3D multiplayer kart racer with **frictionless zkLogin onboarding**, **on-chain owned karts & upgrades**, an **on-chain-backed marketplace**, **anti-cheat race proofs (Seal)**, and **tournament mechanics** — all presented as a **Web2-grade game experience** with zero wallet popups.

### ✨ Key Features

- 🚀 **Frictionless Onboarding**: Sign in with Google/Apple via zkLogin (no wallet setup)
- 🏁 **Real-time Multiplayer**: 2-8 player races with server-authoritative physics
- 🎨 **On-Chain Assets**: Karts, upgrades, and skins as Sui objects in Kiosk custody
- 🛒 **Decentralized Marketplace**: Buy/sell items with DeepBook integration
- 🔒 **Anti-Cheat**: Seal-powered race proofs for tamper-proof results
- 🏆 **Tournaments**: Hourly competitions with on-chain rewards
- 🎯 **Web2 UX**: No crypto jargon, no wallet popups, just pure gaming

### 🛠️ Tech Stack

| Component | Technology |
|-----------|-----------|
| **Game Engine** | Babylon.js (WebGL) |
| **Frontend** | Next.js 14, TypeScript, TailwindCSS |
| **Multiplayer** | Colyseus, WebRTC |
| **Backend** | Node.js, Express, Prisma, Redis |
| **Blockchain** | Sui Move, zkLogin, Seal, DeepBook, Kiosk |
| **Database** | PostgreSQL, Redis |
| **DevOps** | Docker, GitHub Actions, Vercel |

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- Docker & Docker Compose
- Sui CLI ([installation guide](https://docs.sui.io/build/install))
- PostgreSQL 15+
- Redis 7+

### 1. Clone & Install

```bash
# Clone the repository
git clone https://github.com/yourusername/suikart.git
cd suikart

# Install dependencies for all packages
npm run install:all
```

### 2. Environment Setup

```bash
# Copy environment templates
cp frontend-nextjs/.env.example frontend-nextjs/.env.local
cp backend-api/.env.example backend-api/.env
cp multiplayer-server/.env.example multiplayer-server/.env

# Configure your environment variables
# - Add Sui RPC URLs
# - Add zkLogin OAuth credentials
# - Add database connection strings
```

### 3. Start Local Services

```bash
# Start PostgreSQL and Redis via Docker Compose
docker-compose up -d postgres redis

# Run database migrations
cd backend-api
npm run prisma:migrate

# Seed initial data
npm run seed
```

### 4. Deploy Sui Move Modules

```bash
cd sui-move

# Start local Sui network
sui start

# Deploy contracts (in a new terminal)
sui client publish --gas-budget 100000000
```

### 5. Start Development Servers

```bash
# Terminal 1: Backend API
cd backend-api
npm run dev

# Terminal 2: Multiplayer Server
cd multiplayer-server
npm run dev

# Terminal 3: Frontend
cd frontend-nextjs
npm run dev

# Terminal 4: Game Client Build Watcher
cd game-client
npm run dev
```

### 6. Play!

Open [http://localhost:3000](http://localhost:3000) and start racing! 🏁

---

## 📁 Project Structure

```
/suiKart
├── /frontend-nextjs          # Next.js 14 frontend (landing, profile, marketplace)
├── /game-client               # Babylon.js WebGL game engine
├── /multiplayer-server        # Colyseus multiplayer server
├── /backend-api               # Node.js REST API + Sui integration
├── /sui-move                  # Move smart contracts
├── /infrastructure            # Docker, K8s, CI/CD configs
├── /design-system             # Design tokens, Figma exports
├── /assets                    # 3D models, textures, UI assets
├── /tests                     # E2E, integration, load tests
├── /docs                      # Documentation
├── docker-compose.yml
├── package.json               # Root package with workspace scripts
└── README.md
```

---

## 🎯 Sui Primitives Integration

SuiKart showcases the full power of the Sui ecosystem:

### 🔐 zkLogin
One-click sign-in with Google/Apple that creates a Sui account under the hood — no wallet setup required.

### 🏪 Kiosk Protocol
All tradeable items (karts, upgrades, skins) are stored in Kiosk for secure, decentralized custody.

### 📊 DeepBook
Marketplace price discovery and swaps powered by Sui's native DEX protocol.

### 🛡️ Seal
Server-signed race snapshots create tamper-proof proofs stored on-chain for anti-cheat.

### 🌊 Streams (Optional)
Subscription-based tournament passes and VIP features.

### 🆔 SuiNS
Human-readable usernames for players (e.g., `racer123.sui`).

---

## 🧪 Testing

```bash
# Run all tests
npm run test

# Unit tests
npm run test:unit

# Integration tests
npm run test:integration

# E2E tests (requires all services running)
npm run test:e2e

# Load tests
npm run test:load

# Move module tests
cd sui-move
sui move test
```

---

## 🚢 Deployment

### Frontend (Vercel)

```bash
cd frontend-nextjs
vercel --prod
```

### Backend & Multiplayer (Docker)

```bash
# Build images
docker-compose build

# Deploy to your cloud provider
# See docs/deployment-guide.md for detailed instructions
```

### Sui Move (Testnet/Mainnet)

```bash
cd sui-move

# Switch to testnet
sui client switch --env testnet

# Publish
sui client publish --gas-budget 100000000
```

---

## 📚 Documentation

- [Setup Guide](./docs/setup-guide.md) - Detailed local setup instructions
- [Deployment Guide](./docs/deployment-guide.md) - Production deployment
- [API Documentation](./docs/api-spec.yaml) - OpenAPI specification
- [Move Modules](./docs/move-modules.md) - Smart contract documentation
- [Security Checklist](./docs/security-checklist.md) - Production security review
- [Demo Script](./docs/demo-script.md) - 2-minute demo walkthrough

---

## 🎨 Design System

SuiKart uses a modern, vibrant design language inspired by Apple, Nintendo, and contemporary web design.

**Color Palette:**
- Primary: `#0B6BFF` (Bright Blue)
- Accent: `#FF6B35` (Vibrant Orange)
- Dark: `#0F1724` (Navy)
- Light: `#F8FAFC` (Off-white)

**Typography:**
- Headlines: Satoshi
- Body: Inter

See [Design Tokens](./design-system/tokens.json) for complete specifications.

---

## 🤝 Contributing

We welcome contributions! Please see [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

---

## 📄 License

MIT License - see [LICENSE](./LICENSE) for details.

---

## 🙏 Acknowledgments

Built with ❤️ for the Sui ecosystem.

Special thanks to:
- [Sui Foundation](https://sui.io)
- [Babylon.js Team](https://www.babylonjs.com/)
- [Colyseus](https://colyseus.io/)

---

## 📞 Contact & Support

- **Discord**: [Join our community](#)
- **Twitter**: [@SuiKart](#)
- **Email**: hello@suikart.io

---

<div align="center">

**Ready to race? Let's go! 🏁**

</div>
