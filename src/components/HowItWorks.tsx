import { Wallet, Calendar, Ticket, Shield } from "lucide-react";

export function HowItWorks() {
  const steps = [
    {
      icon: Wallet,
      title: "Connect Your Wallet",
      description: "Connect your Solana wallet (like Phantom) to get started with RAVE'ERA GROUP",
    },
    {
      icon: Calendar,
      title: "Create or Browse Events",
      description: "Create your own event or browse through exciting upcoming events",
    },
    {
      icon: Ticket,
      title: "Buy Tickets",
      description: "Purchase tickets securely using SOL. All transactions are recorded on-chain",
    },
    {
      icon: Shield,
      title: "Attend & Enjoy",
      description: "Your tickets are stored safely in your wallet. Show them at the event entrance",
    },
  ];

  return (
    <div className="py-8 max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold text-white mb-4 text-center">How It Works</h2>
      <p className="text-white/70 text-center mb-12">
        Get started with blockchain-powered event ticketing in 4 simple steps
      </p>

      <div className="space-y-8">
        {steps.map((step, index) => (
          <div
            key={index}
            className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 flex items-start gap-6"
          >
            <div className="flex-shrink-0">
              <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center">
                <step.icon className="w-8 h-8 text-white" />
              </div>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-purple-400 font-bold text-lg">Step {index + 1}</span>
                <h3 className="text-xl font-bold text-white">{step.title}</h3>
              </div>
              <p className="text-white/70">{step.description}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 bg-gradient-to-r from-purple-900/50 to-pink-900/50 backdrop-blur-md rounded-xl p-8 border border-purple-400/30">
        <h3 className="text-2xl font-bold text-white mb-4">Why Blockchain?</h3>
        <ul className="space-y-3 text-white/80">
          <li className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-purple-400 flex-shrink-0 mt-1" />
            <span><strong>Security:</strong> Tickets cannot be counterfeited or duplicated</span>
          </li>
          <li className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-purple-400 flex-shrink-0 mt-1" />
            <span><strong>Transparency:</strong> All transactions are publicly verifiable</span>
          </li>
          <li className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-purple-400 flex-shrink-0 mt-1" />
            <span><strong>Ownership:</strong> You truly own your tickets in your wallet</span>
          </li>
          <li className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-purple-400 flex-shrink-0 mt-1" />
            <span><strong>Fast & Low Cost:</strong> Powered by Solana's high-speed network</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
