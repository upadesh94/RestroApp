import type { Metadata } from "next";
import { QrDigitalMenuScreen } from "@/screens/QrDigitalMenuScreen";

export const metadata: Metadata = {
  title: "Digital Menu | DineLoop",
};

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <QrDigitalMenuScreen restaurantSlug={slug} />;
}
