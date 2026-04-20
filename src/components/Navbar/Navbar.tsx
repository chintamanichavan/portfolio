import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useScrollPosition } from "../../hooks";
import { NAV_LINKS, SITE_CONFIG } from "../../data/content";
import styles from "./Navbar.module.css";

/** Render a nav link as <Link> for route paths, <a> for hash anchors */
function NavItem({ label, href, onClick }: { label: string; href: string; onClick?: () => void }) {
  const location = useLocation();
  const isRoute = href.startsWith("/") && !href.startsWith("/#");
  const isActive = isRoute && location.pathname === href;

  if (isRoute) {
    return (
      <Link
        to={href}
        className={`${styles.link} ${isActive ? styles.active : ""}`}
        onClick={onClick}
      >
        {label}
      </Link>
    );
  }

  return (
    <a href={href} className={styles.link} onClick={onClick}>
      {label}
    </a>
  );
}

export function Navbar() {
  const scrollY = useScrollPosition();
  const isScrolled = scrollY > 40;
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className={`${styles.nav} ${isScrolled ? styles.scrolled : ""}`}>
      <Link to="/" className={styles.logo}>{SITE_CONFIG.name}</Link>

      {/* Desktop links */}
      <div className={styles.links}>
        {NAV_LINKS.map((link) => (
          <NavItem key={link.label} label={link.label} href={link.href} />
        ))}
        <a href="mailto:hello@chintamani.dev" className={styles.btnPrimary}>
          Get in Touch
        </a>
      </div>

      {/* Mobile hamburger */}
      <button
        className={styles.hamburger}
        onClick={() => setMobileOpen((v) => !v)}
        aria-label="Toggle menu"
      >
        <span className={mobileOpen ? styles.hamburgerOpen : ""} />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className={styles.mobileOverlay}>
          {NAV_LINKS.map((link) => (
            <NavItem
              key={link.label}
              label={link.label}
              href={link.href}
              onClick={() => setMobileOpen(false)}
            />
          ))}
          <a
            href="mailto:hello@chintamani.dev"
            className={styles.btnPrimary}
            onClick={() => setMobileOpen(false)}
          >
            Get in Touch
          </a>
        </div>
      )}
    </nav>
  );
}
