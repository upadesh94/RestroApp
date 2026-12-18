import type { Metadata } from "next";
import { QueueHistoryScreen } from "@/screens/QueueHistoryScreen";

export const metadata: Metadata = {
  title: "Queue History | DineLoop",
};

export default function Page() {
  return <QueueHistoryScreen />;
}
