import { useState } from "react";
import { X } from "lucide-react";
import { useWallet } from "@solana/wallet-adapter-react";
import { PublicKey, SystemProgram } from "@solana/web3.js";
import { program } from "../anchor/setup";

interface PromoCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  eventPDA: PublicKey;
}

export function PromoCodeModal({ isOpen, onClose, eventPDA }: PromoCodeModalProps) {
  const { publicKey } = useWallet();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    code: "",
    discountPercent: 0,
    isFree: false,
    maxUses: 100,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!publicKey) {
      alert("Please connect your wallet first");
      return;
    }

    if (!formData.code.trim()) {
      alert("Please enter a promo code");
      return;
    }

    if (formData.discountPercent < 0 || formData.discountPercent > 100) {
      alert("Discount must be between 0 and 100");
      return;
    }

    try {
      setLoading(true);

      const [promoPDA] = PublicKey.findProgramAddressSync(
        [
          Buffer.from("promo"),
          eventPDA.toBuffer(),
          Buffer.from(formData.code),
        ],
        program.programId
      );

      await program.methods
        .createPromoCode(
          formData.code,
          formData.discountPercent,
          formData.isFree,
          formData.maxUses
        )
        .accounts({
          event: eventPDA,
          promoCode: promoPDA,
          organizer: publicKey,
          systemProgram: SystemProgram.programId,
        })
        .rpc();

      alert("Promo code created successfully!");
      onClose();
      setFormData({
        code: "",
        discountPercent: 0,
        isFree: false,
        maxUses: 100,
      });
    } catch (error) {
      console.error("Error creating promo code:", error);
      alert(`Failed to create promo code: ${error instanceof Error ? error.message : "Unknown error"}`);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-purple-900/90 to-pink-900/90 rounded-2xl p-6 max-w-md w-full border border-white/10">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">Create Promo Code</h2>
          <button
            onClick={onClose}
            className="text-white/70 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-white/90 mb-2">Promo Code</label>
            <input
              type="text"
              required
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
              className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:border-purple-400"
              placeholder="SUMMER2025"
              maxLength={20}
            />
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="isFree"
              checked={formData.isFree}
              onChange={(e) => setFormData({ ...formData, isFree: e.target.checked, discountPercent: e.target.checked ? 100 : 0 })}
              className="w-5 h-5 rounded border-white/20 bg-white/10 text-purple-600 focus:ring-purple-500"
            />
            <label htmlFor="isFree" className="text-white/90">Free Ticket Code</label>
          </div>

          {!formData.isFree && (
            <div>
              <label className="block text-white/90 mb-2">Discount (%)</label>
              <input
                type="number"
                required
                min="0"
                max="100"
                value={formData.discountPercent}
                onChange={(e) => setFormData({ ...formData, discountPercent: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-purple-400"
              />
            </div>
          )}

          <div>
            <label className="block text-white/90 mb-2">Maximum Uses</label>
            <input
              type="number"
              required
              min="1"
              value={formData.maxUses}
              onChange={(e) => setFormData({ ...formData, maxUses: parseInt(e.target.value) || 1 })}
              className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-purple-400"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !publicKey}
            className="w-full py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg font-semibold transition-colors"
          >
            {loading ? "Creating..." : "Create Promo Code"}
          </button>
        </form>
      </div>
    </div>
  );
}
