import { Package } from "lucide-react";

type LogoProps = {
  compact?: boolean;
  inverse?: boolean;
};

export function Logo({ compact = false, inverse = false }: LogoProps) {
  return (
    <span className="flex items-center gap-2.5">
      <span
        className={`digital-storefront-logo-mark flex size-9 items-center justify-center rounded-[10px] ${
          inverse ? "bg-[var(--accent)] text-[var(--foreground)]" : "bg-[var(--foreground)] text-white"
        }`}
      >
        <Package size={19} strokeWidth={2.2} />
      </span>
      {!compact && (
        <span className={`digital-storefront-logo-name text-[17px] font-bold tracking-[-0.02em] ${inverse ? "text-white" : "text-[var(--foreground)]"}`}>
          Digital Storefront
        </span>
      )}
    </span>
  );
}
