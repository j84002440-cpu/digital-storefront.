"use client";

import { ArrowRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Logo } from "@/components/ui/logo";
import { NavigationLink } from "@/components/ui/navigation-link";

const links = [
  ["Home", "#top"],
  ["Features", "#features"],
  ["How it works", "#how-it-works"],
  ["Pricing", "#pricing"],
];

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <nav className="container-shell site-header-nav" aria-label="Main navigation">
        <a href="#top" aria-label="Digital Storefront home" onClick={closeMenu}>
          <Logo />
        </a>

        <div
          id="site-navigation"
          className={`site-navigation-panel${menuOpen ? " is-open" : ""}`}
        >
          {links.map(([label, href]) => (
            <NavigationLink
              key={href}
              href={href}
              className="site-navigation-link"
              onClick={closeMenu}
            >
              {label}
            </NavigationLink>
          ))}
          <Link className="site-mobile-login" href="/login" onClick={closeMenu}>Log in</Link>
        </div>

        <div className="site-header-actions">
          <Link className="button button-ghost site-desktop-login" href="/login">Log in</Link>
          <Link className="button button-primary" href="/signup" onClick={closeMenu} aria-label="Get started">
            <span className="site-header-cta-label">Get started</span>
            <ArrowRight size={16} />
          </Link>
          <button
            type="button"
            className="site-mobile-toggle"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            aria-controls="site-navigation"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>
    </header>
  );
}
