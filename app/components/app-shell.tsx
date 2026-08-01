"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type CSSProperties, type ReactNode } from "react";

const menuItems = [
  { href: "/dashboard", label: "Dashboard", icon: DashboardIcon },
  { href: "/invoices", label: "Invoices", icon: InvoiceIcon },
  { href: "/recurring-invoices", label: "Recurring", icon: RecurringIcon },
  { href: "/clients", label: "Clients", icon: ClientsIcon },
  { href: "/admin/email-test", label: "Email Test", icon: MailIcon },
  { href: "/settings", label: "Settings", icon: SettingsIcon },
];

type ShellUser = {
  name: string;
  email: string;
  logoUrl?: string;
};

export function AppShell({
  children,
  currentUser,
}: {
  children: ReactNode;
  currentUser: ShellUser | null;
}) {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);

  if (
    pathname === "/invoice" ||
    pathname.startsWith("/invoice/") ||
    pathname === "/login" ||
    pathname === "/register" ||
    (pathname === "/" && !currentUser)
  ) {
    return <>{children}</>;
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  }

  return (
    <div
      style={{
        ...styles.shell,
        gridTemplateColumns: isCollapsed ? "78px minmax(0, 1fr)" : "248px minmax(0, 1fr)",
      }}
    >
      <aside style={styles.sidebar}>
        <div
          style={{
            ...styles.brandRow,
            justifyContent: isCollapsed ? "center" : "space-between",
            padding: isCollapsed ? "0" : "0 16px",
          }}
        >
          {!isCollapsed ? (
          <Link href="/dashboard" style={styles.logo}>
            FacilInvoice
          </Link>
          ) : null}
          <button
            type="button"
            aria-label="Toggle menu"
            onClick={() => setIsCollapsed((current) => !current)}
            style={styles.menuButton}
          >
            <MenuIcon />
          </button>
        </div>

        <nav style={styles.nav} aria-label="Main navigation">
          {menuItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              title={isCollapsed ? item.label : undefined}
              style={{
                ...styles.navLink,
                justifyContent: isCollapsed ? "center" : "flex-start",
                padding: isCollapsed ? "0" : "0 12px",
                ...(isActive(pathname, item.href) ? styles.navLinkActive : null),
              }}
            >
              <item.icon />
              {!isCollapsed ? <span>{item.label}</span> : null}
            </Link>
          ))}
        </nav>

        <div
          style={{
            ...styles.userBlock,
            justifyContent: isCollapsed ? "center" : "flex-start",
            padding: isCollapsed ? "0" : "0 14px",
          }}
        >
          {currentUser?.logoUrl ? (
            <img src={currentUser.logoUrl} alt="" style={styles.logoAvatar} />
          ) : (
            <div style={styles.avatar}>{(currentUser?.name || "U").charAt(0).toUpperCase()}</div>
          )}
          {!isCollapsed ? (
          <div>
            <div style={styles.userName}>{currentUser?.name ?? "User"}</div>
            <div style={styles.userEmail}>{currentUser?.email ?? "Not signed in"}</div>
            {currentUser ? (
              <button type="button" onClick={logout} style={styles.logoutButton}>
                Log out
              </button>
            ) : null}
          </div>
          ) : null}
        </div>
      </aside>

      <main style={styles.main}>{children}</main>
    </div>
  );
}

function isActive(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname.startsWith(href);
}

