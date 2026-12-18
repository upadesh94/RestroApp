import type { Metadata } from "next";
import { LiveOrderTrackingScreen } from "@/screens/LiveOrderTrackingScreen";

export const metadata: Metadata = {
  title: "Order Tracking | DineLoop",
};

export default function Page() {
  return <LiveOrderTrackingScreen />;
}
