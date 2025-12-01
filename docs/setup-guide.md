# SuiKart Setup Guide

This guide will help you set up SuiKart locally for development.

## Prerequisites

Before you begin, ensure you have the following installed:

### System Requirements
- **Operating System**: macOS, Linux, or Windows (with WSL2)
- **Node.js**: v18 or higher
- **npm**: v9 or higher
- **Docker**: Latest version
- **Docker Compose**: Latest version
- **PostgreSQL**: v15 or higher (or use Docker)
- **Redis**: v7 or higher (or use Docker)

### Sui Development Tools
- **Sui CLI**: [Installation guide](https://docs.sui.io/build/install)
- **Sui Wallet** (optional): For testing on-chain interactions

## Step-by-Step Setup

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/suikart.git
cd suikart
```

### 2. Install Dependencies

```bash
# Install root dependencies
npm install

# Install all workspace dependencies
npm run install:all
```

### 3. Start Local Services (Docker)

```bash
# Start PostgreSQL and Redis
docker-compose up -d postgres redis

# Verify services are running
docker ps
```

### 4. Configure Environment Variables

#### Backend API
```bash
cd backend-api
cp .env.example .env

# Edit .env and configure:
# - DATABASE_URL (should work with default Docker setup)
# - REDIS_URL (should work with default Docker setup)
# - JWT_SECRET (generate a strong random string)
# - SERVER_PRIVATE_KEY (generate with: sui keytool generate ed25519)
```

#### Frontend
```bash
cd ../frontend-nextjs
cp .env.example .env.local

# Edit .env.local and configure:
# - NEXT_PUBLIC_API_URL (default: http://localhost:4000)
# - NEXT_PUBLIC_MULTIPLAYER_URL (default: ws://localhost:2567)
```

### 5. Set Up Database

```bash
cd backend-api

# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Seed initial data (optional)
npm run seed
```

### 6. Deploy Sui Move Modules

```bash
cd ../sui-move

# Start local Sui network
sui start &

# Wait a few seconds for network to initialize

# Switch to local network
sui client switch --env localnet

# Get some test SUI
sui client faucet

# Build Move modules
sui move build

# Publish to local network
sui client publish --gas-budget 100000000

# Copy the package ID from the output
# Update PACKAGE_ID in backend-api/.env and frontend-nextjs/.env.local
```

### 7. Start Development Servers

Open 4 terminal windows:

#### Terminal 1: Backend API
```bash
cd backend-api
npm run dev

# Should see: "🏎️  SuiKart Backend API running on port 4000"
```

#### Terminal 2: Multiplayer Server
```bash
cd multiplayer-server
npm run dev

# Should see: "Colyseus listening on ws://localhost:2567"
```

#### Terminal 3: Frontend
```bash
cd frontend-nextjs
npm run dev

# Should see: "ready - started server on 0.0.0.0:3000"
```

#### Terminal 4: Game Client (build watcher)
```bash
cd game-client
npm run dev

# Watches for changes and rebuilds game bundle
```

### 8. Open the Application

Navigate to [http://localhost:3000](http://localhost:3000)

You should see the SuiKart landing page!

## Testing the Setup

### Test 1: zkLogin (Mock)
1. Click "Sign in with Google" on the landing page
2. Should redirect to profile page
3. Should show starter kart in inventory

### Test 2: Backend API
```bash
curl http://localhost:4000/health

# Expected: {"status":"healthy","timestamp":"...","uptime":...}
```

### Test 3: Move Modules
```bash
cd sui-move
sui move test

# All tests should pass
```

### Test 4: Database Connection
```bash
cd backend-api
npm run prisma:studio

# Opens Prisma Studio at http://localhost:5555
# You should see your database tables
```

## Common Issues & Solutions

### Issue: Database connection failed
**Solution**: Ensure PostgreSQL is running
```bash
docker ps | grep postgres
# If not running:
docker-compose up -d postgres
```

### Issue: Redis connection failed
**Solution**: Ensure Redis is running
```bash
docker ps | grep redis
# If not running:
docker-compose up -d redis
```

### Issue: Sui CLI not found
**Solution**: Install Sui CLI
```bash
# macOS
brew install sui

# Or download from: https://docs.sui.io/build/install
```

### Issue: Port already in use
**Solution**: Kill the process using the port
```bash
# Find process on port 4000 (example)
lsof -i :4000

# Kill the process
kill -9 <PID>
```

### Issue: Move publish failed
**Solution**: Ensure you have enough test SUI
```bash
sui client faucet
sui client gas
```

### Issue: Frontend build errors
**Solution**: Clear Next.js cache
```bash
cd frontend-nextjs
rm -rf .next
npm run dev
```

## Development Workflow

### Running Tests
```bash
# Run all tests
npm run test

# Run unit tests
npm run test:unit

# Run E2E tests (requires all services running)
npm run test:e2e

# Run load tests
npm run test:load
```

### Linting and Formatting
```bash
# Lint all code
npm run lint

# Format all code
npm run format

# Check formatting
npm run format:check
```

### Database Management
```bash
cd backend-api

# Create a new migration
npm run prisma:migrate -- --name your_migration_name

# Reset database (WARNING: deletes all data)
npx prisma migrate reset

# View database in Prisma Studio
npm run prisma:studio
```

### Sui Development
```bash
cd sui-move

# Build modules
sui move build

# Run tests
sui move test

# Deploy to testnet
sui client switch --env testnet
sui client publish --gas-budget 100000000
```

## Next Steps

1. **Configure zkLogin**: Set up real OAuth credentials (see frontend README)
2. **Customize Game**: Modify game client in `game-client/src`
3. **Add Features**: Extend backend API and frontend pages
4. **Deploy**: Follow deployment-guide.md for production deployment

## Getting Help

- **Documentation**: See `/docs` directory
- **API Docs**: http://localhost:4000/api-docs (after starting backend)
- **Discord**: [Join our community](#)
- **GitHub Issues**: [Report bugs](#)

## Development Tools

Recommended VS Code extensions:
- **Prisma**: Better Prisma schema editing
- **ESLint**: Code linting
- **Prettier**: Code formatting
- **Move Analyzer**: Move language support
- **Tailwind CSS IntelliSense**: Tailwind autocomplete

Happy coding! 🏎️💨
