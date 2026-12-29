"use client";

import { useDashboardAccount } from "@/components/dashboard/dashboard-shell";

export function DashboardWelcome() {
  const { fullName } = useDashboardAccount();
  const firstName = fullName.trim().split(/\s+/)[0] || "Creator";

  return (
    <>
      <p className="dashboard-overline">YOUR CREATOR WORKSPACE</p>
      <h1>Welcome, {firstName} <span aria-hidden="true">✦</span></h1>
    </>
  );
}
