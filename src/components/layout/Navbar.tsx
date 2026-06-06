"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRole, UserRole } from "@/context/RoleContext";
import {
  Sun,
  Moon,
  ChevronDown,
  Sparkles,
  Eye,
  Menu,
  X,
  ArrowRight,
  ShieldAlert
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

export default function Navbar() {
  const { role, switchRole, mockUsers } = useRole();
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const router = useRouter();

  // Synchronize initial dark mode state from documentElement classes
  useEffect(() => {
    setIsDarkMode(document.documentElement.classList.contains("dark"));
  }, []);

  const toggleDarkMode = () => {
    const nextDark = !isDarkMode;
    setIsDarkMode(nextDark);
    if (nextDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  const handleRoleSelect = (selectedRole: UserRole) => {
    switchRole(selectedRole);
    setMobileMenuOpen(false);
    router.push("/dashboard");
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6">
        
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8.5 h-8.5 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-bold font-display shadow-md shadow-primary/20 group-hover:scale-105 transition-transform duration-200">
            VB
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-base tracking-tight font-display text-primary dark:text-foreground leading-none">
              Vendor Bridge
            </span>
            <span className="text-[9px] text-muted-foreground uppercase font-bold tracking-wider mt-0.5">
              Procurement OS
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-6">
          <a
            href="#features"
            className="text-xs font-semibold text-muted-foreground hover:text-primary dark:hover:text-foreground transition-colors"
          >
            Core Features
          </a>
          <a
            href="#simulator"
            className="text-xs font-semibold text-muted-foreground hover:text-primary dark:hover:text-foreground transition-colors"
          >
            ROI Simulator
          </a>
          <a
            href="#sandbox"
            className="text-xs font-semibold text-muted-foreground hover:text-primary dark:hover:text-foreground transition-colors"
          >
            Sandbox Suite
          </a>
        </nav>

        {/* Navigation Action Buttons */}
        <div className="hidden md:flex items-center gap-3">
          {/* Act As role swapper */}
          <div className="flex items-center border border-primary/20 bg-primary/5 dark:bg-primary/10 rounded-xl px-3 py-1.5 gap-2 shadow-sm">
            <span className="text-[10px] font-bold text-primary dark:text-primary-foreground uppercase tracking-wider flex items-center gap-1">
              <Eye className="w-3.5 h-3.5" /> Sandbox:
            </span>
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-1.5 text-xs font-bold text-foreground focus:outline-none hover:opacity-80 select-none cursor-pointer">
                <span className="capitalize text-primary dark:text-primary-foreground">{role}</span>
                <ChevronDown className="w-3 h-3 text-primary" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel className="text-xs">Select Sandbox Role</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {Object.keys(mockUsers).map((key) => {
                  const u = mockUsers[key as UserRole];
                  return (
                    <DropdownMenuItem
                      key={key}
                      onClick={() => handleRoleSelect(key as UserRole)}
                      className="flex flex-col items-start cursor-pointer hover:bg-muted py-1.5"
                    >
                      <span className="font-semibold text-xs capitalize flex items-center gap-1">
                        {key === role && <span className="w-1.5 h-1.5 rounded-full bg-primary" />}
                        {key}
                      </span>
                      <span className="text-[9px] text-muted-foreground pl-2.5">{u.name} ({u.orgName})</span>
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Theme Switcher */}
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-xl border border-border hover:bg-muted text-muted-foreground hover:text-foreground transition-all duration-200"
            aria-label="Toggle Theme"
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-warning" /> : <Moon className="w-4 h-4 text-primary" />}
          </button>

          {/* Enter App Login Button */}
          <Link href="/login">
            <Button size="sm" className="bg-primary hover:bg-primary/95 text-primary-foreground font-bold shadow flex items-center gap-1 text-xs">
              Sign In <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>

        {/* Mobile Menu Actions */}
        <div className="flex items-center gap-2.5 md:hidden">
          {/* Mobile Theme Toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-xl border border-border hover:bg-muted text-muted-foreground hover:text-foreground transition-all duration-200"
            aria-label="Toggle Theme"
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-warning" /> : <Moon className="w-4 h-4 text-primary" />}
          </button>

          {/* Mobile Hamburguer */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl border border-border hover:bg-muted text-muted-foreground hover:text-foreground transition-all duration-200"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

      </div>

      {/* Mobile Drawer Menu overlay */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-background p-4 animate-in slide-in-from-top duration-200 shadow-xl space-y-4">
          <nav className="flex flex-col gap-3 font-semibold text-sm">
            <a
              href="#features"
              onClick={() => setMobileMenuOpen(false)}
              className="text-muted-foreground hover:text-primary dark:hover:text-foreground p-2 rounded-lg hover:bg-muted transition-colors"
            >
              Core Features
            </a>
            <a
              href="#simulator"
              onClick={() => setMobileMenuOpen(false)}
              className="text-muted-foreground hover:text-primary dark:hover:text-foreground p-2 rounded-lg hover:bg-muted transition-colors"
            >
              ROI Simulator
            </a>
            <a
              href="#sandbox"
              onClick={() => setMobileMenuOpen(false)}
              className="text-muted-foreground hover:text-primary dark:hover:text-foreground p-2 rounded-lg hover:bg-muted transition-colors"
            >
              Sandbox Suite
            </a>
          </nav>

          <DropdownMenuSeparator className="bg-border" />

          {/* Sandbox Role Select Section */}
          <div className="space-y-2.5 p-2">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-primary animate-pulse" /> Sandbox Quick-Role Select:
            </p>
            <div className="grid grid-cols-2 gap-2">
              {Object.keys(mockUsers).map((key) => {
                const u = mockUsers[key as UserRole];
                return (
                  <button
                    key={key}
                    onClick={() => handleRoleSelect(key as UserRole)}
                    className={`flex flex-col items-start p-2.5 rounded-lg border text-left transition-all ${
                      role === key
                        ? "border-primary bg-primary/5 text-primary"
                        : "border-border hover:bg-muted text-foreground"
                    }`}
                  >
                    <span className="font-bold text-xs capitalize">{key}</span>
                    <span className="text-[9px] opacity-75 truncate max-w-full">{u.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile Main CTA Button */}
          <Link href="/login" className="block w-full pt-2">
            <Button className="w-full bg-primary hover:bg-primary/95 text-primary-foreground font-bold py-2.5">
              Go to Sign In
            </Button>
          </Link>
        </div>
      )}
    </header>
  );
}
