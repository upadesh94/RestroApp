import type { Metadata } from "next";
import { RewardsAndCouponsScreen } from "@/screens/RewardsAndCouponsScreen";

export const metadata: Metadata = {
  title: "Rewards & Coupons | DineLoop",
};

export default function Page() {
  return <RewardsAndCouponsScreen />;
}
