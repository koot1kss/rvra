import { useEffect, useState } from "react";
import { useConnection } from "@solana/wallet-adapter-react";
import { BN } from "@coral-xyz/anchor";
import { program } from "../anchor/setup";
import { Event } from "../types";

export function useEvents() {
  const { connection } = useConnection();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchEvents = async () => {
      try {
        setLoading(true);
        const accounts = await program.account.event.all();
        
        if (!isMounted) return;

        const eventsData: Event[] = accounts.map((account) => ({
          publicKey: account.publicKey.toString(),
          organizer: account.account.organizer.toString(),
          title: account.account.title,
          description: account.account.description,
          date: account.account.date,
          location: account.account.location,
          ticketsTotal: account.account.ticketsTotal,
          ticketsSold: account.account.ticketsSold,
          price: typeof account.account.price === 'number' ? account.account.price : account.account.price.toNumber(),
          imageUrl: account.account.imageUrl || "",
        }));

        setEvents(eventsData);
      } catch (error) {
        console.error("Error fetching events:", error);
        if (isMounted) {
          setEvents([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchEvents();

    const subscriptionId = connection.onProgramAccountChange(
      program.programId,
      () => {
        if (isMounted) {
          fetchEvents();
        }
      }
    );

    return () => {
      isMounted = false;
      connection.removeProgramAccountChangeListener(subscriptionId);
    };
  }, [connection]);

  return { events, loading };
}
