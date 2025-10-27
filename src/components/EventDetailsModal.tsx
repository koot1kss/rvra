import { X, Calendar, MapPin, Ticket, User, Edit, Trash2 } from "lucide-react";
import { useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { PublicKey, SystemProgram } from "@solana/web3.js";
import { program } from "../anchor/setup";
import { Event } from "../types";
import { EditEventModal } from "./EditEventModal";

interface EventDetailsModalProps {
  event: Event | null;
  onClose: () => void;
}

export function EventDetailsModal({ event, onClose }: EventDetailsModalProps) {
  const { publicKey, sendTransaction } = useWallet();
  const [loading, setLoading] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (!event) return null;

  const isOrganizer = publicKey && event.organizer === publicKey.toString();

  const handleDelete = async () => {
    if (!publicKey || !isOrganizer) {
      alert("Only the event organizer can delete this event");
      return;
    }

    if (!confirm("Are you sure you want to delete this event? This action cannot be undone.")) {
      return;
    }

    try {
      setDeleting(true);

      const eventPubkey = new PublicKey(event.publicKey);

      await program.methods
        .deleteEvent()
        .accounts({
          event: eventPubkey,
          organizer: publicKey,
        })
        .rpc();

      alert("Event deleted successfully!");
      onClose();
    } catch (error) {
      console.error("Error deleting event:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
      alert(`Failed to delete event: ${errorMessage}`);
    } finally {
      setDeleting(false);
    }
  };

  const handleBuyTicket = async () => {
    if (!publicKey) {
      alert("Please connect your wallet first");
      return;
    }

    if (!event) {
      return;
    }

    if (event.ticketsSold >= event.ticketsTotal) {
      alert("Sorry, this event is sold out!");
      return;
    }

    try {
      setLoading(true);

      const eventPubkey = new PublicKey(event.publicKey);
      const organizerPubkey = new PublicKey(event.organizer);

      const [ticketPDA] = PublicKey.findProgramAddressSync(
        [
          Buffer.from("ticket"),
          eventPubkey.toBuffer(),
          Buffer.from(event.ticketsSold.toString()),
        ],
        program.programId
      );

      await program.methods
        .buyTicket()
        .accounts({
          event: eventPubkey,
          ticket: ticketPDA,
          buyer: publicKey,
          organizer: organizerPubkey,
          systemProgram: SystemProgram.programId,
        })
        .rpc();

      alert("Ticket purchased successfully!");
      onClose();
    } catch (error) {
      console.error("Error buying ticket:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
      alert(`Failed to purchase ticket: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-gradient-to-br from-purple-900/90 to-pink-900/90 rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-white/10">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-white">{event.title}</h2>
            <div className="flex items-center gap-2">
              {isOrganizer && (
                <>
                  <button
                    onClick={() => setShowEditModal(true)}
                    className="text-white/70 hover:text-white transition-colors p-2 hover:bg-white/10 rounded-lg"
                    title="Edit event"
                  >
                    <Edit className="w-5 h-5" />
                  </button>
                  <button
                    onClick={handleDelete}
                    disabled={deleting}
                    className="text-white/70 hover:text-red-400 transition-colors p-2 hover:bg-white/10 rounded-lg disabled:opacity-50"
                    title="Delete event"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </>
              )}
              <button
                onClick={onClose}
                className="text-white/70 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

        <div className="space-y-6">
          {event.imageUrl && (
            <div className="w-full h-64 rounded-lg overflow-hidden">
              <img 
                src={event.imageUrl} 
                alt={event.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            </div>
          )}

          <div>
            <h3 className="text-white/90 font-semibold mb-2">Description</h3>
            <p className="text-white/70">{event.description}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 text-white/80">
              <Calendar className="w-5 h-5 text-purple-400" />
              <div>
                <p className="text-sm text-white/60">Date & Time</p>
                <p className="font-medium">{new Date(event.date).toLocaleString()}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-white/80">
              <MapPin className="w-5 h-5 text-purple-400" />
              <div>
                <p className="text-sm text-white/60">Location</p>
                <p className="font-medium">{event.location}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-white/80">
              <Ticket className="w-5 h-5 text-purple-400" />
              <div>
                <p className="text-sm text-white/60">Tickets Available</p>
                <p className="font-medium">
                  {event.ticketsTotal - event.ticketsSold} / {event.ticketsTotal}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-white/80">
              <User className="w-5 h-5 text-purple-400" />
              <div>
                <p className="text-sm text-white/60">Organizer</p>
                <p className="font-medium text-xs">
                  {event.organizer.slice(0, 4)}...{event.organizer.slice(-4)}
                </p>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-white/10">
            <div className="flex items-center justify-between mb-4">
              <span className="text-white/90">Ticket Price</span>
              <span className="text-3xl font-bold text-purple-400">
                {(event.price / 1e9).toFixed(2)} SOL
              </span>
            </div>

            {!isOrganizer && (
              <button
                onClick={handleBuyTicket}
                disabled={loading || !publicKey || event.ticketsSold >= event.ticketsTotal}
                className="w-full py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg font-semibold transition-colors"
              >
                {loading ? "Processing..." : event.ticketsSold >= event.ticketsTotal ? "Sold Out" : "Buy Ticket"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>

    {showEditModal && (
      <EditEventModal
        event={event}
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
      />
    )}
    </>
  );
}
