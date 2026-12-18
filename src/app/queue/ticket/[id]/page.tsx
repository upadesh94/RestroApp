import type { Metadata } from "next";
import { VirtualQueueTicketScreen } from "@/screens/VirtualQueueTicketScreen";

export const metadata: Metadata = {
  title: "Virtual Queue Ticket | DineLoop",
};

export default function Page() {
  return <VirtualQueueTicketScreen />;
}
