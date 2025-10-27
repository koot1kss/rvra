import { Program } from "@coral-xyz/anchor";
import { clusterApiUrl, Connection, PublicKey } from "@solana/web3.js";
import idl from "../../contract-idl.json";

const programId = new PublicKey(idl.address);
const connection = new Connection(clusterApiUrl("devnet"), "confirmed");

export const program = new Program(idl as any, {
  connection,
});

export { programId, connection };
