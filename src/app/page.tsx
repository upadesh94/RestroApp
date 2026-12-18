import type { Metadata } from "next";
import { DiscoveryHomeScreen } from "@/screens/DiscoveryHomeScreen";

export const metadata: Metadata = {
  title: "Discover Cafes & Restaurants | DineLoop",
};

export default function Page() {
  return <DiscoveryHomeScreen />;
}
