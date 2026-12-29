import type { Metadata } from "next";
import { AuthPanel } from "@/components/auth/auth-panel";

export const metadata: Metadata = {
  title: "Create account | Digital Storefront",
  description: "Create a Digital Storefront creator account.",
};

export default function SignupPage() {
  return <AuthPanel mode="signup" />;
}
