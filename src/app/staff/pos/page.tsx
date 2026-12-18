import type { Metadata } from "next";
import { PosBillingScreen } from "@/screens/PosBillingScreen";

export const metadata: Metadata = {
  title: "POS & Billing | DineLoop",
};

export default function Page() {
  return <PosBillingScreen />;
}
