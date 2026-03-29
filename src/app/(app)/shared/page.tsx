import type { Metadata } from "next";
import { SharedItemsClient } from "@/components/shared/shared-items-client";

export const metadata: Metadata = {
  title: "Shared With Me - Personal Inventory Keeper",
};

export default function SharedPage() {
  return <SharedItemsClient />;
}
