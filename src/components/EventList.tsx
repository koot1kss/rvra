import { Calendar, MapPin, Ticket } from "lucide-react";
import { useEvents } from "../hooks/useEvents";
import { Event } from "../types";

interface EventListProps {
  onEventSelect: (event: Event) => void;
}

export function EventList({ onEventSelect }: EventListProps) {
  const { events, loading } = useEvents();

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-purple-400 border-t-transparent"></div>
        <p className="text-white/70 mt-4">Loading events...</p>
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="text-center py-12">
        <Ticket className="w-16 h-16 text-white/30 mx-auto mb-4" />
        <p className="text-white/70 text-lg">No events available yet</p>
        <p className="text-white/50 text-sm mt-2">Be the first to create an event!</p>
      </div>
    );
  }

  return (
    <div className="py-8">
      <h2 className="text-3xl font-bold text-white mb-8">Upcoming Events</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {events.map((event) => (
          <div
            key={event.publicKey}
            onClick={() => onEventSelect(event)}
            className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 hover:border-purple-400 transition-all cursor-pointer hover:transform hover:scale-105"
          >
            <h3 className="text-xl font-bold text-white mb-3">{event.title}</h3>
            <p className="text-white/70 text-sm mb-4 line-clamp-2">
              {event.description}
            </p>

            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2 text-white/80 text-sm">
                <Calendar className="w-4 h-4 text-purple-400" />
                <span>{new Date(event.date).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-2 text-white/80 text-sm">
                <MapPin className="w-4 h-4 text-purple-400" />
                <span>{event.location}</span>
              </div>
              <div className="flex items-center gap-2 text-white/80 text-sm">
                <Ticket className="w-4 h-4 text-purple-400" />
                <span>
                  {event.ticketsTotal - event.ticketsSold} / {event.ticketsTotal} available
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-white/10">
              <span className="text-2xl font-bold text-purple-400">
                {(event.price / 1e9).toFixed(2)} SOL
              </span>
              <button className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-semibold transition-colors">
                View Details
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
