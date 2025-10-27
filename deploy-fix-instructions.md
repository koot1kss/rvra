# Anchor Deploy Error Fix Instructions

## Current Problem (27.10.2025)
- Fee payer account `8ZJTyHUM9TtpxERs9oQvb9sq2d643qznabfjUUMWLidW` lacks sufficient funds
- Needs: 2.09677656 SOL (program) + 0.00151 SOL (fee) = ~2.1 SOL total
- Orphaned program buffer exists: `Ann3axGPsHvhCsC6M9CcBMBnQmoZ3gcFXfai2ZqBGwmd`

## Solution

### Step 1: Close Latest Orphaned Buffer (Recover ~2.09 SOL)
```bash
solana program close Ann3axGPsHvhCsC6M9CcBMBnQmoZ3gcFXfai2ZqBGwmd
```

This recovers the lamports from the failed buffer back to your fee payer account.

### Alternative: Recover Ephemeral Keypair (if needed)
If you need to resume the exact same deploy:
```bash
solana-keygen recover -o buffer-keypair.json
```

When prompted, enter this 12-word seed phrase:
```
inmate rate hollow woman garment giant mask settle size good need admit
```

### Step 2: Check Balance
```bash
solana balance
```

### Step 3: Request Airdrop (if needed)
If balance is still insufficient after closing buffer:
```bash
solana airdrop 2
```

You can request up to 2 SOL per airdrop on devnet. Run multiple times if needed.

### Step 4: Verify Sufficient Funds
```bash
solana balance
```

Ensure you have at least **2.5 SOL** to cover:
- Program deployment (~2.09 SOL)
- Transaction fees (~0.01-0.02 SOL)
- Buffer for safety

### Step 5: Rebuild & Redeploy
After ensuring sufficient funds, rebuild and redeploy your program through the Smart Contracts tab in the UI.

## Alternative: Recover Ephemeral Keypair (Advanced)

If you need to resume the exact same deploy (not recommended - easier to start fresh):

```bash
# Recover the buffer signer keypair
solana-keygen recover -o buffer-keypair.json

# When prompted, enter the seed phrase:
# flip bean junior silly giggle exit hill elder witness attend object pear

# Then deploy with the recovered buffer
solana program deploy --buffer buffer-keypair.json target/deploy/your_program.so
```

**Recommended approach:** Close buffer + fresh deploy (Steps 1-5 above)

## All Known Orphaned Buffers to Close

Close these buffers to recover lamports (run in order):

```bash
# Latest buffer (27.10.2025, 12:46)
solana program close Ann3axGPsHvhCsC6M9CcBMBnQmoZ3gcFXfai2ZqBGwmd

# Previous buffers (if still exist)
solana program close 2zjio95tso7J6nUjmWZiRDFu1SRBHyaaivSrD8PGsnia
solana program close 3iX1sqibnQNY5cYKieKy5SeMJq6H4xCGzyqWL6hh5Q4v
```

Each buffer recovery returns ~2.09 SOL to your fee payer account.

## Post-Deploy Checklist
1. ✅ Copy new Program ID from deploy output
2. ✅ Update `contract-idl.json` with new IDL
3. ✅ Update `src/anchor/setup.ts` with new Program ID
4. ✅ Test all contract interactions (create event, buy ticket, promo codes, free tickets)
