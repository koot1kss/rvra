import { Calendar, Ticket, Shield } from "lucide-react";

interface HeroProps {
  onCreateEvent: () => void;
}

export function Hero({ onCreateEvent }: HeroProps) {
  return (
    <div className="text-center py-16 px-4">
      <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
        Welcome to <span className="text-purple-400">RAVE'ERA GROUP</span>
      </h1>
      <p className="text-xl text-white/80 mb-12 max-w-2xl mx-auto">
        Create, discover, and attend amazing events powered by blockchain technology
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto mb-12">
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
          <Calendar className="w-12 h-12 text-purple-400 mx-auto mb-4" />
          <h3 className="text-white font-semibold text-lg mb-2">Easy Event Creation</h3>
          <p className="text-white/70 text-sm">
            Create and manage your events with just a few clicks
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
          <Ticket className="w-12 h-12 text-purple-400 mx-auto mb-4" />
          <h3 className="text-white font-semibold text-lg mb-2">Secure Ticketing</h3>
          <p className="text-white/70 text-sm">
            Blockchain-powered tickets that can't be counterfeited
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
          <Shield className="w-12 h-12 text-purple-400 mx-auto mb-4" />
          <h3 className="text-white font-semibold text-lg mb-2">Transparent & Safe</h3>
          <p className="text-white/70 text-sm">
            All transactions are secure and verifiable on-chain
          </p>
        </div>
      </div>

      <button
        onClick={onCreateEvent}
        className="px-8 py-4 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold text-lg transition-colors shadow-lg shadow-purple-500/50"
      >
        Create Your Event
      </button>
    </div>
  );
}
