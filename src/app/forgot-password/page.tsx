import type { Metadata } from "next";
import { AuthPanel } from "@/components/auth/auth-panel";

export const metadata: Metadata = {
  title: "Reset password | Digital Storefront",
  description: "Request a secure password reset link for your creator account.",
};

export default function ForgotPasswordPage() {
  return <AuthPanel mode="forgot-password" />;
}
