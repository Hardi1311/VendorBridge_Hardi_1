"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRole, UserRole } from "@/context/RoleContext";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  FolderOpen,
  ClipboardList,
  CheckSquare,
  FileText,
  BadgeCent,
  TrendingUp,
  Settings,
  Shield,
  Activity,
  UserCheck
} from "lucide-react";

interface SidebarProps {
  className?: string;
  onCloseMobile?: () => void;
}

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const navItemsByRole: Record<UserRole, NavItem[]> = {
  admin: [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "User Management", href: "/users", icon: Users },
    { name: "Vendor Controls", href: "/vendors", icon: UserCheck },
    { name: "Security Audit Logs", href: "/audit", icon: Activity },
    { name: "System Analytics", href: "/analytics", icon: TrendingUp },
    { name: "RFQ Workspace", href: "/rfqs", icon: ClipboardList },
    { name: "Purchase Orders", href: "/purchase-orders", icon: FolderOpen },
    { name: "Settings", href: "/settings", icon: Settings },
  ],
  officer: [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Vendor Directory", href: "/vendors", icon: Users },
    { name: "RFQ Workspace", href: "/rfqs", icon: ClipboardList },
    { name: "Purchase Orders", href: "/purchase-orders", icon: FolderOpen },
    { name: "Invoices Ledger", href: "/invoices", icon: FileText },
    { name: "Spend Analytics", href: "/analytics", icon: TrendingUp },
    { name: "Settings", href: "/settings", icon: Settings },
  ],
  approver: [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Approvals Inbox", href: "/approvals", icon: CheckSquare },
    { name: "Overview Trends", href: "/analytics", icon: TrendingUp },
    { name: "RFQ Workspace", href: "/rfqs", icon: ClipboardList },
    { name: "Purchase Orders", href: "/purchase-orders", icon: FolderOpen },
    { name: "Settings", href: "/settings", icon: Settings },
  ],
  vendor: [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Open Bids / RFQs", href: "/portal/quotes", icon: BadgeCent },
    { name: "Purchase Orders", href: "/purchase-orders", icon: FolderOpen },
    { name: "My Invoices", href: "/invoices", icon: FileText },
    { name: "RFQ Workspace", href: "/rfqs", icon: ClipboardList },
    { name: "Spend Analytics", href: "/analytics", icon: TrendingUp },
    { name: "Settings", href: "/settings", icon: Settings },
  ],
};

export default function Sidebar({ className, onCloseMobile }: SidebarProps) {
  const { role, user } = useRole();
  const pathname = usePathname();
  const items = navItemsByRole[role] || [];

  return (
    <aside
      className={cn(
        "flex flex-col h-full bg-sidebar border-r border-sidebar-border text-sidebar-foreground transition-all duration-300",
        className
      )}
    >
      {/* Platform Title Branding */}
      <div className="h-16 flex items-center px-6 border-b border-sidebar-border gap-2">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold font-display shadow-md">
          VB
        </div>
        <div>
          <h1 className="font-bold text-base tracking-wide font-display text-primary leading-none">
            Vendor Bridge
          </h1>
          <span className="text-[10px] text-muted-foreground uppercase font-semibold tracking-wider">
            Procurement OS
          </span>
        </div>
      </div>

      {/* User Status Profile Card */}
      <div className="p-4 mx-3 my-4 rounded-xl bg-accent/30 border border-accent/20 flex flex-col gap-1">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center font-bold text-primary text-sm font-display">
            {user.name.charAt(0)}
          </div>
          <div className="flex flex-col overflow-hidden">
            <span className="font-semibold text-xs truncate">{user.name}</span>
            <span className="text-[10px] text-muted-foreground truncate">{user.orgName}</span>
          </div>
        </div>
        <div className="mt-2 pt-2 border-t border-accent/35 flex items-center gap-1.5 justify-between">
          <span className="text-[9px] uppercase px-1.5 py-0.5 rounded-md font-bold bg-primary text-primary-foreground font-display flex items-center gap-1">
            <Shield className="w-2.5 h-2.5" /> {role}
          </span>
          <span className="text-[9px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span> Live Session
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 space-y-1">
        {items.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={onCloseMobile}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group relative duration-200",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground font-semibold shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <item.icon
                className={cn(
                  "w-5 h-5 transition-transform group-hover:scale-110",
                  isActive ? "text-sidebar-accent-foreground" : "text-muted-foreground group-hover:text-foreground"
                )}
              />
              <span>{item.name}</span>
              {isActive && (
                <span className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-primary rounded-r-md" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer System Details */}
      <div className="p-4 border-t border-sidebar-border text-[10px] text-muted-foreground text-center">
        <p className="font-semibold">v1.2.0 • Sandbox</p>
        <p className="mt-0.5">Approved Architecture</p>
      </div>
    </aside>
  );
}
