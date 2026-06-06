"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRole, UserRole } from "@/context/RoleContext";
import { motion } from "framer-motion";
import Navbar from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  TrendingUp,
  Clock,
  ShieldCheck,
  Users,
  ArrowRight,
  Sparkles,
  Layers,
  Cpu,
  FileText,
  BadgeCent,
  CheckCircle2,
  DollarSign,
  Briefcase,
  ExternalLink,
  ChevronRight,
  Shield
} from "lucide-react";

export default function HomePage() {
  const { role, switchRole, mockUsers } = useRole();
  const router = useRouter();

  // ROI Calculator States
  const [rfqVolume, setRfqVolume] = useState(25);
  const [averageSpend, setAverageSpend] = useState(15000);

  // Mock RFQ evaluator active selection
  const [selectedBidIndex, setSelectedBidIndex] = useState<number | null>(0);

  // Simulator Formulas
  // Manual: $220/RFQ in administrative costs + 3% sourcing inefficiency on spend
  const manualCost = rfqVolume * 220 + (rfqVolume * averageSpend * 0.035);
  // Vendor Bridge: $25/RFQ in automation overhead + 0.5% sourcing inefficiency
  const vendorBridgeCost = rfqVolume * 25 + (rfqVolume * averageSpend * 0.006);
  const totalSavings = Math.max(0, manualCost - vendorBridgeCost);
  const hoursSaved = rfqVolume * 7.5; // 7.5 hours saved per RFQ in analysis & chasing vendors

  const mockBids = [
    {
      supplier: "Acme Industrial Supplies",
      price: "$12,400",
      leadTime: "3 days",
      score: "94/100",
      type: "Cheapest",
      isCheapest: true,
      badgeColor: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
    },
    {
      supplier: "Global Logistics Partners",
      price: "$14,100",
      leadTime: "1 day",
      score: "96/100",
      type: "Fastest",
      isCheapest: false,
      badgeColor: "bg-blue-500/10 text-blue-600 dark:text-blue-400"
    },
    {
      supplier: "Zenith Tech Systems",
      price: "$13,800",
      leadTime: "5 days",
      score: "81/100",
      type: "Standard",
      isCheapest: false,
      badgeColor: "bg-zinc-500/10 text-zinc-600 dark:text-zinc-400"
    }
  ];

  const handleRoleQuickLaunch = (selectedRole: UserRole) => {
    switchRole(selectedRole);
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans selection:bg-primary/20">
      {/* Navigation Header */}
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-16 md:pt-28 md:pb-24 bg-gradient-to-b from-primary/5 via-transparent to-transparent">
        {/* Abstract Background Accents */}
        <div className="absolute inset-0 z-0 pointer-events-none opacity-40 dark:opacity-20">
          <div className="absolute top-[-10%] left-[-10%] w-[45%] h-[45%] rounded-full bg-accent blur-[120px]" />
          <div className="absolute bottom-[20%] right-[-10%] w-[35%] h-[35%] rounded-full bg-secondary blur-[100px]" />
        </div>

        <div className="container mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Hero Left Column Text Info */}
            <div className="lg:col-span-7 text-center lg:text-left space-y-6">
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary-foreground select-none">
                  <Sparkles className="w-3.5 h-3.5" /> Next-Gen Enterprise Procurement
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="text-4xl sm:text-5xl md:text-6xl font-bold font-display text-foreground tracking-tight leading-[1.08]"
              >
                Bridge the Gap in <br />
                <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent dark:from-secondary dark:to-accent">
                  Procurement Operations
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="text-muted-foreground text-sm sm:text-base md:text-lg max-w-2xl mx-auto lg:mx-0 leading-relaxed font-medium"
              >
                Unify RFQ analysis, automated purchase ordering, and collaborative multi-level approval workflows in a single secure, sandbox-enabled, high-performance platform.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2"
              >
                <Link href="/login" className="w-full sm:w-auto">
                  <Button className="w-full sm:w-auto bg-primary hover:bg-primary/95 text-primary-foreground font-bold px-8 py-6 rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all text-sm flex items-center justify-center gap-2">
                    Enter App Console <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <a href="#simulator" className="w-full sm:w-auto">
                  <Button variant="outline" className="w-full sm:w-auto border-border hover:bg-muted font-bold px-8 py-6 rounded-xl text-sm">
                    Calculate Savings
                  </Button>
                </a>
              </motion.div>

              {/* Statistics Row Banner */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="pt-8 grid grid-cols-2 sm:grid-cols-4 gap-6 text-left border-t border-border/60 max-w-xl mx-auto lg:mx-0"
              >
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold font-display text-primary dark:text-foreground">18.4%</h3>
                  <p className="text-[10px] sm:text-xs text-muted-foreground font-semibold uppercase tracking-wide">Avg Savings</p>
                </div>
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold font-display text-primary dark:text-foreground">1.2 hrs</h3>
                  <p className="text-[10px] sm:text-xs text-muted-foreground font-semibold uppercase tracking-wide">Approval Speed</p>
                </div>
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold font-display text-primary dark:text-foreground">$420k+</h3>
                  <p className="text-[10px] sm:text-xs text-muted-foreground font-semibold uppercase tracking-wide">Volume Managed</p>
                </div>
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold font-display text-primary dark:text-foreground">48+</h3>
                  <p className="text-[10px] sm:text-xs text-muted-foreground font-semibold uppercase tracking-wide">Vetted Vendors</p>
                </div>
              </motion.div>
            </div>

            {/* Hero Right Column Interactive Preview */}
            <div className="lg:col-span-5 relative">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="relative z-10"
              >
                {/* Simulated Procurement App Screen */}
                <Card className="bg-card border-border shadow-2xl overflow-hidden rounded-2xl">
                  {/* Decorative bar */}
                  <div className="bg-primary/5 dark:bg-muted/40 px-4 py-3 border-b border-border flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                      <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
                      <span className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
                    </div>
                    <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">
                      RFQ Sourcing Console
                    </span>
                    <Badge variant="outline" className="text-[8px] bg-primary/5 text-primary border-primary/20">
                      Auto-Pilot
                    </Badge>
                  </div>

                  <div className="p-4 sm:p-5 space-y-4">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-muted-foreground">Active RFQ</span>
                        <span className="text-[10px] font-semibold text-primary">RFQ-2026-IT</span>
                      </div>
                      <h4 className="text-sm font-bold font-display truncate">
                        Sourcing: High-Performance GPU Nodes
                      </h4>
                    </div>

                    {/* Interactive Sourcing Grid */}
                    <div className="space-y-2.5">
                      <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">
                        Compare Incoming Bids (Interactive)
                      </p>
                      
                      <div className="space-y-2">
                        {mockBids.map((bid, index) => {
                          const isSelected = selectedBidIndex === index;
                          return (
                            <div
                              key={bid.supplier}
                              onClick={() => setSelectedBidIndex(index)}
                              className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                                isSelected
                                  ? "border-primary bg-primary/5 shadow-sm scale-[1.01]"
                                  : "border-border hover:bg-muted/50"
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-bold">{bid.supplier}</span>
                                <Badge className={`text-[8px] px-1.5 py-0.2 capitalize font-bold ${bid.badgeColor}`}>
                                  {bid.type}
                                </Badge>
                              </div>
                              <div className="flex items-center justify-between mt-1.5 text-[10px] text-muted-foreground">
                                <span>Price: <strong className="text-foreground">{bid.price}</strong></span>
                                <span>Delivery: <strong className="text-foreground">{bid.leadTime}</strong></span>
                                <span>Score: <strong className="text-foreground">{bid.score}</strong></span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Interactive Selection Output */}
                    <div className="bg-muted/40 p-3 rounded-xl border border-border flex items-center justify-between">
                      <div className="space-y-0.5">
                        <span className="text-[9px] text-muted-foreground uppercase font-bold tracking-wider">
                          Award Recommendation
                        </span>
                        <p className="text-xs font-bold text-foreground truncate">
                          {selectedBidIndex !== null ? mockBids[selectedBidIndex].supplier : "Select a bid above"}
                        </p>
                      </div>
                      {selectedBidIndex !== null && (
                        <div className="flex flex-col items-end">
                          <span className="text-[9px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-0.5">
                            <CheckCircle2 className="w-3 h-3" /> Auto-Selected
                          </span>
                          <span className="text-[10px] font-semibold text-muted-foreground">
                            {mockBids[selectedBidIndex].price}
                          </span>
                        </div>
                      )}
                    </div>

                    <Link href="/login" className="block">
                      <Button className="w-full bg-primary hover:bg-primary/95 text-primary-foreground text-xs font-bold py-2.5 rounded-xl shadow flex items-center justify-center gap-1">
                        Go to Sign In <ArrowRight className="w-3.5 h-3.5" />
                      </Button>
                    </Link>
                  </div>
                </Card>

                {/* Micro Float badge */}
                <div className="absolute -bottom-4 -left-4 bg-background border border-border shadow-lg p-3 rounded-xl flex items-center gap-2 animate-bounce duration-1000">
                  <div className="w-7 h-7 bg-emerald-500/15 rounded-lg flex items-center justify-center text-emerald-500">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-foreground">Sourcing Audit Passed</p>
                    <p className="text-[8px] text-muted-foreground">Hash 100% Immutable</p>
                  </div>
                </div>
              </motion.div>
            </div>

          </div>
        </div>
      </section>

      {/* Core Features Grid */}
      <section id="features" className="py-20 bg-muted/30 border-y border-border">
        <div className="container mx-auto px-4 sm:px-6">
          
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
            <h2 className="text-xs font-bold text-primary dark:text-secondary uppercase tracking-widest">
              Core Capabilities
            </h2>
            <h3 className="text-3xl font-bold font-display text-foreground tracking-tight sm:text-4xl">
              An End-to-End Sourcing Ecosystem
            </h3>
            <p className="text-sm text-muted-foreground font-medium">
              We replace spreadsheet comparisons and messy email threads with structural, auditable automation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Feature 1 */}
            <Card className="bg-card border-border hover:shadow-md hover:scale-[1.01] transition-all duration-300">
              <CardContent className="p-6 space-y-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary dark:text-primary-foreground">
                  <Cpu className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-lg font-display">Comparative RFQ Analysis</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Consolidate supplier bids automatically. Auto-highlight options based on speed, cost, or composite score parameters.
                </p>
              </CardContent>
            </Card>

            {/* Feature 2 */}
            <Card className="bg-card border-border hover:shadow-md hover:scale-[1.01] transition-all duration-300">
              <CardContent className="p-6 space-y-4">
                <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center text-secondary">
                  <FileText className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-lg font-display">Automated PO Dispatch</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Instantly construct and transmit Purchase Orders to chosen suppliers upon RFQ award clearance. Eliminate copy-paste manual errors.
                </p>
              </CardContent>
            </Card>

            {/* Feature 3 */}
            <Card className="bg-card border-border hover:shadow-md hover:scale-[1.01] transition-all duration-300">
              <CardContent className="p-6 space-y-4">
                <div className="w-12 h-12 rounded-xl bg-accent/25 flex items-center justify-center text-accent-foreground">
                  <BadgeCent className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-lg font-display">Role-based Approvals</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Route recommendations to matching organization officers based on threshold values. Keep audit signatures fully catalogued.
                </p>
              </CardContent>
            </Card>

            {/* Feature 4 */}
            <Card className="bg-card border-border hover:shadow-md hover:scale-[1.01] transition-all duration-300">
              <CardContent className="p-6 space-y-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-lg font-display">Immutable Security Logs</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Every decision, clearance, and PO dispatch is registered with permanent cryptographic audit hashes for absolute security tracking.
                </p>
              </CardContent>
            </Card>

          </div>
        </div>
      </section>

      {/* ROI Calculator Section */}
      <section id="simulator" className="py-20 bg-background relative overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 relative z-10">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left ROI calculator info */}
            <div className="lg:col-span-5 space-y-5 text-center lg:text-left">
              <span className="text-xs font-bold text-primary dark:text-secondary uppercase tracking-widest">
                Interactive Calculator
              </span>
              <h3 className="text-3xl font-bold font-display tracking-tight text-foreground sm:text-4xl">
                Measure Sourcing ROI
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed font-medium">
                Traditional offline procurement pipelines lose valuable time in manual quote parsing, vendor follow-ups, and approval delays. Use the simulator to calculate potential efficiency gains.
              </p>
              
              <div className="space-y-4 pt-4 text-left hidden lg:block">
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-primary text-[10px] font-bold shrink-0 mt-0.5">✓</div>
                  <p className="text-xs text-muted-foreground"><strong>7.5 hours saved</strong> per RFQ cycle on average.</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-primary text-[10px] font-bold shrink-0 mt-0.5">✓</div>
                  <p className="text-xs text-muted-foreground">Up to <strong>80% reduction</strong> in administrative processing costs.</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-primary text-[10px] font-bold shrink-0 mt-0.5">✓</div>
                  <p className="text-xs text-muted-foreground">Sourcing leakage prevention: secure rates matching market averages.</p>
                </div>
              </div>
            </div>

            {/* Right ROI slider widget */}
            <div className="lg:col-span-7">
              <Card className="bg-card border-border shadow-xl rounded-2xl overflow-hidden">
                <div className="bg-primary/5 dark:bg-accent/10 px-6 py-4 border-b border-border">
                  <h4 className="font-bold text-sm font-display flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-primary" /> Savings & Efficiency Simulator
                  </h4>
                </div>
                
                <CardContent className="p-6 space-y-6">
                  
                  {/* Slider 1: RFQ volume */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-muted-foreground">Monthly RFQ Volume</span>
                      <span className="text-primary">{rfqVolume} RFQs</span>
                    </div>
                    <input
                      type="range"
                      min="2"
                      max="100"
                      value={rfqVolume}
                      onChange={(e) => setRfqVolume(parseInt(e.target.value))}
                      className="w-full accent-primary h-2 bg-muted rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="flex justify-between text-[9px] text-muted-foreground font-semibold">
                      <span>2 RFQs</span>
                      <span>50 RFQs</span>
                      <span>100 RFQs</span>
                    </div>
                  </div>

                  {/* Slider 2: average spend */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-muted-foreground">Average Spend per RFQ</span>
                      <span className="text-primary">${averageSpend.toLocaleString()}</span>
                    </div>
                    <input
                      type="range"
                      min="1000"
                      max="100000"
                      step="1000"
                      value={averageSpend}
                      onChange={(e) => setAverageSpend(parseInt(e.target.value))}
                      className="w-full accent-primary h-2 bg-muted rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="flex justify-between text-[9px] text-muted-foreground font-semibold">
                      <span>$1,000</span>
                      <span>$50,000</span>
                      <span>$100,000</span>
                    </div>
                  </div>

                  {/* Output Counters Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-border/80">
                    
                    {/* Savings Counter */}
                    <div className="p-4 bg-primary/5 dark:bg-primary/10 border border-primary/20 rounded-xl space-y-1">
                      <p className="text-[10px] text-primary dark:text-primary-foreground uppercase font-bold tracking-wider">
                        Est. Monthly Savings
                      </p>
                      <h3 className="text-2xl font-bold font-display text-primary dark:text-foreground">
                        ${Math.round(totalSavings).toLocaleString()}
                      </h3>
                      <p className="text-[9px] text-muted-foreground">Efficiency & price optimization</p>
                    </div>

                    {/* Hours saved */}
                    <div className="p-4 bg-secondary/5 dark:bg-secondary/10 border border-secondary/20 rounded-xl space-y-1">
                      <p className="text-[10px] text-secondary dark:text-secondary-foreground uppercase font-bold tracking-wider">
                        Procurement Time Saved
                      </p>
                      <h3 className="text-2xl font-bold font-display text-secondary">
                        {hoursSaved} hrs
                      </h3>
                      <p className="text-[9px] text-muted-foreground">Sourcing operations labor</p>
                    </div>

                    {/* Speed multiplier */}
                    <div className="p-4 bg-accent/20 dark:bg-accent/10 border border-accent/30 rounded-xl space-y-1">
                      <p className="text-[10px] text-accent-foreground uppercase font-bold tracking-wider">
                        Processing speed
                      </p>
                      <h3 className="text-2xl font-bold font-display text-accent-foreground flex items-center gap-1">
                        ~5.8x <span className="text-xs font-semibold">faster</span>
                      </h3>
                      <p className="text-[9px] text-muted-foreground">Collaborative automated logic</p>
                    </div>

                  </div>

                  {/* Visual Cost Comparison Bar */}
                  <div className="space-y-2 pt-2">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">
                      Cost Comparison Breakdown
                    </p>
                    <div className="h-6 w-full rounded-lg bg-muted flex overflow-hidden text-[9px] font-bold text-white relative">
                      {/* Manual Cost Bar representation */}
                      <div
                        className="bg-red-500/80 flex items-center justify-center transition-all duration-300"
                        style={{ width: `${(manualCost / (manualCost + vendorBridgeCost)) * 100}%` }}
                      >
                        Manual (${Math.round(manualCost).toLocaleString()})
                      </div>
                      {/* Vendor Bridge Bar */}
                      <div
                        className="bg-emerald-600 dark:bg-emerald-500 flex items-center justify-center transition-all duration-300"
                        style={{ width: `${(vendorBridgeCost / (manualCost + vendorBridgeCost)) * 100}%` }}
                      >
                        VB (${Math.round(vendorBridgeCost).toLocaleString()})
                      </div>
                    </div>
                  </div>

                </CardContent>
              </Card>
            </div>

          </div>
        </div>
      </section>

      {/* Sandbox Role Quick Play Section */}
      <section id="sandbox" className="py-20 bg-muted/40 border-t border-border">
        <div className="container mx-auto px-4 sm:px-6">
          
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
            <h2 className="text-xs font-bold text-primary dark:text-secondary uppercase tracking-widest">
              Interactive Sandbox Demo
            </h2>
            <h3 className="text-3xl font-bold font-display text-foreground tracking-tight sm:text-4xl">
              Experience the Four Pillars of Sourcing
            </h3>
            <p className="text-sm text-muted-foreground font-medium">
              We support distinct dashboard experiences. Select an execution persona below to immediately log in and explore.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Admin Role Card */}
            <Card className="bg-card border-border hover:shadow-lg transition-shadow relative overflow-hidden flex flex-col justify-between">
              <div className="p-6 space-y-4">
                <div className="w-10 h-10 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center">
                  <Shield className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-base font-display">System Administrator</h4>
                  <p className="text-[10px] text-muted-foreground font-semibold">User: {mockUsers.admin.name}</p>
                </div>
                <p className="text-xs text-muted-foreground leading-normal">
                  Audit immutable cryptographic logs, control registered users directory, and supervise configurations.
                </p>
              </div>
              <div className="p-6 pt-0">
                <Button
                  onClick={() => handleRoleQuickLaunch("admin")}
                  variant="outline"
                  className="w-full text-xs font-bold border-border hover:bg-red-500/10 hover:text-red-500 cursor-pointer"
                >
                  Enter as Admin <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            </Card>

            {/* Officer Role Card */}
            <Card className="bg-card border-border hover:shadow-lg transition-shadow relative overflow-hidden flex flex-col justify-between">
              <div className="p-6 space-y-4">
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-base font-display">Procurement Officer</h4>
                  <p className="text-[10px] text-muted-foreground font-semibold">User: {mockUsers.officer.name}</p>
                </div>
                <p className="text-xs text-muted-foreground leading-normal">
                  Publish RFQs, invite suppliers, inspect side-by-side bid metrics, and dispatch purchase orders.
                </p>
              </div>
              <div className="p-6 pt-0">
                <Button
                  onClick={() => handleRoleQuickLaunch("officer")}
                  variant="outline"
                  className="w-full text-xs font-bold border-border hover:bg-primary/10 hover:text-primary cursor-pointer"
                >
                  Enter as Officer <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            </Card>

            {/* Approver Role Card */}
            <Card className="bg-card border-border hover:shadow-lg transition-shadow relative overflow-hidden flex flex-col justify-between">
              <div className="p-6 space-y-4">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-base font-display">Financial Approver</h4>
                  <p className="text-[10px] text-muted-foreground font-semibold">User: {mockUsers.approver.name}</p>
                </div>
                <p className="text-xs text-muted-foreground leading-normal">
                  Approve/reject bid awards recommendations exceeding threshold limits, ensuring budget compliance.
                </p>
              </div>
              <div className="p-6 pt-0">
                <Button
                  onClick={() => handleRoleQuickLaunch("approver")}
                  variant="outline"
                  className="w-full text-xs font-bold border-border hover:bg-amber-500/10 hover:text-amber-500 cursor-pointer"
                >
                  Enter as Approver <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            </Card>

            {/* Vendor Role Card */}
            <Card className="bg-card border-border hover:shadow-lg transition-shadow relative overflow-hidden flex flex-col justify-between">
              <div className="p-6 space-y-4">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-base font-display">Supplier / Vendor</h4>
                  <p className="text-[10px] text-muted-foreground font-semibold">User: {mockUsers.vendor.name}</p>
                </div>
                <p className="text-xs text-muted-foreground leading-normal">
                  Access incoming RFQ tenders, draft bidding proposals, submit rates, and confirm PO fulfillment receipts.
                </p>
              </div>
              <div className="p-6 pt-0">
                <Button
                  onClick={() => handleRoleQuickLaunch("vendor")}
                  variant="outline"
                  className="w-full text-xs font-bold border-border hover:bg-blue-500/10 hover:text-blue-500 cursor-pointer"
                >
                  Enter as Vendor <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            </Card>

          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card mt-auto">
        <div className="container mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center text-primary-foreground font-bold font-display text-xs">
              VB
            </div>
            <span className="font-bold text-sm tracking-tight text-foreground">
              Vendor Bridge
            </span>
            <span className="text-[9px] text-muted-foreground uppercase border border-border px-1.5 py-0.2 rounded bg-muted/30">
              Sandbox OS
            </span>
          </div>

          <p className="text-[11px] text-muted-foreground text-center sm:text-left">
            © 2026 Vendor Bridge. Created for demonstration purposes. All systems online and auditable.
          </p>

          <div className="flex items-center gap-4 text-xs font-bold text-muted-foreground">
            <a href="#features" className="hover:text-primary transition-colors">Features</a>
            <a href="#simulator" className="hover:text-primary transition-colors">ROI Simulator</a>
            <Link href="/login" className="hover:text-primary transition-colors flex items-center gap-0.5">
              Dashboard Console <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
