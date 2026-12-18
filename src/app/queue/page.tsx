import type { Metadata } from "next";
import { SmartQueueDiscoveryScreen } from "@/screens/SmartQueueDiscoveryScreen";

export const metadata: Metadata = {
  title: "Smart Queue Discovery | DineLoop",
};

export default function Page() {
  return <SmartQueueDiscoveryScreen />;
}
