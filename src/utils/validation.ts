export function validateEventForm(data: {
  title: string;
  description: string;
  location: string;
  ticketsTotal: number;
  price: number;
}): { valid: boolean; error?: string } {
  if (!data.title.trim()) {
    return { valid: false, error: "Event title is required" };
  }

  if (data.title.length > 100) {
    return { valid: false, error: "Event title must be less than 100 characters" };
  }

  if (!data.description.trim()) {
    return { valid: false, error: "Event description is required" };
  }

  if (data.description.length > 500) {
    return { valid: false, error: "Event description must be less than 500 characters" };
  }

  if (!data.location.trim()) {
    return { valid: false, error: "Event location is required" };
  }

  if (data.ticketsTotal < 1) {
    return { valid: false, error: "Total tickets must be at least 1" };
  }

  if (data.ticketsTotal > 10000) {
    return { valid: false, error: "Total tickets cannot exceed 10,000" };
  }

  if (data.price < 0) {
    return { valid: false, error: "Price cannot be negative" };
  }

  if (data.price > 1000) {
    return { valid: false, error: "Price cannot exceed 1,000 SOL" };
  }

  return { valid: true };
}

export function formatSolAmount(lamports: number): string {
  return (lamports / 1e9).toFixed(2);
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function truncateAddress(address: string, chars: number = 4): string {
  return `${address.slice(0, chars)}...${address.slice(-chars)}`;
}
