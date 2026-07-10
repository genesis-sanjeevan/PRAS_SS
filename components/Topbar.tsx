"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import type { AppRole } from "@/lib/types";

const ROLES: AppRole[] = ["Trainer", "Placement Officer", "Admin", "Student"];

export default function Topbar() {
  const { role, setRole } = useApp();
  const pathname = usePathname();
  const router = useRouter();

  const tabs = [
    { href: "/", label: "Dashboard", roles: ["Trainer", "Placement Officer", "Admin", "Student"] },
    { href: "/admin", label: "Admin Config", roles: ["Admin"] },
  ].filter((t) => t.roles.includes(role));

  return (
    <div className="topbar no-print">
      <div className="brand">
        <div className="seal">S</div>
        <div className="brand-text">
          <span className="name">Synergy Squad</span>
          <span className="tag">Placement Readiness Assessment</span>
        </div>
      </div>
      <div className="tabs">
        {tabs.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className={`tab-btn ${pathname === t.href ? "active" : ""}`}
          >
            {t.label}
          </Link>
        ))}
      </div>
      <div className="role-switch">
        <label htmlFor="roleSelect">Role</label>
        <select
          id="roleSelect"
          value={role}
          onChange={(e) => {
            setRole(e.target.value as AppRole);
            router.push("/");
          }}
        >
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
