import type { Metadata } from "next";
import { AuthPanel } from "@/components/auth/auth-panel";

export const metadata: Metadata = {
  title: "Choose a new password | Digital Storefront",
  description: "Set a new password for your creator account.",
};

export default function ResetPasswordPage() {
  return <AuthPanel mode="reset-password" />;
}
