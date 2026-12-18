import type { Metadata } from "next";
import { KitchenDisplayScreen } from "@/screens/KitchenDisplayScreen";

export const metadata: Metadata = {
  title: "Kitchen Display System (KDS) | DineLoop",
};

export default function Page() {
  return <KitchenDisplayScreen />;
}
