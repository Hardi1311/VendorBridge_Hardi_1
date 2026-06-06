"use client";

import React, { useState } from "react";
import { useRole, UserRole } from "@/context/RoleContext";
import {
  Bell,
  Menu,
  Sun,
  Moon,
  ChevronDown,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Eye
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";

interface HeaderProps {
  onToggleSidebar: () => void;
}

interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  type: "info" | "success" | "warning";
  read: boolean;
}

const mockNotifications: Record<UserRole, NotificationItem[]> = {
  admin: [
    {
      id: "n1",
      title: "New Vendor Onboarding",
      description: "Logistics Pro submitted verification papers.",
      time: "2 mins ago",
      type: "info",
      read: false,
    },
    {
      id: "n2",
      title: "System Backup Successful",
      description: "Automated DB snapshot successfully compiled and verified.",
      time: "1 hour ago",
      type: "success",
      read: true,
    },
  ],
  officer: [
    {
      id: "n1",
      title: "New Bid Submitted",
      description: "Acme Industrial bid $4,200 on RFQ #1024.",
      time: "3 mins ago",
      type: "success",
      read: false,
    },
    {
      id: "n2",
      title: "Deadline Closing",
      description: "RFQ #1021 for IT Hardware closes in 4 hours.",
      time: "25 mins ago",
      type: "warning",
      read: false,
    },
  ],
  approver: [
    {
      id: "n1",
      title: "Approval Needed",
      description: "Award recommendation for RFQ #1024 requires your signature.",
      time: "10 mins ago",
      type: "warning",
      read: false,
    },
    {
      id: "n2",
      title: "PO Generated",
      description: "Auto-generated PO #9088 sent to Acme Supplies.",
      time: "2 hours ago",
      type: "info",
      read: true,
    },
  ],
  vendor: [
    {
      id: "n1",
      title: "New RFQ Invitation",
      description: "You have been invited to quote for: IT Hardware Supplies.",
      time: "5 mins ago",
      type: "info",
      read: false,
    },
    {
      id: "n2",
      title: "Purchase Order Received",
      description: "PO #9088 issued. Please review and acknowledge.",
      time: "1 hour ago",
      type: "success",
      read: false,
    },
  ],
};

export default function Header({ onToggleSidebar }: HeaderProps) {
  const { role, switchRole, mockUsers, notifications: contextNotifs } = useRole();
  const [readStatuses, setReadStatuses] = useState<Record<string, boolean>>({});
  const [showNotifications, setShowNotifications] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Compute notifications dynamically based on active role & read state records
  const notifications = React.useMemo(() => {
    return (contextNotifs || [])
      .filter((n) => n.role === role)
      .map((n) => ({
        ...n,
        read: readStatuses[`${role}-${n.id}`] ?? n.read,
      }));
  }, [contextNotifs, role, readStatuses]);

  const toggleDarkMode = () => {
    const nextDark = !isDarkMode;
    setIsDarkMode(nextDark);
    if (nextDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  const markAllRead = () => {
    const updated = { ...readStatuses };
    (contextNotifs || [])
      .filter((n) => n.role === role)
      .forEach((n) => {
        updated[`${role}-${n.id}`] = true;
      });
    setReadStatuses(updated);
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="h-16 border-b border-sidebar-border bg-card text-card-foreground flex items-center justify-between px-6 sticky top-0 z-40">
      {/* Mobile Menu Trigger & Page Context */}
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
        >
          <Menu className="w-5.5 h-5.5" />
        </button>
        <div>
          <h2 className="font-bold text-lg leading-tight font-display tracking-tight text-foreground flex items-center gap-2">
            Workspace Console
            <span className="hidden md:inline-flex text-[10px] items-center gap-1 font-semibold uppercase px-2 py-0.5 rounded-full bg-accent text-accent-foreground">
              <Sparkles className="w-3 h-3" /> Sandbox Mode
            </span>
          </h2>
        </div>
      </div>

      {/* Header Actions Drawer */}
      <div className="flex items-center gap-3">
        {/* Real-time Dynamic Role Swapper (Demo Special) */}
        <div className="flex items-center border border-primary/20 bg-primary/5 dark:bg-primary/10 rounded-xl px-3 py-1.5 gap-2 shadow-sm">
          <span className="text-[10px] font-bold text-primary dark:text-primary-foreground uppercase tracking-wider hidden sm:inline-flex items-center gap-1">
            <Eye className="w-3.5 h-3.5" /> Act As:
          </span>
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-1.5 text-xs font-bold text-foreground focus:outline-none hover:opacity-85 select-none">
              <span className="capitalize text-primary dark:text-primary-foreground">{role}</span>
              <ChevronDown className="w-3 h-3 text-primary" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel>Demo User Roles</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {Object.keys(mockUsers).map((key) => {
                const u = mockUsers[key as UserRole];
                return (
                  <DropdownMenuItem
                    key={key}
                    onClick={() => switchRole(key as UserRole)}
                    className="flex flex-col items-start cursor-pointer hover:bg-muted"
                  >
                    <span className="font-semibold text-xs capitalize">{key}</span>
                    <span className="text-[10px] text-muted-foreground">{u.name}</span>
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Light/Dark Toggle */}
        <button
          onClick={toggleDarkMode}
          className="p-2 rounded-xl border border-border hover:bg-muted text-muted-foreground hover:text-foreground transition-all duration-200"
          title="Toggle Theme"
        >
          {isDarkMode ? <Sun className="w-4 h-4 text-warning" /> : <Moon className="w-4 h-4 text-primary" />}
        </button>

        {/* Notification Bell Panel */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-xl border border-border hover:bg-muted text-muted-foreground hover:text-foreground transition-all duration-200 relative"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <Badge className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center p-0 text-[10px] bg-destructive text-destructive-foreground animate-bounce">
                {unreadCount}
              </Badge>
            )}
          </button>

          {/* Mini-Notification Drawer Overlay */}
          {showNotifications && (
            <div className="absolute right-0 mt-2.5 w-80 bg-card border border-border rounded-xl shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-3 duration-200">
              <div className="p-3 border-b border-border flex items-center justify-between bg-muted/40">
                <span className="font-bold text-xs">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllRead}
                    className="text-[10px] font-semibold text-primary hover:underline"
                  >
                    Mark all as read
                  </button>
                )}
              </div>
              <div className="divide-y divide-border max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-xs text-muted-foreground">
                    No new alerts.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`p-3 flex items-start gap-2.5 transition-colors ${
                        !n.read ? "bg-accent/10" : ""
                      }`}
                    >
                      {n.type === "success" && (
                        <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 shrink-0 mt-0.5" />
                      )}
                      {n.type === "warning" && (
                        <AlertCircle className="w-4.5 h-4.5 text-amber-500 shrink-0 mt-0.5" />
                      )}
                      {n.type === "info" && (
                        <Sparkles className="w-4.5 h-4.5 text-blue-500 shrink-0 mt-0.5" />
                      )}
                      <div className="flex flex-col">
                        <span className="font-semibold text-xs text-foreground">
                          {n.title}
                        </span>
                        <span className="text-[11px] text-muted-foreground mt-0.5 leading-normal">
                          {n.description}
                        </span>
                        <span className="text-[9px] text-muted-foreground/60 mt-1">
                          {n.time}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
