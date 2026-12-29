"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function RecordPayoutForm({
  orderId,
  maxAmount,
}: {
  orderId: string;
  maxAmount: number;
}) {
  const router = useRouter();
  const [amount, setAmount] = useState("");
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/admin/payouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          amount: Number(amount),
          paymentReference: reference,
          notes,
        }),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const message = typeof result === "object" && result !== null && "error" in result && typeof result.error === "string"
          ? result.error
          : "Payout could not be recorded.";
        throw new Error(message);
      }
      router.refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Payout could not be recorded.");
      setBusy(false);
    }
  }

  return (
    <form className="admin-payout-form" onSubmit={handleSubmit}>
      <label>
        Amount actually sent (PKR)
        <input type="number" min="0.01" max={maxAmount} step="0.01" required value={amount} onChange={(event) => setAmount(event.target.value)} />
      </label>
      <label>
        Transfer reference
        <input type="text" maxLength={160} required value={reference} onChange={(event) => setReference(event.target.value)} />
      </label>
      <label>
        Notes <span>(optional)</span>
        <input type="text" maxLength={500} value={notes} onChange={(event) => setNotes(event.target.value)} />
      </label>
      {error && <p role="alert">{error}</p>}
      <button type="submit" disabled={busy}>{busy ? "Recording…" : "Record completed payout"}</button>
    </form>
  );
}
