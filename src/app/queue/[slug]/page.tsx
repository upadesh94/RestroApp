import type { Metadata } from "next";
import { RestaurantQueueDetailsScreen } from "@/screens/RestaurantQueueDetailsScreen";

export const metadata: Metadata = {
  title: "Live Queue Details | DineLoop",
};

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <RestaurantQueueDetailsScreen slug={slug} />;
}
