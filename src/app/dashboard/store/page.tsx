import type { Metadata } from "next";
import { StoreManagement } from "@/components/dashboard/store-management";

export const metadata: Metadata = {
  title: "My Store | Digital Storefront",
  description: "Edit your storefront details, brand, and customer-facing preview.",
};

export default function StoreManagementPage() {
  return <StoreManagement />;
}
