# RAVE'ERA GROUP - Blockchain Event Ticketing Platform

A decentralized event ticketing platform built on Solana blockchain, enabling secure and transparent event creation and ticket sales.

## Features

- **Create Events**: Organizers can create events with custom details, pricing, and ticket quantities
- **Buy Tickets**: Users can purchase tickets securely using SOL
- **Wallet Integration**: Seamless integration with Solana wallets (Phantom, etc.)
- **Real-time Updates**: Live event and ticket data updates via blockchain listeners
- **My Tickets**: View all purchased tickets in one place
- **Transparent**: All transactions are recorded on-chain

## Tech Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS
- **Blockchain**: Solana (Devnet), Anchor Framework
- **Wallet**: @solana/wallet-adapter-react
- **Package Manager**: pnpm

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm
- Solana wallet (Phantom recommended)

### Installation

1. Install dependencies:
```bash
pnpm install
```

2. Start development server:
```bash
pnpm dev
```

3. Build for production:
```bash
pnpm build
```

## Smart Contract Integration

The project integrates with a deployed Anchor program on Solana devnet. The contract handles:

- Event creation with metadata
- Ticket purchasing with SOL payments
- Ticket ownership tracking

### Contract Setup

1. Build the Anchor program in the Smart Contracts tab
2. Deploy to devnet
3. The IDL file (`contract-idl.json`) will be generated automatically
4. Frontend will use this IDL to interact with the program

## Project Structure

```
src/
├── components/       # React components
├── hooks/           # Custom React hooks
├── pages/           # Page components
├── types/           # TypeScript type definitions
├── utils/           # Utility functions
└── anchor/          # Anchor program integration
```

## Usage

1. **Connect Wallet**: Click "Select Wallet" button in the header
2. **Browse Events**: View all available events on the home page
3. **Create Event**: Click "Create Event" and fill in the event details
4. **Buy Tickets**: Click on an event and purchase tickets with SOL
5. **View Tickets**: Check "My Tickets" to see all your purchased tickets

## Security

- All transactions require wallet confirmation
- Smart contract validates all operations
- Tickets are stored on-chain and cannot be counterfeited
- Event organizers receive payments directly to their wallets

## Contributing

This project was created using AImpact.

## License

MIT
