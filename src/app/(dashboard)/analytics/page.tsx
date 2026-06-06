"use client";

import React from "react";
import { useRole } from "@/context/RoleContext";
import {
  TrendingUp,
  Download,
  Calendar,
  DollarSign,
  ArrowUpRight,
  TrendingDown,
  Layers,
  Activity,
  FileCheck
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function AnalyticsDashboard() {
  const { role } = useRole();

  const handleExport = () => {
    alert("Exporting financial analytics data as PDF report...");
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold font-display text-primary dark:text-foreground">
            Spend & Performance Reports
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Audit conversion ratios, cycle runtimes, and category spend ratios.
          </p>
        </div>
        <div>
          <Button onClick={handleExport} className="bg-primary hover:bg-primary/95 text-primary-foreground font-semibold shadow-sm">
            <Download className="w-4 h-4 mr-1" /> Export PDF Report
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Spent Category Distribution */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="font-display text-base">Spend Category Ratios</CardTitle>
            <CardDescription>Aggregate quarterly operational spend ratios</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold">
                <span>IT Infrastructure & Hardware</span>
                <span className="font-bold">$42,000 (37.5%)</span>
              </div>
              <div className="w-full bg-muted h-2.5 rounded-full overflow-hidden">
                <div className="h-full bg-primary" style={{ width: "37.5%" }} />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold">
                <span>Raw Wafer Materials</span>
                <span className="font-bold">$33,000 (29.4%)</span>
              </div>
              <div className="w-full bg-muted h-2.5 rounded-full overflow-hidden">
                <div className="h-full bg-success" style={{ width: "29.4%" }} />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold">
                <span>Logistics & Freight forwarding</span>
                <span className="font-bold">$24,000 (21.4%)</span>
              </div>
              <div className="w-full bg-muted h-2.5 rounded-full overflow-hidden">
                <div className="h-full bg-secondary" style={{ width: "21.4%" }} />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold">
                <span>Services & Consulting</span>
                <span className="font-bold">$13,000 (11.7%)</span>
              </div>
              <div className="w-full bg-muted h-2.5 rounded-full overflow-hidden">
                <div className="h-full bg-accent border border-primary/20" style={{ width: "11.7%" }} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Operational Efficiency Stats */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="font-display text-base">Efficiency Steppers</CardTitle>
            <CardDescription>Fulfillment cycle timers and award conversions</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-accent/20 border border-accent/25 space-y-1">
              <p className="text-[10px] font-bold text-muted-foreground uppercase">RFQ-to-PO Conversion</p>
              <p className="text-2xl font-bold font-display text-primary dark:text-primary-foreground">84.2%</p>
              <p className="text-[9px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-0.5">
                <ArrowUpRight className="w-3 h-3" /> +5% vs last Q
              </p>
            </div>

            <div className="p-4 rounded-xl bg-accent/20 border border-accent/25 space-y-1">
              <p className="text-[10px] font-bold text-muted-foreground uppercase">Avg Cycle Runtime</p>
              <p className="text-2xl font-bold font-display text-primary dark:text-primary-foreground">4.8 Days</p>
              <p className="text-[9px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-0.5">
                <TrendingDown className="w-3 h-3" /> -1.2 days faster
              </p>
            </div>

            <div className="p-4 rounded-xl bg-accent/20 border border-accent/25 space-y-1 col-span-2">
              <p className="text-[10px] font-bold text-muted-foreground uppercase">Auto Approval Audits</p>
              <p className="text-sm font-semibold flex items-center gap-1.5 text-foreground mt-1">
                <FileCheck className="w-4 h-4 text-emerald-500" /> 100% Compliance Cleared
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
