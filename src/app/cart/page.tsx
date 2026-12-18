import type { Metadata } from "next";
import { SharedTableCartScreen } from "@/screens/SharedTableCartScreen";

export const metadata: Metadata = {
  title: "Shared Table Cart | DineLoop",
};

export default function Page() {
  return <SharedTableCartScreen />;
}
