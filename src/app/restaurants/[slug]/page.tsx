import type { Metadata } from "next";
import { RestaurantDetailsScreen } from "@/screens/RestaurantDetailsScreen";

export const metadata: Metadata = {
  title: "Restaurant Details | DineLoop",
};

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <RestaurantDetailsScreen slug={slug} />;
}
