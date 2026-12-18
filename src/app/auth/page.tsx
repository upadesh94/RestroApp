import type { Metadata } from "next";
import { CustomerAuthScreen } from "@/screens/CustomerAuthScreen";

export const metadata: Metadata = {
  title: "Sign In | DineLoop",
};

export default function Page() {
  return <CustomerAuthScreen />;
}
