import type { Metadata } from "next";
import { StaffSmartQueueScreen } from "@/screens/StaffSmartQueueScreen";

export const metadata: Metadata = {
  title: "Staff Smart Queue Console | DineLoop",
};

export default function Page() {
  return <StaffSmartQueueScreen />;
}
