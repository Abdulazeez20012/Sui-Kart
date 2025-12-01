# SuiKart Move Modules

This directory contains the Sui Move smart contracts for SuiKart.

## Modules

### 1. kart_factory.move
Manages kart creation and upgrades:
- `mint_starter_kart()` - Mint free starter kart
- `mint_premium_kart()` - Mint premium kart with custom stats
- `upgrade_kart()` - Upgrade kart stats
- `change_skin()` - Change kart visual skin

### 2. upgrade_module.move
Manages upgrade items (Engine, Boost, Skin):
- `mint_engine_upgrade()` - Create engine upgrade
- `mint_boost_upgrade()` - Create boost upgrade
- `mint_skin_upgrade()` - Create skin upgrade
- `consume_upgrade()` - Apply upgrade to kart

### 3. tournament_module.move
Tournament management with escrow and payouts:
- `create_tournament()` - Create new tournament
- `register()` - Register for tournament and escrow entry fee
- `payout_winner()` - Payout single winner
- `payout_top_three()` - Payout top 3 with split percentages
- `cancel_tournament()` - Cancel and refund participants

### 4. marketplace.move
Marketplace integration (simplified - integrates with Kiosk in production):
- `create_listing()` - List item for sale
- `purchase_listing()` - Buy listed item
- `cancel_listing()` - Cancel listing

## Building

```bash
sui move build
```

## Testing

```bash
sui move test
```

## Deployment

### Local Testnet

```bash
# Start local Sui node
sui start

# In another terminal
sui client publish --gas-budget 100000000
```

### Sui Testnet

```bash
sui client switch --env testnet
sui client publish --gas-budget 100000000
```

### Mainnet

```bash
sui client switch --env mainnet
sui client publish --gas-budget 100000000
```

## Integration with Frontend

After deployment, note the package ID and update the frontend configuration:

```typescript
// frontend-nextjs/lib/sui/config.ts
export const PACKAGE_ID = "0x..."; // Your deployed package ID
```

## Event Listening

The backend API listens for Move events to update off-chain database:

- `KartMinted` - New kart created
- `KartUpgraded` - Kart stats improved
- `UpgradeMinted` - New upgrade item created
- `PlayerRegistered` - Player joined tournament
- `WinnerPaid` - Tournament prize distributed
- `ListingCreated` - New marketplace listing
- `SaleCompleted` - Item sold

See `backend-api/src/services/SuiEventListener.ts` for implementation.
