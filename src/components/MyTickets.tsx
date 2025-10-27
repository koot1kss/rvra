import { Ticket as TicketIcon, Calendar, MapPin } from "lucide-react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useUserTickets } from "../hooks/useUserTickets";
import { useEvents } from "../hooks/useEvents";

export function MyTickets() {
  const { publicKey } = useWallet();
  const { tickets, loading: ticketsLoading } = useUserTickets();
  const { events, loading: eventsLoading } = useEvents();

  if (!publicKey) {
    return (
      <div className="text-center py-12">
        <TicketIcon className="w-16 h-16 text-white/30 mx-auto mb-4" />
        <p className="text-white/70 text-lg">Please connect your wallet to view your tickets</p>
      </div>
    );
  }

  if (ticketsLoading || eventsLoading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-purple-400 border-t-transparent"></div>
        <p className="text-white/70 mt-4">Loading your tickets...</p>
      </div>
    );
  }

  if (tickets.length === 0) {
    return (
      <div className="text-center py-12">
        <TicketIcon className="w-16 h-16 text-white/30 mx-auto mb-4" />
        <p className="text-white/70 text-lg">You don't have any tickets yet</p>
        <p className="text-white/50 text-sm mt-2">Browse events and get your first ticket!</p>
      </div>
    );
  }

  return (
    <div className="py-8">
      <h2 className="text-3xl font-bold text-white mb-8">My Tickets</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tickets.map((ticket) => {
          const event = events.find((e) => e.publicKey === ticket.event);
          
          if (!event) {
            return null;
          }

          return (
            <div
              key={ticket.publicKey}
              className="bg-gradient-to-br from-purple-900/50 to-pink-900/50 backdrop-blur-md rounded-xl p-6 border border-purple-400/30 shadow-lg"
            >
              <div className="flex items-center justify-between mb-4">
                <TicketIcon className="w-8 h-8 text-purple-400" />
                <span className="text-white/70 text-sm">
                  #{ticket.ticketNumber}
                </span>
              </div>

              <h3 className="text-xl font-bold text-white mb-3">{event.title}</h3>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-white/80 text-sm">
                  <Calendar className="w-4 h-4 text-purple-400" />
                  <span>{new Date(event.date).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-2 text-white/80 text-sm">
                  <MapPin className="w-4 h-4 text-purple-400" />
                  <span>{event.location}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10">
                <p className="text-white/60 text-xs">Ticket ID</p>
                <p className="text-white/90 text-xs font-mono break-all">
                  {ticket.publicKey.slice(0, 8)}...{ticket.publicKey.slice(-8)}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
