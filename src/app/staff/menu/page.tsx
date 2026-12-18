import type { Metadata } from "next";
import { MenuManagementScreen } from "@/screens/MenuManagementScreen";

export const metadata: Metadata = {
  title: "Menu Manager | DineLoop",
};

export default function Page() {
  return <MenuManagementScreen />;
}

