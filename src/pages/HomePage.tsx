import { useState } from "react";
import { Header } from "../components/Header";
import { Hero } from "../components/Hero";
import { EventList } from "../components/EventList";
import { MyTickets } from "../components/MyTickets";
import { HowItWorks } from "../components/HowItWorks";
import { Footer } from "../components/Footer";
import { CreateEventModal } from "../components/CreateEventModal";
import { EventDetailsModal } from "../components/EventDetailsModal";
import { Event } from "../types";

type View = "home" | "events" | "create" | "tickets" | "how-it-works";

export function HomePage() {
  const [currentView, setCurrentView] = useState<View>("home");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

  const handleViewChange = (view: View) => {
    setCurrentView(view);
    if (view === "create") {
      setIsCreateModalOpen(true);
    }
  };

  const handleCreateModalClose = () => {
    setIsCreateModalOpen(false);
    if (currentView === "create") {
      setCurrentView("home");
    }
  };

  const handleEventSelect = (event: Event) => {
    setSelectedEvent(event);
  };

  const handleEventDetailsClose = () => {
    setSelectedEvent(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-pink-900 to-purple-900">
      <Header onNavigate={handleViewChange} currentView={currentView} />
      
      <main className="container mx-auto px-4 py-8">
        {currentView === "home" && (
          <>
            <Hero onCreateEvent={() => handleViewChange("create")} />
            <EventList onEventSelect={handleEventSelect} />
          </>
        )}
        
        {currentView === "events" && (
          <EventList onEventSelect={handleEventSelect} />
        )}
        
        {currentView === "tickets" && <MyTickets />}
        
        {currentView === "how-it-works" && <HowItWorks />}
      </main>

      <Footer />

      <CreateEventModal
        isOpen={isCreateModalOpen}
        onClose={handleCreateModalClose}
      />

      <EventDetailsModal
        event={selectedEvent}
        onClose={handleEventDetailsClose}
      />
    </div>
  );
}
