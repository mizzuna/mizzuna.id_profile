import type { Metadata } from "next";
import { ComingSoonSection } from "@/components/public/coming-soon-section";

export const metadata: Metadata = {
  title: "News",
};

export default function NewsPage() {
  return <ComingSoonSection />;
}
