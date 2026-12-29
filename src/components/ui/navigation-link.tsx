import type { LucideIcon } from "lucide-react";
import type { AnchorHTMLAttributes, ReactNode } from "react";

type NavigationLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  children: ReactNode;
  icon?: LucideIcon;
  badge?: string;
  active?: boolean;
  variant?: "top" | "sidebar" | "footer";
};

export function NavigationLink({
  children,
  icon: Icon,
  badge,
  active = false,
  variant = "top",
  className = "",
  ...props
}: NavigationLinkProps) {
  return (
    <a
      className={`ui-nav-link ui-nav-link-${variant}${active ? " is-active" : ""} ${className}`}
      aria-current={active ? "page" : undefined}
      {...props}
    >
      {Icon && <Icon size={17} strokeWidth={1.8} aria-hidden="true" />}
      <span>{children}</span>
      {badge && (
        <span className={variant === "sidebar" ? "dashboard-nav-badge" : "ui-nav-badge"}>
          {badge}
        </span>
      )}
    </a>
  );
}
