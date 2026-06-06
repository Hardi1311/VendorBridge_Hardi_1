"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRole, UserRole } from "@/context/RoleContext";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  ArrowRight,
  Shield,
  Briefcase,
  CheckCircle2,
  Users,
  Sparkles,
  ArrowLeft,
  Check
} from "lucide-react";

export default function LoginPage() {
  const { switchRole, mockUsers } = useRole();
  const router = useRouter();

  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  
  // Interface states
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const demoAccounts = [
    {
      role: "officer" as UserRole,
      title: "Procurement Officer",
      email: "officer@vendorbridge.com",
      icon: Briefcase,
      color: "border-primary/20 hover:border-primary text-primary"
    },
    {
      role: "approver" as UserRole,
      title: "Financial Approver",
      email: "approver@vendorbridge.com",
      icon: CheckCircle2,
      color: "border-amber-500/20 hover:border-amber-500 text-amber-500"
    },
    {
      role: "vendor" as UserRole,
      title: "Supplier / Vendor",
      email: "portal@acme.com",
      icon: Users,
      color: "border-blue-500/20 hover:border-blue-500 text-blue-500"
    },
    {
      role: "admin" as UserRole,
      title: "System Admin",
      email: "admin@vendorbridge.com",
      icon: Shield,
      color: "border-red-500/20 hover:border-red-500 text-red-500"
    }
  ];

  // Helper to validate email structure
  const isValidEmail = (val: string) => {
    return /\S+@\S+\.\S+/.test(val);
  };

  // Login handler
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    // Field checks
    if (!email) {
      setErrorMsg("Please enter your email address.");
      return;
    }
    if (!isValidEmail(email)) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (!password) {
      setErrorMsg("Please enter your password.");
      return;
    }
    if (password.length < 6) {
      setErrorMsg("Password must be at least 6 characters.");
      return;
    }

    // Determine matching role based on email input (supporting the mock account emails)
    let matchedRole: UserRole | null = null;
    if (email.toLowerCase() === "admin@vendorbridge.com") {
      matchedRole = "admin";
    } else if (email.toLowerCase() === "officer@vendorbridge.com") {
      matchedRole = "officer";
    } else if (email.toLowerCase() === "approver@vendorbridge.com") {
      matchedRole = "approver";
    } else if (email.toLowerCase() === "portal@acme.com" || email.toLowerCase() === "vendor@vendorbridge.com") {
      matchedRole = "vendor";
    } else {
      // Allow general sandbox login for any email for demo purposes, mapping to officer
      matchedRole = "officer";
    }

    triggerLoginAnimation(matchedRole, email);
  };

  // Perform quick account sign in
  const handleQuickLogin = (selectedRole: UserRole, targetEmail: string) => {
    setErrorMsg("");
    setEmail(targetEmail);
    setPassword("password123");
    triggerLoginAnimation(selectedRole, targetEmail);
  };

  // Simulated API call and loading state
  const triggerLoginAnimation = (userRole: UserRole, userEmail: string) => {
    setIsLoading(true);
    switchRole(userRole);

    setTimeout(() => {
      setIsLoading(false);
      setSuccessMsg(`Authenticated successfully as ${userEmail}!`);
      
      // Delay navigation slightly for transition effect
      setTimeout(() => {
        router.push("/dashboard");
      }, 300);
    }, 1200);
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-background font-sans overflow-hidden select-none">
      
      {/* Left Column Panel (Showcase) */}
      <div className="hidden lg:flex lg:col-span-5 bg-gradient-to-br from-[#060e0d] via-[#0f241f] to-[#1b3d34] text-white p-12 flex-col justify-between relative">
        {/* Subtle grid pattern background */}
        <div className="absolute inset-0 opacity-15 pointer-events-none" style={{
          backgroundImage: "radial-gradient(#B0E4CC 1px, transparent 1px)",
          backgroundSize: "20px 20px"
        }} />

        {/* Back Link to Home */}
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-white transition-colors relative z-10 w-fit">
          <ArrowLeft className="w-4 h-4" /> Back to website
        </Link>

        {/* Brand Details */}
        <div className="space-y-6 relative z-10">
          <div className="w-12 h-12 rounded-2xl bg-[#B0E4CC] flex items-center justify-center text-[#091413] font-bold font-display text-lg shadow-lg shadow-[#B0E4CC]/20">
            VB
          </div>
          
          <h1 className="text-3xl xl:text-4xl font-bold font-display tracking-tight leading-snug">
            Smarter Procurement <br />
            For Enterprise Chains
          </h1>

          <p className="text-xs xl:text-sm text-[#8aa39c] leading-relaxed max-w-sm font-medium">
            Join thousands of administrators, purchasing officers, and suppliers collaborating in real-time within an immutable, audit-logged sandbox.
          </p>

          <div className="space-y-3.5 pt-4">
            <div className="flex gap-3">
              <div className="w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 text-xs shrink-0 mt-0.5">✓</div>
              <p className="text-xs text-[#b8c9c4]">Real-time side-by-side RFQ evaluations.</p>
            </div>
            <div className="flex gap-3">
              <div className="w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 text-xs shrink-0 mt-0.5">✓</div>
              <p className="text-xs text-[#b8c9c4]">Automated secure purchase ordering triggers.</p>
            </div>
            <div className="flex gap-3">
              <div className="w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 text-xs shrink-0 mt-0.5">✓</div>
              <p className="text-xs text-[#b8c9c4]">Immutable decisions logged for ultimate auditing.</p>
            </div>
          </div>
        </div>

        {/* Bottom indicator */}
        <div className="text-[10px] text-muted-foreground relative z-10 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-accent" /> Powered by Vendor Bridge OS v1.2
        </div>
      </div>

      {/* Right Column Panel (Forms) */}
      <div className="col-span-1 lg:col-span-7 flex flex-col justify-center px-4 sm:px-12 md:px-20 lg:px-16 xl:px-24 py-10 relative">
        
        {/* Mobile Navbar */}
        <div className="absolute top-4 left-4 lg:hidden">
          <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-4 h-4" /> Home
          </Link>
        </div>

        <div className="max-w-md w-full mx-auto space-y-7">
          
          {/* Header */}
          <div className="space-y-1.5">
            <h2 className="text-2xl font-bold font-display text-foreground tracking-tight sm:text-3xl">
              Workspace Login
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground font-medium">
              Enter your credentials to manage or fulfill procurements.
            </p>
          </div>

          {/* Form */}
          <Card className="bg-card border-border shadow-md rounded-2xl overflow-hidden">
            <CardContent className="p-5 sm:p-6 space-y-4">
              
              <form onSubmit={handleLogin} className="space-y-4">
                
                {/* Error Banner */}
                {errorMsg && (
                  <div className="p-3 bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-400 rounded-xl text-xs font-semibold leading-relaxed animate-in fade-in duration-200">
                    {errorMsg}
                  </div>
                )}

                {/* Success Banner */}
                {successMsg && (
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400 rounded-xl text-xs font-semibold flex items-center gap-1.5 animate-in fade-in duration-200">
                    <Check className="w-4 h-4" /> {successMsg}
                  </div>
                )}

                {/* Email Input */}
                <div className="space-y-1">
                  <label htmlFor="email" className="text-xs font-bold text-muted-foreground uppercase tracking-wide">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="officer@vendorbridge.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setErrorMsg("");
                      }}
                      className="pl-10 h-11 border-border rounded-xl focus-visible:ring-primary text-xs"
                      disabled={isLoading}
                    />
                  </div>
                </div>

                {/* Password Input */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <label htmlFor="password" className="text-xs font-bold text-muted-foreground uppercase tracking-wide">
                      Password
                    </label>
                    <a href="#forgot" onClick={(e) => { e.preventDefault(); alert("In a real system, a password reset link would be dispatched. For this demo, please select a sandbox account below!"); }} className="text-[10px] text-primary hover:underline font-bold">
                      Forgot?
                    </a>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setErrorMsg("");
                      }}
                      className="pl-10 pr-10 h-11 border-border rounded-xl focus-visible:ring-primary text-xs"
                      disabled={isLoading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 p-0.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Checkbox */}
                <div className="flex items-center gap-2 select-none py-1">
                  <input
                    type="checkbox"
                    id="remember"
                    className="w-3.5 h-3.5 accent-primary cursor-pointer rounded border-border"
                  />
                  <label htmlFor="remember" className="text-[11px] font-bold text-muted-foreground cursor-pointer">
                    Remember this device for 30 days
                  </label>
                </div>

                {/* Submit button */}
                <Button
                  type="submit"
                  className="w-full bg-primary hover:bg-primary/95 text-primary-foreground font-bold h-11 rounded-xl shadow-md flex items-center justify-center gap-1.5 text-xs transition-all cursor-pointer"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Verifying Credentials...
                    </>
                  ) : (
                    <>
                      Sign In to Workspace <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </Button>

              </form>
            </CardContent>
          </Card>

          {/* Quick Sandbox Login options */}
          <div className="space-y-3.5">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                Or Simulate Demo Persona
              </span>
              <span className="h-px bg-border flex-1" />
              <Badge className="bg-primary/10 text-primary border-primary/20 text-[9px] font-bold">
                Sandbox Mode
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {demoAccounts.map((account) => {
                const IconComponent = account.icon;
                return (
                  <button
                    key={account.role}
                    onClick={() => handleQuickLogin(account.role, account.email)}
                    className={`flex items-center gap-3 p-3 bg-card rounded-xl border text-left cursor-pointer transition-all duration-200 select-none ${account.color}`}
                    disabled={isLoading}
                  >
                    <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center shrink-0">
                      <IconComponent className="w-4.5 h-4.5" />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="font-bold text-xs truncate">{account.title}</span>
                      <span className="text-[9px] text-muted-foreground truncate">{account.email}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
