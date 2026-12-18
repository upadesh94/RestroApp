import type { Metadata } from "next";
import { RestaurantDashboardScreen } from "@/screens/RestaurantDashboardScreen";

export const metadata: Metadata = {
  title: "Restaurant Dashboard | DineLoop",
};

export default function Page() {
  return <RestaurantDashboardScreen />;
}
