import type { Metadata } from "next";
import { InventoryAndReservationsScreen } from "@/screens/InventoryAndReservationsScreen";

export const metadata: Metadata = {
  title: "Inventory & Bookings | DineLoop",
};

export default function Page() {
  return <InventoryAndReservationsScreen />;
}

