import type { Metadata } from "next";
import { StaffTeamManagementScreen } from "@/screens/StaffTeamManagementScreen";

export const metadata: Metadata = {
  title: "Staff & Shifts | DineLoop",
};

export default function Page() {
  return <StaffTeamManagementScreen />;
}

