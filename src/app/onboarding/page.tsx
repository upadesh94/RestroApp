import type { Metadata } from "next";
import { CustomerOnboardingScreen } from "@/screens/CustomerOnboardingScreen";

export const metadata: Metadata = {
  title: "Welcome | DineLoop",
};

export default function Page() {
  return <CustomerOnboardingScreen />;
}
