"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useBag } from "./store";
import { ArrowR, Bag, Close, Heart, Menu, NeiyaliCrest, Search, User } from "./Icons";
import CurrencySelector from "./CurrencySelector";

const links = [
  ["/shop", "Shop"],
  ["/collections", "Collections"],
  ["/#rack", "Silk Studio"],
  ["/craftsmanship", "Craft"],
  ["/journal", "Journal"],
  ["/about", "Our Story"],
  ["/policies/contact", "Contact"],
] as const;

export function Logo({ light = true }: { light?: boolean }) {
  return (
    <Link href="/" className={`logo ${light ? "light" : ""}`} aria-label="NEIYALI Home">
      <NeiyaliCrest size={22} />
      <span className="logo-word">NEIYALI</span>
      <span className="logo-sub">INDIAN SILK ATELIER</span>
    </Link>
  );
}

export default function Navbar() {
  const { count, liked, openCart, openWishlist, openSearch } = useBag();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [bump, setBump] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36 || pathname !== "/");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!count) return;
    setBump(true);
    const t = setTimeout(() => setBump(false), 380);
    return () => clearTimeout(t);
  }, [count]);

  return (
    <>
      <div className="announcement-bar" role="region" aria-label="Store announcements">
        <span>
          NEIYALI · An Art Woven Through Generations · Domestic &amp; International Shipping Available
        </span>
      </div>

      <header className={`nav ${scrolled ? "scrolled" : ""}`}>
        <div className="nav-left-mobile">
          <button
            type="button"
            className="nav-icon mobile-menu-trigger"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            aria-expanded={mobileOpen}
          >
            <Menu size={18} />
          </button>
          <Logo />
        </div>

        <nav className="nav-links" aria-label="Primary navigation">
          {links.map(([href, label]) => {
            const isActive = pathname === href;
            return (
              <Link key={href} href={href} className={isActive ? "active" : ""}>
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="nav-right">
          <button
            type="button"
            className="nav-icon"
            onClick={openSearch}
            aria-label="Search Archive"
            title="Search Sarees & Collections"
          >
            <Search size={16} />
          </button>
          <Link
            href="/account"
            className="nav-icon"
            aria-label="Patron Account"
            title="Patron Sign-In & Orders"
          >
            <User size={16} />
          </Link>
          <button
            type="button"
            className="nav-icon"
            onClick={openWishlist}
            aria-label={`Wishlist (${liked.size} items)`}
            title="Saved Pieces"
          >
            <Heart size={16} />
            {liked.size > 0 && <i className="badge">{liked.size}</i>}
          </button>
          <button
            type="button"
            className={`nav-icon ${bump ? "bump" : ""}`}
            onClick={openCart}
            aria-label={`Shopping Bag (${count} items)`}
            title="Shopping Bag"
          >
            <Bag size={16} />
            {count > 0 && <i className="badge">{count}</i>}
          </button>
          <Link className="btn btn-maroon nav-cta" href="/shop">
            <span>Enter Shop</span>
            <span className="btn-dot">
              <ArrowR size={14} />
            </span>
          </Link>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          className="mobile-drawer-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          onClick={() => setMobileOpen(false)}
        >
          <div className="mobile-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-drawer-head">
              <Logo light={false} />
              <button
                type="button"
                className="drawer-close"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
              >
                <Close size={20} />
              </button>
            </div>

            <nav className="mobile-drawer-links" aria-label="Mobile navigation links">
              <Link href="/" onClick={() => setMobileOpen(false)}>
                Home Showroom
              </Link>
              {links.map(([href, label]) => (
                <Link key={href} href={href} onClick={() => setMobileOpen(false)}>
                  {label}
                </Link>
              ))}
              <Link href="/account" onClick={() => setMobileOpen(false)}>
                Patron Account
              </Link>
              <Link href="/care" onClick={() => setMobileOpen(false)}>
                Silk Conservation &amp; Care
              </Link>
              <Link href="/faq" onClick={() => setMobileOpen(false)}>
                FAQ
              </Link>
            </nav>

            <div className="mobile-drawer-footer">
              <span className="eyebrow">REGION &amp; CURRENCY</span>
              <CurrencySelector />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
