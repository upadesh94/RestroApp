import type { Metadata } from "next";
import { QueuePreOrderCheckoutScreen } from "@/screens/QueuePreOrderCheckoutScreen";

export const metadata: Metadata = {
  title: "Pre-Order Checkout | DineLoop",
};

export default function Page() {
  return <QueuePreOrderCheckoutScreen />;
}
