# Deployment Checklist

## Pre-Deploy Steps

### 1. Close All Orphaned Buffers
Run these commands to recover lamports from failed deploys:

```bash
solana program close Ann3axGPsHvhCsC6M9CcBMBnQmoZ3gcFXfai2ZqBGwmd
solana program close 2zjio95tso7J6nUjmWZiRDFu1SRBHyaaivSrD8PGsnia
solana program close 3iX1sqibnQNY5cYKieKy5SeMJq6H4xCGzyqWL6hh5Q4v
```

### 2. Check Fee Payer Balance
```bash
solana balance
```

Target: **≥ 2.5 SOL** (2.1 SOL for deploy + 0.4 SOL buffer)

### 3. Request Airdrops (if needed)
```bash
# Request 2 SOL (can run multiple times)
solana airdrop 2

# Check balance again
solana balance
```

### 4. Verify Solana CLI Configuration
```bash
# Check current cluster
solana config get

# Should show:
# RPC URL: https://api.devnet.solana.com
# WebSocket URL: wss://api.devnet.solana.com/
```

## Deploy Steps

### 1. Build Program
In Smart Contracts tab, click **Build** button.

Wait for build to complete (~2-5 minutes).

### 2. Deploy Program
After successful build, click **Deploy** button.

This will:
- Upload program to Solana devnet
- Generate new Program ID
- Create IDL file

### 3. Update Frontend Configuration

After successful deploy:

1. **Copy Program ID** from deploy output
2. **Update `contract-idl.json`** with new IDL (auto-generated)
3. **Verify `src/anchor/setup.ts`** uses correct Program ID from IDL

## Post-Deploy Verification

### 1. Check Program Deployment
```bash
solana program show <PROGRAM_ID>
```

### 2. Test Contract Methods

Test each method in order:

1. ✅ **Create Event**
   - Fill all fields (title, description, date, location, tickets, price, image URL, free tickets)
   - Submit and verify transaction

2. ✅ **Buy Ticket**
   - Select an event
   - Purchase ticket (regular or with promo code)
   - Verify payment and ticket creation

3. ✅ **Claim Free Ticket**
   - Select event with free tickets available
   - Claim free ticket
   - Verify ticket creation without payment

4. ✅ **Create Promo Code** (organizer only)
   - Create promo code for your event
   - Set discount percentage
   - Verify promo code creation

5. ✅ **Edit Event** (organizer only)
   - Edit event details
   - Verify changes saved

6. ✅ **Delete Event** (organizer only)
   - Delete event
   - Verify event removed

## Troubleshooting

### Deploy Fails with "Insufficient Funds"
- Close orphaned buffers (see Pre-Deploy Steps #1)
- Request more airdrops
- Ensure fee payer has ≥ 2.5 SOL

### Frontend Error: "src.toTwos is not a function"
- ✅ **FIXED**: Now using `new BN()` for price conversion
- Ensure `@coral-xyz/anchor` is installed: `pnpm install`

### Events Not Loading
- Check browser console for errors
- Verify Program ID in `src/anchor/setup.ts` matches deployed program
- Ensure `contract-idl.json` is up to date

### Transaction Fails
- Check wallet has sufficient SOL for transaction + fees
- Verify wallet is connected to devnet
- Check browser console for detailed error messages

## Success Criteria

- ✅ Program deployed successfully
- ✅ Program ID and IDL updated in frontend
- ✅ All contract methods tested and working
- ✅ No console errors
- ✅ Events display correctly
- ✅ Tickets can be purchased
- ✅ Free tickets can be claimed
- ✅ Promo codes work
- ✅ Edit/delete functions work for organizers
