export interface Event {
  publicKey: string;
  title: string;
  description: string;
  date: string;
  location: string;
  ticketsTotal: number;
  ticketsSold: number;
  price: number;
  imageUrl: string;
  organizer: string;
  freeTicketsRemaining: number;
}

export interface Ticket {
  id: string;
  eventId: string;
  owner: string;
  purchaseDate: string;
  tokenMint?: string;
}
