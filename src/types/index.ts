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
}

export interface Ticket {
  publicKey: string;
  event: string;
  owner: string;
  ticketNumber: number;
}

export interface CreateEventFormData {
  title: string;
  description: string;
  date: string;
  location: string;
  ticketsTotal: number;
  price: number;
  imageUrl: string;
}
