import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { Ticket } from "lucide-react";

type View = "home" | "events" | "create" | "tickets" | "how-it-works";

interface HeaderProps {
  onNavigate: (view: View) => void;
  currentView: View;
}

export function Header({ onNavigate, currentView }: HeaderProps) {
  const navItems = [
    { id: "events" as View, label: "Browse Events" },
    { id: "create" as View, label: "Create Event" },
    { id: "tickets" as View, label: "My Tickets" },
    { id: "how-it-works" as View, label: "How It Works" },
  ];

  return (
    <header className="bg-black/20 backdrop-blur-md border-b border-white/10 sticky top-0 z-40">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <button
            onClick={() => onNavigate("home")}
            className="flex items-center gap-2 text-white hover:text-purple-300 transition-colors"
          >
            <Ticket className="w-8 h-8 text-purple-400" />
            <span className="text-2xl font-bold">RAVE'ERA GROUP</span>
          </button>

          <nav className="hidden md:flex items-center gap-6">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`text-white/90 hover:text-white transition-colors ${
                  currentView === item.id ? "text-purple-400 font-semibold" : ""
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <WalletMultiButton />
        </div>

        <nav className="md:hidden flex items-center gap-4 mt-4 overflow-x-auto pb-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`text-sm text-white/90 hover:text-white transition-colors whitespace-nowrap ${
                currentView === item.id ? "text-purple-400 font-semibold" : ""
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}
