import type { Metadata } from "next";
import { CustomerProfileScreen } from "@/screens/CustomerProfileScreen";

export const metadata: Metadata = {
  title: "Profile & History | DineLoop",
};

export default function Page() {
  return <CustomerProfileScreen />;
}
