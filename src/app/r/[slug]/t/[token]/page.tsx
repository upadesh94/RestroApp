import type { Metadata } from "next";
import { QrDigitalMenuScreen } from "@/screens/QrDigitalMenuScreen";

export const metadata: Metadata = {
  title: "Table QR Menu | DineLoop",
};

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string; token: string }>;
}) {
  const { slug, token } = await params;
  return <QrDigitalMenuScreen restaurantSlug={slug} tableToken={token} />;
}
