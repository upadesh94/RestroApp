import type { Metadata } from "next";
import { JoinSmartQueueScreen } from "@/screens/JoinSmartQueueScreen";

export const metadata: Metadata = {
  title: "Join Smart Queue | DineLoop",
};

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <JoinSmartQueueScreen slug={slug} />;
}
