import { useEffect, useState } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { program } from "../anchor/setup";
import { Ticket } from "../types";

export function useUserTickets() {
  const { connection } = useConnection();
  const { publicKey } = useWallet();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchTickets = async () => {
      if (!publicKey) {
        if (isMounted) {
          setTickets([]);
          setLoading(false);
        }
        return;
      }

      try {
        setLoading(true);
        const accounts = await program.account.ticket.all([
          {
            memcmp: {
              offset: 8 + 32,
              bytes: publicKey.toBase58(),
            },
          },
        ]);

        if (!isMounted) return;

        const ticketsData: Ticket[] = accounts.map((account) => ({
          publicKey: account.publicKey.toString(),
          event: account.account.event.toString(),
          owner: account.account.owner.toString(),
          ticketNumber: account.account.ticketNumber,
        }));

        setTickets(ticketsData);
      } catch (error) {
        console.error("Error fetching tickets:", error);
        if (isMounted) {
          setTickets([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchTickets();

    const subscriptionId = connection.onProgramAccountChange(
      program.programId,
      () => {
        if (isMounted) {
          fetchTickets();
        }
      }
    );

    return () => {
      isMounted = false;
      connection.removeProgramAccountChangeListener(subscriptionId);
    };
  }, [connection, publicKey]);

  return { tickets, loading };
}
