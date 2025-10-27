import { useState } from "react";
import { X } from "lucide-react";
import { useWallet } from "@solana/wallet-adapter-react";
import { PublicKey, SystemProgram } from "@solana/web3.js";
import { BN } from "@coral-xyz/anchor";
import { program } from "../anchor/setup";
import { Event } from "../types";

interface BuyTicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: Event;
}

export function BuyTicketModal({ isOpen, onClose, event }: BuyTicketModalProps) {
  const { publicKey } = useWallet();
  const [loading, setLoading] = useState(false);
  const [promoCode, setPromoCode] = useState("");
  const [usePromo, setUsePromo] = useState(false);

  const handleBuyTicket = async () => {
    if (!publicKey) {
      alert("Please connect your wallet first");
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
          publicKey.toBuffer(),
        ],
        program.programId
      );

      if (usePromo && promoCode.trim()) {
        // Buy with promo code
        const [promoPDA] = PublicKey.findProgramAddressSync(
          [
            Buffer.from("promo"),
            eventPubkey.toBuffer(),
            Buffer.from(promoCode.trim()),
          ],
          program.programId
        );

        await program.methods
          .buyTicketWithPromo(promoCode.trim())
          .accounts({
            event: eventPubkey,
            ticket: ticketPDA,
            promoCode: promoPDA,
            buyer: publicKey,
            organizer: organizerPubkey,
            systemProgram: SystemProgram.programId,
          })
          .rpc();

        alert("Ticket purchased successfully with promo code!");
      } else {
        // Regular purchase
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
      }

      onClose();
    } catch (error) {
      console.error("Error buying ticket:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
      alert(`Failed to buy ticket: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const handleClaimFree = async () => {
    if (!publicKey) {
      alert("Please connect your wallet first");
      return;
    }

    try {
      setLoading(true);

      const eventPubkey = new PublicKey(event.publicKey);

      const [ticketPDA] = PublicKey.findProgramAddressSync(
        [
          Buffer.from("ticket"),
          eventPubkey.toBuffer(),
          publicKey.toBuffer(),
        ],
        program.programId
      );

      await program.methods
        .claimFreeTicket()
        .accounts({
          event: eventPubkey,
          ticket: ticketPDA,
          claimer: publicKey,
          systemProgram: SystemProgram.programId,
        })
        .rpc();

      alert("Free ticket claimed successfully!");
      onClose();
    } catch (error) {
      console.error("Error claiming free ticket:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
      alert(`Failed to claim free ticket: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const hasFreeTickets = (event.freeTicketsRemaining || 0) > 0;
  const ticketsAvailable = event.ticketsTotal - event.ticketsSold;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-purple-900/90 to-pink-900/90 rounded-2xl p-6 max-w-md w-full border border-white/10">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">Buy Ticket</h2>
          <button
            onClick={onClose}
            className="text-white/70 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="bg-white/10 rounded-lg p-4">
            <h3 className="text-white font-semibold mb-2">{event.title}</h3>
            <p className="text-white/70 text-sm mb-2">{event.location}</p>
            <p className="text-white/70 text-sm mb-2">{new Date(event.date).toLocaleString()}</p>
            <div className="flex justify-between items-center">
              <span className="text-white/90">Price:</span>
              <span className="text-white font-bold">{event.price} SOL</span>
            </div>
            <div className="flex justify-between items-center mt-2">
              <span className="text-white/90">Available:</span>
              <span className="text-white font-bold">{ticketsAvailable} tickets</span>
            </div>
            {hasFreeTickets && (
              <div className="flex justify-between items-center mt-2">
                <span className="text-white/90">Free tickets:</span>
                <span className="text-green-400 font-bold">{event.freeTicketsRemaining} available</span>
              </div>
            )}
          </div>

          {hasFreeTickets && (
            <button
              onClick={handleClaimFree}
              disabled={loading || !publicKey}
              className="w-full py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg font-semibold transition-colors"
            >
              {loading ? "Claiming..." : "Claim Free Ticket"}
            </button>
          )}

          <div className="border-t border-white/20 pt-4">
            <div className="flex items-center gap-2 mb-3">
              <input
                type="checkbox"
                id="usePromo"
                checked={usePromo}
                onChange={(e) => setUsePromo(e.target.checked)}
                className="w-4 h-4"
              />
              <label htmlFor="usePromo" className="text-white/90">
                I have a promo code
              </label>
            </div>

            {usePromo && (
              <input
                type="text"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                placeholder="Enter promo code"
                className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:border-purple-400 mb-3"
              />
            )}

            <button
              onClick={handleBuyTicket}
              disabled={loading || !publicKey || ticketsAvailable === 0}
              className="w-full py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg font-semibold transition-colors"
            >
              {loading ? "Processing..." : `Buy Ticket for ${event.price} SOL`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
