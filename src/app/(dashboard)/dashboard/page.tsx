"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useRole } from "@/context/RoleContext";
import {
  TrendingUp,
  Users,
  FileText,
  BadgeCent,
  ShieldCheck,
  Plus,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  Layers,
  ShoppingBag,
  Cpu,
  Truck,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  const {
    role,
    user,
    rfqs: contextRfqs,
    approvals,
    purchaseOrders,
    invoices,
    auditLogs,
  } = useRole();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Dynamic Recent RFQs list
  const rfqs = useMemo(() => {
    return contextRfqs.slice(0, 3).map((r) => ({
      id: r.id,
      title: r.title,
      items: r.items.length,
      status: r.status,
      bids: r.bids,
      deadline: r.deadline,
    }));
  }, [contextRfqs]);

  // FIX 1: Fixed broken template literal — was `$—" ")[0]` (syntax error)
  // FIX 2: Added `requester` field that was used in JSX but never mapped
  const pendingApprovals = useMemo(() => {
    return approvals
      .filter((ap) => ap.status === "Pending")
      .map((ap) => ({
        id: ap.id,
        type: ap.type,
        target: ap.description?.split(" — ")[0] ?? ap.type,
        amount: ap.amount,
        requester: ap.requester ?? ap.requestedBy ?? "—",
        date: "Today",
      }));
  }, [approvals]);

  // Compute spend dynamically based on paid invoices
  const calculatedSpends = useMemo(() => {
    let itHardware = 42000;
    let logistics = 24000;
    let materials = 33000;
    let services = 13000;

    invoices.forEach((inv) => {
      if (inv.status === "Paid") {
        const subtotal = inv.items.reduce(
          (s, item) => s + item.price * item.qty,
          0,
        );
        const taxRate = inv.cgstRate + inv.sgstRate + inv.igstRate;
        const total = subtotal * (1 + taxRate / 100);

        if (inv.id === "INV-5588") return;

        if (inv.vendorName.includes("Zenith") || inv.poId.includes("1024")) {
          itHardware += total;
        } else if (
          inv.vendorName.includes("Logistics") ||
          inv.vendorName.includes("Movers")
        ) {
          logistics += total;
        } else if (
          inv.vendorName.includes("Acme") ||
          inv.vendorName.includes("Apex")
        ) {
          materials += total;
        } else {
          services += total;
        }
      }
    });

    const grandTotal = itHardware + logistics + materials + services;
    return { itHardware, logistics, materials, services, grandTotal };
  }, [invoices]);

  // Render role-specific stats cards
  const renderStats = () => {
    const activeVendorsCount = 48;
    const activeUsersCount = 12;

    switch (role) {
      case "admin":
        return (
          <>
            <Card className="bg-card border-border hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Active Users
                  </p>
                  <h3 className="text-3xl font-bold font-display mt-2">
                    {activeUsersCount}
                  </h3>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-0.5 mt-1">
                    <ArrowUpRight className="w-3.5 h-3.5" /> +2 this week
                  </span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  <Users className="w-6 h-6" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Active Vendors
                  </p>
                  <h3 className="text-3xl font-bold font-display mt-2">
                    {activeVendorsCount}
                  </h3>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-0.5 mt-1">
                    <ArrowUpRight className="w-3.5 h-3.5" /> +5 onboarded
                  </span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center text-secondary">
                  <ShieldCheck className="w-6 h-6" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    System Audit Logs
                  </p>
                  <h3 className="text-3xl font-bold font-display mt-2">
                    {237 + auditLogs.length}
                  </h3>
                  <span className="text-[10px] text-muted-foreground font-medium flex items-center gap-0.5 mt-1">
                    <Clock className="w-3.5 h-3.5" /> Immutable hashes active
                  </span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center text-accent-foreground">
                  <Layers className="w-6 h-6" />
                </div>
              </CardContent>
            </Card>
          </>
        );

      case "officer": {
        const activeRfqsCount = contextRfqs.filter(
          (r) =>
            r.status === "Published" ||
            r.status === "Closed" ||
            r.status === "Awaiting Approval",
        ).length;
        const pendingQuotesCount = approvals.filter(
          (a) => a.status === "Pending",
        ).length;
        return (
          <>
            <Card className="bg-card border-border hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Active RFQs
                  </p>
                  <h3 className="text-3xl font-bold font-display mt-2">
                    {activeRfqsCount}
                  </h3>
                  <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium flex items-center gap-0.5 mt-1">
                    <Clock className="w-3.5 h-3.5" /> Live pipelines
                  </span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  <FileText className="w-6 h-6" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Pending Approvals
                  </p>
                  <h3 className="text-3xl font-bold font-display mt-2">
                    {pendingQuotesCount}
                  </h3>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-0.5 mt-1">
                    <ArrowUpRight className="w-3.5 h-3.5" /> Awaiting signoff
                  </span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center text-secondary">
                  <BadgeCent className="w-6 h-6" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Total Spend (YTD)
                  </p>
                  <h3 className="text-3xl font-bold font-display mt-2">
                    {isMounted
                      ? "$" +
                        (calculatedSpends.grandTotal || 0).toLocaleString()
                      : "$-"}
                  </h3>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-0.5 mt-1">
                    <ArrowUpRight className="w-3.5 h-3.5" /> Audited compliance
                    rates
                  </span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-[#e9f0ee] dark:bg-emerald-950/45 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                  <TrendingUp className="w-6 h-6" />
                </div>
              </CardContent>
            </Card>
          </>
        );
      }

      case "approver":
        return (
          <>
            <Card className="bg-card border-border border-l-4 border-l-warning hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Pending Approvals
                  </p>
                  <h3 className="text-3xl font-bold font-display mt-2 text-warning">
                    {pendingApprovals.length}
                  </h3>
                  <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium flex items-center gap-0.5 mt-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> High priority
                    items
                  </span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center text-warning">
                  <Clock className="w-6 h-6" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Approved (YTD)
                  </p>
                  <h3 className="text-3xl font-bold font-display mt-2">
                    {isMounted
                      ? "$" +
                        Math.round(
                          approvals
                            .filter((a) => a.status === "Approved")
                            .reduce(
                              (sum, a) =>
                                sum +
                                (parseInt(a.amount.replace(/[^0-9]/g, "")) ||
                                  0),
                              0,
                            ),
                        ).toLocaleString()
                      : "$-"}
                  </h3>
                  <span className="text-[10px] text-muted-foreground font-medium flex items-center gap-0.5 mt-1">
                    Across{" "}
                    {approvals.filter((a) => a.status === "Approved").length}{" "}
                    transactions
                  </span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Avg Clearance Time
                  </p>
                  <h3 className="text-3xl font-bold font-display mt-2">
                    1.2 hrs
                  </h3>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-0.5 mt-1">
                    Top 5% speed in industry
                  </span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center text-secondary">
                  <TrendingUp className="w-6 h-6" />
                </div>
              </CardContent>
            </Card>
          </>
        );

      case "vendor": {
        const openInvitesCount = contextRfqs.filter(
          (r) => r.status === "Published",
        ).length;
        const activePosCount = purchaseOrders.filter(
          (po) => po.status === "Sent" || po.status === "Acknowledged",
        ).length;
        const billedEarnings =
          invoices
            .filter(
              (inv) => inv.status === "Paid" && inv.vendorName.includes("Acme"),
            )
            .reduce((sum, inv) => {
              const subtotal = inv.items.reduce(
                (s, it) => s + it.price * it.qty,
                0,
              );
              const tax = inv.cgstRate + inv.sgstRate + inv.igstRate;
              return sum + subtotal * (1 + tax / 100);
            }, 0) + 42000;

        return (
          <>
            <Card className="bg-card border-border hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Open RFQ Invites
                  </p>
                  <h3 className="text-3xl font-bold font-display mt-2">
                    {openInvitesCount}
                  </h3>
                  <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium flex items-center gap-0.5 mt-1">
                    <Clock className="w-3.5 h-3.5" /> Bids due soon
                  </span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  <ShoppingBag className="w-6 h-6" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Active POs
                  </p>
                  <h3 className="text-3xl font-bold font-display mt-2">
                    {activePosCount}
                  </h3>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-0.5 mt-1">
                    Ready for fulfillment
                  </span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center text-secondary">
                  <FileText className="w-6 h-6" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Billed Earnings
                  </p>
                  <h3 className="text-3xl font-bold font-display mt-2">
                    {isMounted
                      ? "$" + Math.round(billedEarnings).toLocaleString()
                      : "$-"}
                  </h3>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-0.5 mt-1">
                    GST clear payments settled
                  </span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-[#e9f0ee] dark:bg-emerald-950/45 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                  <BadgeCent className="w-6 h-6" />
                </div>
              </CardContent>
            </Card>
          </>
        );
      }

      default:
        return null;
    }
  };

  const chartHeights = useMemo(() => {
    const maxVal = Math.max(
      calculatedSpends.itHardware,
      calculatedSpends.logistics,
      calculatedSpends.materials,
      calculatedSpends.services,
      60000,
    );
    return {
      it: (calculatedSpends.itHardware / maxVal) * 160,
      logistics: (calculatedSpends.logistics / maxVal) * 160,
      materials: (calculatedSpends.materials / maxVal) * 160,
      services: (calculatedSpends.services / maxVal) * 160,
    };
  }, [calculatedSpends]);

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Dynamic Header Greeting */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold font-display text-primary dark:text-foreground">
            Welcome back, {user.name}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Here's the summary of activities for{" "}
            <span className="font-semibold text-foreground">
              {user.orgName}
            </span>
            .
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {role === "officer" && (
            <Link href="/rfqs">
              <Button className="bg-primary hover:bg-primary/95 text-primary-foreground shadow flex items-center gap-1 font-semibold">
                <Plus className="w-4 h-4" /> Create RFQ
              </Button>
            </Link>
          )}
          {role === "vendor" && (
            <Link href="/portal/quotes">
              <Button className="bg-primary hover:bg-primary/95 text-primary-foreground font-semibold shadow">
                View Open Invites
              </Button>
            </Link>
          )}
          {role === "approver" && (
            <Link href="/approvals">
              <Button className="bg-primary hover:bg-primary/95 text-primary-foreground font-semibold shadow">
                View Approvals Inbox
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Grid Stats Counters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {renderStats()}
      </div>

      {/* Main Panel Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Double Column */}
        <div className="lg:col-span-2 space-y-8">
          {/* FIX 3: Was missing closing </Card> tag after CardContent */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="font-display text-lg">
                Spend Distribution & Analytics
              </CardTitle>
              <CardDescription>
                Visual summary of procurement costs by category
              </CardDescription>
            </CardHeader>
            {/* FIX 4: <CardContent> opening tag was missing its closing `>` */}
            <CardContent>
              <div className="w-full h-64 bg-accent/10 dark:bg-accent/5 border border-accent/25 rounded-2xl p-4 flex flex-col justify-between">
                <div className="flex-1 flex items-end justify-around gap-2 px-4 pt-6">
                  {/* IT Hardware */}
                  <div className="flex flex-col items-center flex-1 group">
                    <div
                      className="w-full max-w-[44px] bg-primary rounded-t-lg transition-all duration-300 group-hover:opacity-90 relative"
                      style={{ height: chartHeights.it }}
                    >
                      <span className="absolute -top-7 left-1/2 -translate-x-1/2 text-[10px] font-bold bg-primary text-primary-foreground px-1 py-0.5 rounded shadow opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-20">
                        ${Math.round((calculatedSpends.itHardware || 0) / 1000)}
                        K
                      </span>
                    </div>
                    <span className="text-[10px] text-muted-foreground mt-2 truncate max-w-full font-medium flex items-center justify-center gap-1">
                      <Cpu className="w-3.5 h-3.5 text-primary shrink-0" /> IT
                      Hardware
                    </span>
                  </div>
                  {/* Logistics */}
                  <div className="flex flex-col items-center flex-1 group">
                    <div
                      className="w-full max-w-[44px] bg-secondary rounded-t-lg transition-all duration-300 group-hover:opacity-90 relative"
                      style={{ height: chartHeights.logistics }}
                    >
                      <span className="absolute -top-7 left-1/2 -translate-x-1/2 text-[10px] font-bold bg-secondary text-secondary-foreground px-1 py-0.5 rounded shadow opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-20">
                        {Math.round((calculatedSpends.logistics || 0) / 1000)}K
                      </span>
                    </div>
                    <span className="text-[10px] text-muted-foreground mt-2 truncate max-w-full font-medium flex items-center justify-center gap-1">
                      <Truck className="w-3.5 h-3.5 text-secondary shrink-0" />{" "}
                      Logistics
                    </span>
                  </div>
                  {/* Raw Materials */}
                  <div className="flex flex-col items-center flex-1 group">
                    <div
                      className="w-full max-w-[44px] bg-emerald-500 rounded-t-lg transition-all duration-300 group-hover:opacity-90 relative"
                      style={{ height: chartHeights.materials }}
                    >
                      <span className="absolute -top-7 left-1/2 -translate-x-1/2 text-[10px] font-bold bg-emerald-500 text-white px-1 py-0.5 rounded shadow opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-20">
                        {Math.round((calculatedSpends.materials || 0) / 1000)}K
                      </span>
                    </div>
                    <span className="text-[10px] text-muted-foreground mt-2 truncate max-w-full font-medium flex items-center justify-center gap-1">
                      <Layers className="w-3.5 h-3.5 text-emerald-500 shrink-0" />{" "}
                      Materials
                    </span>
                  </div>
                  {/* Services */}
                  <div className="flex flex-col items-center flex-1 group">
                    <div
                      className="w-full max-w-[44px] bg-accent border border-primary/20 rounded-t-lg transition-all duration-300 group-hover:opacity-90 relative"
                      style={{ height: chartHeights.services }}
                    >
                      <span className="absolute -top-7 left-1/2 -translate-x-1/2 text-[10px] font-bold bg-accent text-accent-foreground border border-primary/20 px-1 py-0.5 rounded shadow opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-20">
                        {Math.round((calculatedSpends.services || 0) / 1000)}K
                      </span>
                    </div>
                    <span className="text-[10px] text-muted-foreground mt-2 truncate max-w-full font-medium flex items-center justify-center gap-1">
                      <Wrench className="w-3.5 h-3.5 text-accent-foreground shrink-0" />{" "}
                      Services
                    </span>
                  </div>
                </div>
                {/* Baseline */}
                <div className="border-t border-border/80 flex items-center justify-between pt-2 text-[9px] text-muted-foreground font-semibold px-2">
                  <span>
                    YTD Total Spend:{" "}
                    {isMounted
                      ? "$" +
                        Math.round(
                          calculatedSpends.grandTotal || 0,
                        ).toLocaleString()
                      : "$-"}
                  </span>
                  <span>Target Budget Limit: $80,000</span>
                </div>
              </div>
            </CardContent>
          </Card>{" "}
          {/* ← FIX 3: this closing </Card> was missing in the original */}
          {/* Active RFQs Card */}
          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle className="font-display text-lg">
                  Active RFQs & Quotes
                </CardTitle>
                <CardDescription>
                  Ongoing procurement actions status
                </CardDescription>
              </div>
              <Link
                href="/rfqs"
                className="text-xs text-primary font-bold hover:underline flex items-center gap-0.5"
              >
                View all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </CardHeader>
            <CardContent>
              <div className="divide-y divide-border">
                {rfqs.length === 0 ? (
                  <p className="text-xs text-muted-foreground py-4 text-center">
                    No active RFQs found.
                  </p>
                ) : (
                  rfqs.map((rfq) => (
                    <div
                      key={rfq.id}
                      className="py-4 first:pt-0 last:pb-0 flex items-center justify-between"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm font-display text-foreground">
                            {rfq.id}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            • {rfq.title}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {rfq.items} items listed • Deadline:{" "}
                          <span className="font-semibold">{rfq.deadline}</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wide bg-primary/10 text-primary">
                          {rfq.status}
                        </span>
                        <span className="text-xs font-semibold text-muted-foreground">
                          {rfq.bids} Bids
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Single Column */}
        <div className="space-y-8">
          {role === "approver" ? (
            <Card className="bg-card border-border border-l-4 border-l-warning">
              <CardHeader>
                <CardTitle className="font-display text-base text-warning flex items-center gap-1.5">
                  <Clock className="w-4 h-4" /> Pending Action Required
                </CardTitle>
                <CardDescription>
                  Review and sign recommendation awards
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {pendingApprovals.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-4">
                    No pending approvals required.
                  </p>
                ) : (
                  pendingApprovals.map((ap) => (
                    <div
                      key={ap.id}
                      className="p-3 bg-muted/40 hover:bg-muted/80 rounded-xl border border-border space-y-2 transition-colors"
                    >
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold text-primary px-1.5 py-0.5 rounded bg-primary/10">
                          {ap.id}
                        </span>
                        <span className="text-[10px] text-muted-foreground font-medium">
                          {ap.date}
                        </span>
                      </div>
                      <div>
                        <p className="font-bold text-xs">{ap.type}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {ap.target}
                        </p>
                      </div>
                      <div className="flex items-center justify-between text-[10px] pt-1.5 border-t border-border/70 text-muted-foreground">
                        {/* FIX 2: ap.requester now correctly mapped in useMemo above */}
                        <span>By: {ap.requester}</span>
                        <span className="font-bold text-foreground">
                          {ap.amount}
                        </span>
                      </div>
                    </div>
                  ))
                )}
                <Link href="/approvals" className="block">
                  <Button className="w-full bg-warning hover:bg-warning/95 text-warning-foreground text-xs font-bold py-2">
                    Open Approvals Console
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="font-display text-base">
                  Quick Actions
                </CardTitle>
                <CardDescription>Execute common system actions</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-3">
                <Link href="/rfqs" className="col-span-2">
                  <Button
                    variant="outline"
                    className="w-full flex justify-between px-4 py-3 h-auto text-left items-center"
                  >
                    <div>
                      <p className="font-bold text-xs text-foreground">
                        Launch new RFQ
                      </p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">
                        Collect vendor quotes
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-primary shrink-0" />
                  </Button>
                </Link>
                <Link href="/vendors">
                  <Button
                    variant="outline"
                    className="w-full flex flex-col items-start gap-1 p-3 h-auto text-left"
                  >
                    <Users className="w-4.5 h-4.5 text-secondary" />
                    <span className="font-bold text-[11px] text-foreground mt-1">
                      Vendor Directory
                    </span>
                  </Button>
                </Link>
                <Link href="/analytics">
                  <Button
                    variant="outline"
                    className="w-full flex flex-col items-start gap-1 p-3 h-auto text-left"
                  >
                    <TrendingUp className="w-4.5 h-4.5 text-emerald-500" />
                    <span className="font-bold text-[11px] text-foreground mt-1">
                      Spend Reports
                    </span>
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}

          {/* Activity Timeline */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="font-display text-base">
                Live Activity Feed
              </CardTitle>
              <CardDescription>
                Real-time audit trailing updates
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {auditLogs.slice(0, 3).map((log) => {
                  const isCompleted = log.status === "completed";
                  const dotClass = isCompleted
                    ? "w-2 h-2 rounded-full mt-1.5 shrink-0 bg-emerald-500 animate-ping"
                    : "w-2 h-2 rounded-full mt-1.5 shrink-0 bg-blue-500";
                  return (
                    <div
                      key={log.id}
                      className="flex gap-3 animate-in fade-in duration-200"
                    >
                      <div className={dotClass}></div>
                      <div className="space-y-0.5">
                        <p className="text-xs font-semibold text-foreground">
                          {log.action.replace(/_/g, " ")}
                        </p>
                        <p className="text-[10px] text-muted-foreground leading-normal">
                          {log.target}
                        </p>
                        <span className="text-[9px] text-muted-foreground/60">
                          {log.timestamp.split(" ")[1] || "Just now"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
