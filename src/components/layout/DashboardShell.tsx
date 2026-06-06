"use client";

import React, { useState } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import SandboxWalkthrough from "../ui/SandboxWalkthrough";
import { X } from "lucide-react";

interface DashboardShellProps {
  children: React.ReactNode;
}

export default function DashboardShell({ children }: DashboardShellProps) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background">
      {/* Desktop Sidebar Layout */}
      <Sidebar className="hidden lg:flex lg:w-64 lg:shrink-0" />

      {/* Mobile Drawer Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          {/* Overlay Background backdrop */}
          <div
            className="fixed inset-0 bg-zinc-950/65 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileSidebarOpen(false)}
          />

          {/* Drawer Slide-out container */}
          <div className="relative flex w-full max-w-xs flex-1 flex-col bg-sidebar animate-in slide-in-from-left duration-250">
            {/* Close Button inside Mobile Drawer */}
            <div className="absolute top-4 right-4 z-50">
              <button
                onClick={() => setMobileSidebarOpen(false)}
                className="p-1.5 rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <Sidebar className="w-full" onCloseMobile={() => setMobileSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* Right Column Layout: Header + Main Panel */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header onToggleSidebar={() => setMobileSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto px-6 py-6 md:px-8">
          {children}
        </main>
      </div>

      <SandboxWalkthrough />
    </div>
  );
}
