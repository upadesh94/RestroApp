import type { Metadata } from "next";
import { TableFloorManagementScreen } from "@/screens/TableFloorManagementScreen";

export const metadata: Metadata = {
  title: "Tables & QR Floor | DineLoop",
};

export default function Page() {
  return <TableFloorManagementScreen />;
}

