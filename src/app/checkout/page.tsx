import type { Metadata } from "next";
import { CheckoutScreen } from "@/screens/CheckoutScreen";

export const metadata: Metadata = {
  title: "Checkout | DineLoop",
};

export default function Page() {
  return <CheckoutScreen />;
}
