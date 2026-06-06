"use client";

import React, { useState } from "react";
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
  ExternalLink,
  Cpu,
  Truck,
  Wrench
} from "lucide-react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  const { role, user } = useRole();

  // Mock Recent RFQs list
  const rfqs = [
    { id: "RFQ-1024", title: "IT Hardware Upgrade", items: 8, status: "Published", bids: 3, deadline: "2026-06-12" },
    { id: "RFQ-1025", title: "Office Furniture Supply", items: 15, status: "Draft", bids: 0, deadline: "2026-06-20" },
    { id: "RFQ-1022", title: "Logistics Routing Contract", items: 3, status: "Awarded", bids: 5, deadline: "2026-06-01" },
  ];

  // Mock Pending approvals list
  const pendingApprovals = [
    { id: "APR-881", type: "Bid Award Selection", target: "RFQ-1024 (IT Hardware)", requester: "Dhruv Patel", amount: "$14,500", date: "Today" },
    { id: "APR-882", type: "New Vendor Clearance", target: "Global Logistics Ltd", requester: "Admin System", amount: "N/A", date: "Yesterday" },
  ];

  // Render role-specific stats cards
  const renderStats = () => {
    switch (role) {
      case "admin":
        return (
          <>
            <Card className="bg-card border-border hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Active Users</p>
                  <h3 className="text-3xl font-bold font-display mt-2">12</h3>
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
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Active Vendors</p>
                  <h3 className="text-3xl font-bold font-display mt-2">48</h3>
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
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">System Audit Logs</p>
                  <h3 className="text-3xl font-bold font-display mt-2">241</h3>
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

      case "officer":
        return (
          <>
            <Card className="bg-card border-border hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Active RFQs</p>
                  <h3 className="text-3xl font-bold font-display mt-2">5</h3>
                  <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium flex items-center gap-0.5 mt-1">
                    <Clock className="w-3.5 h-3.5" /> 2 close soon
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
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Pending Quotes</p>
                  <h3 className="text-3xl font-bold font-display mt-2">12</h3>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-0.5 mt-1">
                    <ArrowUpRight className="w-3.5 h-3.5" /> 3 newly received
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
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total Spend (YTD)</p>
                  <h3 className="text-3xl font-bold font-display mt-2">$84,950</h3>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-0.5 mt-1">
                    <ArrowUpRight className="w-3.5 h-3.5" /> 12% below budget
                  </span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-950/45 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                  <TrendingUp className="w-6 h-6" />
                </div>
              </CardContent>
            </Card>
          </>
        );

      case "approver":
        return (
          <>
            <Card className="bg-card border-border border-l-4 border-l-warning hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Pending Approvals</p>
                  <h3 className="text-3xl font-bold font-display mt-2 text-warning">{pendingApprovals.length}</h3>
                  <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium flex items-center gap-0.5 mt-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> High priority items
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
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Approved (YTD)</p>
                  <h3 className="text-3xl font-bold font-display mt-2">$124,500</h3>
                  <span className="text-[10px] text-muted-foreground font-medium flex items-center gap-0.5 mt-1">
                    Across 14 transactions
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
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Avg Clearance Time</p>
                  <h3 className="text-3xl font-bold font-display mt-2">1.2 hrs</h3>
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

      case "vendor":
        return (
          <>
            <Card className="bg-card border-border hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Open RFQ Invites</p>
                  <h3 className="text-3xl font-bold font-display mt-2">2</h3>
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
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Active POs</p>
                  <h3 className="text-3xl font-bold font-display mt-2">3</h3>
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
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Billed Earnings</p>
                  <h3 className="text-3xl font-bold font-display mt-2">$34,200</h3>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-0.5 mt-1">
                    $18,500 paid
                  </span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-950/45 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                  <BadgeCent className="w-6 h-6" />
                </div>
              </CardContent>
            </Card>
          </>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Dynamic Header Greeting */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold font-display text-primary dark:text-foreground">
            Welcome back, {user.name}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Here's the summary of activities for <span className="font-semibold text-foreground">{user.orgName}</span>.
          </p>
        </div>

        {/* Dashboard Actions */}
        <div className="flex items-center gap-2.5">
          {role === "officer" && (
            <Link href="/rfqs">
              <Button className="bg-primary hover:bg-primary/95 text-primary-foreground shadow flex items-center gap-1">
                <Plus className="w-4 h-4" /> Create RFQ
              </Button>
            </Link>
          )}
          {role === "vendor" && (
            <Link href="/portal/quotes">
              <Button className="bg-primary hover:bg-primary/95 text-primary-foreground shadow">
                View Open Invites
              </Button>
            </Link>
          )}
          {role === "approver" && (
            <Link href="/approvals">
              <Button className="bg-primary hover:bg-primary/95 text-primary-foreground shadow">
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

      {/* Main Panel Content & Interactive SVG Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Double Column: Workspace Lists / charts */}
        <div className="lg:col-span-2 space-y-8">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="font-display text-lg">Spend Distribution & Analytics</CardTitle>
              <CardDescription>Visual summary of procurement costs by category</CardDescription>
            </CardHeader>
            <CardContent>
              {/* Premium Custom SVG Chart */}
              <div className="w-full h-64 bg-accent/10 dark:bg-accent/5 border border-accent/25 rounded-2xl p-4 flex flex-col justify-between">
                <div className="flex-1 flex items-end justify-around gap-2 px-4 pt-6">
                  {/* Category 1: IT Hardware */}
                  <div className="flex flex-col items-center flex-1 group">
                    <div className="w-full max-w-[44px] bg-primary rounded-t-lg transition-all duration-300 group-hover:opacity-90 relative" style={{ height: "140px" }}>
                      <span className="absolute -top-7 left-1/2 -translate-x-1/2 text-[10px] font-bold bg-primary text-primary-foreground px-1 py-0.5 rounded shadow opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">$42k</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground mt-2 truncate max-w-full font-medium flex items-center justify-center gap-1">
                      <Cpu className="w-3.5 h-3.5 text-primary shrink-0" /> IT Hardware
                    </span>
                  </div>
                  {/* Category 2: Logistics */}
                  <div className="flex flex-col items-center flex-1 group">
                    <div className="w-full max-w-[44px] bg-secondary rounded-t-lg transition-all duration-300 group-hover:opacity-90 relative" style={{ height: "80px" }}>
                      <span className="absolute -top-7 left-1/2 -translate-x-1/2 text-[10px] font-bold bg-secondary text-secondary-foreground px-1 py-0.5 rounded shadow opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">$24k</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground mt-2 truncate max-w-full font-medium flex items-center justify-center gap-1">
                      <Truck className="w-3.5 h-3.5 text-secondary shrink-0" /> Logistics
                    </span>
                  </div>
                  {/* Category 3: Raw Materials */}
                  <div className="flex flex-col items-center flex-1 group">
                    <div className="w-full max-w-[44px] bg-success rounded-t-lg transition-all duration-300 group-hover:opacity-90 relative" style={{ height: "110px" }}>
                      <span className="absolute -top-7 left-1/2 -translate-x-1/2 text-[10px] font-bold bg-success text-success-foreground px-1 py-0.5 rounded shadow opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">$33k</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground mt-2 truncate max-w-full font-medium flex items-center justify-center gap-1">
                      <Layers className="w-3.5 h-3.5 text-success shrink-0" /> Materials
                    </span>
                  </div>
                  {/* Category 4: Services */}
                  <div className="flex flex-col items-center flex-1 group">
                    <div className="w-full max-w-[44px] bg-accent border border-primary/20 rounded-t-lg transition-all duration-300 group-hover:opacity-90 relative" style={{ height: "45px" }}>
                      <span className="absolute -top-7 left-1/2 -translate-x-1/2 text-[10px] font-bold bg-accent text-accent-foreground border border-primary/20 px-1 py-0.5 rounded shadow opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">$13k</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground mt-2 truncate max-w-full font-medium flex items-center justify-center gap-1">
                      <Wrench className="w-3.5 h-3.5 text-accent-foreground shrink-0" /> Services
                    </span>
                  </div>
                </div>
                {/* Chart Grid Lines & Baseline */}
                <div className="border-t border-border/80 flex items-center justify-between pt-2 text-[9px] text-muted-foreground font-semibold px-2">
                  <span>Q1 Total Spend: $112,000</span>
                  <span>Target Budget: $130,000</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Active Workflows Section */}
          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle className="font-display text-lg">Active RFQs & Quotes</CardTitle>
                <CardDescription>Ongoing procurement actions status</CardDescription>
              </div>
              <Link href="/rfqs" className="text-xs text-primary font-bold hover:underline flex items-center gap-0.5">
                View all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </CardHeader>
            <CardContent>
              <div className="divide-y divide-border">
                {rfqs.map((rfq) => (
                  <div key={rfq.id} className="py-4 first:pt-0 last:pb-0 flex items-center justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm font-display text-foreground">{rfq.id}</span>
                        <span className="text-xs text-muted-foreground">• {rfq.title}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {rfq.items} items listed • Deadline: <span className="font-semibold">{rfq.deadline}</span>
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
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Single Column: Timeline / Quick Action / Approvals */}
        <div className="space-y-8">
          {/* Action Hub / Pending approvals box */}
          {role === "approver" ? (
            <Card className="bg-card border-border border-l-4 border-l-warning">
              <CardHeader>
                <CardTitle className="font-display text-base text-warning flex items-center gap-1.5">
                  <Clock className="w-4 h-4" /> Pending Action Required
                </CardTitle>
                <CardDescription>Review and sign recommendation awards</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {pendingApprovals.map((ap) => (
                  <div key={ap.id} className="p-3 bg-muted/40 hover:bg-muted/80 rounded-xl border border-border space-y-2 transition-colors">
                    <div className="flex justify-between items-start">
                      <span className="text-[10px] font-bold text-primary px-1.5 py-0.5 rounded bg-primary/10">{ap.id}</span>
                      <span className="text-[10px] text-muted-foreground font-medium">{ap.date}</span>
                    </div>
                    <div>
                      <p className="font-bold text-xs">{ap.type}</p>
                      <p className="text-[11px] text-muted-foreground">{ap.target}</p>
                    </div>
                    <div className="flex items-center justify-between text-[10px] pt-1.5 border-t border-border/70 text-muted-foreground">
                      <span>By: {ap.requester}</span>
                      <span className="font-bold text-foreground">{ap.amount}</span>
                    </div>
                  </div>
                ))}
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
                <CardTitle className="font-display text-base">Quick Actions</CardTitle>
                <CardDescription>Execute common system actions</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-3">
                <Link href="/rfqs" className="col-span-2">
                  <Button variant="outline" className="w-full flex justify-between px-4 py-3 h-auto text-left items-center">
                    <div>
                      <p className="font-bold text-xs text-foreground">Launch new RFQ</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">Collect vendor quotes</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-primary shrink-0" />
                  </Button>
                </Link>
                <Link href="/vendors">
                  <Button variant="outline" className="w-full flex flex-col items-start gap-1 p-3 h-auto text-left">
                    <Users className="w-4.5 h-4.5 text-secondary" />
                    <span className="font-bold text-[11px] text-foreground mt-1">Vendor Directory</span>
                  </Button>
                </Link>
                <Link href="/analytics">
                  <Button variant="outline" className="w-full flex flex-col items-start gap-1 p-3 h-auto text-left">
                    <TrendingUp className="w-4.5 h-4.5 text-success" />
                    <span className="font-bold text-[11px] text-foreground mt-1">Spend Reports</span>
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}

          {/* Activity Timeline Stream */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="font-display text-base">Live Activity Feed</CardTitle>
              <CardDescription>Real-time audit trailing updates</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex gap-3">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shrink-0 animate-ping"></div>
                  <div className="space-y-0.5">
                    <p className="text-xs font-semibold text-foreground">RFQ #1024 Bid Received</p>
                    <p className="text-[10px] text-muted-foreground">Acme Industrial submitted bid: $14,500</p>
                    <span className="text-[9px] text-muted-foreground/60">3 mins ago</span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 shrink-0"></div>
                  <div className="space-y-0.5">
                    <p className="text-xs font-semibold text-foreground">PO #9088 Acknowledged</p>
                    <p className="text-[10px] text-muted-foreground">Acme Supplies verified PO receipt</p>
                    <span className="text-[9px] text-muted-foreground/60">1 hour ago</span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="w-2 h-2 rounded-full bg-amber-500 mt-1.5 shrink-0"></div>
                  <div className="space-y-0.5">
                    <p className="text-xs font-semibold text-foreground">RFQ #1021 Deadline Expired</p>
                    <p className="text-[10px] text-muted-foreground">System auto-closed submissions portal</p>
                    <span className="text-[9px] text-muted-foreground/60">4 hours ago</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
