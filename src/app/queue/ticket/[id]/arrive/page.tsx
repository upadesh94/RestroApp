import type { Metadata } from "next";
import { QueueArrivalConfirmScreen } from "@/screens/QueueArrivalConfirmScreen";

export const metadata: Metadata = {
  title: "Confirm Arrival | DineLoop",
};

export default function Page() {
  return <QueueArrivalConfirmScreen />;
}
