import type { Metadata } from "next";
import { QueuePreOrderMenuScreen } from "@/screens/QueuePreOrderMenuScreen";

export const metadata: Metadata = {
  title: "Queue Pre-Order Menu | DineLoop",
};

export default function Page() {
  return <QueuePreOrderMenuScreen />;
}
