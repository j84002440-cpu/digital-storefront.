import type { Metadata } from "next";
import { AuthPanel } from "@/components/auth/auth-panel";

export const metadata: Metadata = {
  title: "Sign in | Digital Storefront",
  description: "Sign in to manage your Digital Storefront creator account.",
};

export default function LoginPage() {
  return <AuthPanel mode="login" />;
}