function DashboardIcon() {
  return (
    <svg style={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}

function InvoiceIcon() {
  return (
    <svg style={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 3h8l4 4v14H6z" />
      <path d="M14 3v5h5" />
      <path d="M9 12h6" />
      <path d="M9 16h6" />
    </svg>
  );
}

function RecurringIcon() {
  return (
    <svg style={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20 11a8 8 0 0 0-14.2-5" />
      <path d="M4 5v5h5" />
      <path d="M4 13a8 8 0 0 0 14.2 5" />
      <path d="M20 19v-5h-5" />
    </svg>
  );
}

function ClientsIcon() {
  return (
    <svg style={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M16 11a4 4 0 1 0-3.2-6.4" />
      <path d="M8 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
      <path d="M2.5 21a5.5 5.5 0 0 1 11 0" />
      <path d="M14.5 14.5A5.5 5.5 0 0 1 21.5 21" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg style={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 6h16v12H4z" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg style={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a8 8 0 0 0 .1-1l2-1.5-2-3.5-2.4 1a6.7 6.7 0 0 0-1.7-1L15 6.4h-4L10.6 9a6.7 6.7 0 0 0-1.7 1l-2.4-1-2 3.5 2 1.5a8 8 0 0 0 0 2l-2 1.5 2 3.5 2.4-1a6.7 6.7 0 0 0 1.7 1l.4 2.6h4l.4-2.6a6.7 6.7 0 0 0 1.7-1l2.4 1 2-3.5z" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg style={styles.menuIcon} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 7h14" />
      <path d="M5 12h14" />
      <path d="M5 17h14" />
    </svg>
  );
}

const styles = {
  shell: {
    minHeight: "100vh",
    display: "grid",
    background: "#f7f8fa",
    transition: "grid-template-columns 180ms ease",
  },
  sidebar: {
    position: "sticky",
    top: 0,
    height: "100vh",
    display: "flex",
    flexDirection: "column",
    borderRight: "1px solid #edf0f3",
    background: "#ffffff",
  },
  brandRow: {
    height: "62px",
    display: "flex",
    alignItems: "center",
    borderBottom: "1px solid #edf0f3",
  },
  logo: {
    display: "block",
    color: "#050505",
    fontSize: "18px",
    fontWeight: 700,
    letterSpacing: "0",
    textDecoration: "none",
  },
  menuButton: {
    width: "32px",
    height: "32px",
    display: "grid",
    placeItems: "center",
    border: 0,
    background: "transparent",
    color: "#1f2933",
    cursor: "pointer",
  },
  menuIcon: {
    width: "18px",
    height: "18px",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2.5,
    strokeLinecap: "round",
  },
  nav: {
    display: "grid",
    gap: "6px",
    padding: "18px 10px 0 10px",
  },
  navLink: {
    height: "42px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    borderRadius: "9px",
    color: "#6b7280",
    fontSize: "14px",
    fontWeight: 600,
    textDecoration: "none",
    transition: "background 160ms ease, color 160ms ease",
  },
  navLinkActive: {
    background: "#eef2f7",
    color: "#111827",
  },
  icon: {
    width: "19px",
    height: "19px",
    flex: "0 0 auto",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.9,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  },
  userBlock: {
    marginTop: "auto",
    minHeight: "78px",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    borderTop: "1px solid #edf0f3",
  },
  avatar: {
    width: "34px",
    height: "34px",
    display: "grid",
    placeItems: "center",
    borderRadius: "999px",
    background: "#f0f1f4",
    color: "#111827",
    fontSize: "14px",
    fontWeight: 600,
  },
  logoAvatar: {
    width: "42px",
    height: "42px",
    flex: "0 0 auto",
    borderRadius: "999px",
    border: "1px solid #e5e7eb",
    objectFit: "cover",
    background: "#ffffff",
  },
  userName: {
    color: "#111827",
    fontSize: "14px",
    fontWeight: 700,
    lineHeight: 1.15,
  },
  userEmail: {
    marginTop: "3px",
    color: "#8a8f98",
    fontSize: "12px",
    lineHeight: 1.15,
  },
  logoutButton: {
    marginTop: "6px",
    padding: 0,
    border: 0,
    background: "transparent",
    color: "#6b7280",
    fontSize: "12px",
    fontWeight: 700,
    lineHeight: 1.15,
    cursor: "pointer",
  },
  main: {
    minWidth: 0,
  },
} satisfies Record<string, CSSProperties>;
