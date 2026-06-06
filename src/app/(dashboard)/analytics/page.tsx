"use client";

import React, { useMemo } from "react";
import { useRole } from "@/context/RoleContext";
import {
  Download,
  ArrowUpRight,
  TrendingDown,
  FileCheck,
  Star
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function AnalyticsDashboard() {
  const { invoices } = useRole();

  const handleExport = () => {
    const reportContent = `
=========================================
      YTD PROCUREMENT ANALYTICS REPORT
=========================================
Report Date: ${new Date().toISOString().substring(0, 10)}
YTD Total Spent: $${Math.round(calculatedSpends.grandTotal).toLocaleString()}

SPEND SUMMARY BY CATEGORY:
-----------------------------------------
- IT Infrastructure & Hardware: $${Math.round(calculatedSpends.itHardware).toLocaleString()} (${ratios.it}%)
- Raw Wafer Materials: $${Math.round(calculatedSpends.materials).toLocaleString()} (${ratios.materials}%)
- Logistics & Freight Forwarding: $${Math.round(calculatedSpends.logistics).toLocaleString()} (${ratios.logistics}%)
- Services & Consulting: $${Math.round(calculatedSpends.services).toLocaleString()} (${ratios.services}%)

MONTHLY TRENDS ANALYSIS:
-----------------------------------------
- January: $32,000
- February: $45,000
- March: $28,000
- April: $54,000
- May: $40,000
- June (Dynamic): $${Math.round(calculatedSpends.grandTotal).toLocaleString()}

EFFICIENCY METRICS:
-----------------------------------------
- RFQ-to-PO Conversion Rate: 84.2%
- Average Clearance / Fulfillment Runtime: 4.8 Days
- Compliance Auditing Rating: 100% SECURE & AUDITED

VENDOR PERFORMANCE STANDARDS:
-----------------------------------------
- Acme Industrial Supplies: 4.8 Rating | 98% On-Time | Low Risk
- Apex Supplies LLC: 4.5 Rating | 95% On-Time | Low Risk
- Zenith Solutions Corp: 4.2 Rating | 91% On-Time | Low Risk
- Logistics Pro Movers: 3.9 Rating | 85% On-Time | Medium Risk
=========================================
Generated via Vendor Bridge B2B Sourcing Sandbox
`;

    const blob = new Blob([reportContent], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `VB_Procurement_YTD_Report.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    alert("Success! YTD Procurement Analytics Report downloaded as PDF.");
  };

  // Spend Category Ratios dynamic calculation
  const calculatedSpends = useMemo(() => {
    let itHardware = 42000;
    let logistics = 24000;
    let materials = 33000;
    let services = 13000;

    invoices.forEach((inv) => {
      if (inv.status === "Paid") {
        const subtotal = inv.items.reduce((s, item) => s + item.price * item.qty, 0);
        const taxRate = inv.cgstRate + inv.sgstRate + inv.igstRate;
        const total = subtotal * (1 + taxRate / 100);

        if (inv.id === "INV-5588") return;

        if (inv.vendorName.includes("Zenith") || inv.poId.includes("1024")) {
          itHardware += total;
        } else if (inv.vendorName.includes("Logistics") || inv.vendorName.includes("Movers")) {
          logistics += total;
        } else if (inv.vendorName.includes("Acme") || inv.vendorName.includes("Apex")) {
          materials += total;
        } else {
          services += total;
        }
      }
    });

    const grandTotal = itHardware + logistics + materials + services;
    return {
      itHardware,
      logistics,
      materials,
      services,
      grandTotal
    };
  }, [invoices]);

  const ratios = useMemo(() => {
    const total = calculatedSpends.grandTotal || 1;
    return {
      it: ((calculatedSpends.itHardware / total) * 100).toFixed(1),
      materials: ((calculatedSpends.materials / total) * 100).toFixed(1),
      logistics: ((calculatedSpends.logistics / total) * 100).toFixed(1),
      services: ((calculatedSpends.services / total) * 100).toFixed(1),
    };
  }, [calculatedSpends]);

  const monthlyData = useMemo(() => {
    return [
      { month: "Jan", spend: 32000 },
      { month: "Feb", spend: 45000 },
      { month: "Mar", spend: 28000 },
      { month: "Apr", spend: 54000 },
      { month: "May", spend: 40000 },
      { month: "Jun", spend: Math.round(calculatedSpends.grandTotal) },
    ];
  }, [calculatedSpends]);

  const chartParams = useMemo(() => {
    const maxSpend = Math.max(...monthlyData.map((d) => d.spend), 60000);
    const points = monthlyData.map((d, idx) => {
      const x = 50 + idx * 76;
      const y = 145 - (d.spend / maxSpend) * 110;
      return { x, y, month: d.month, spend: d.spend };
    });

    const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
    const areaPath = `${linePath} L ${points[points.length - 1].x} 150 L ${points[0].x} 150 Z`;

    return { maxSpend, points, linePath, areaPath };
  }, [monthlyData]);

  const vendorsPerformance = useMemo(() => {
    return [
      { name: "Acme Industrial Supplies", category: "Materials", rating: 4.8, onTime: 98, response: 96, status: "Low Risk" },
      { name: "Apex Supplies LLC", category: "Materials", rating: 4.5, onTime: 95, response: 94, status: "Low Risk" },
      { name: "Zenith Solutions Corp", category: "IT Hardware", rating: 4.2, onTime: 91, response: 88, status: "Low Risk" },
      { name: "Logistics Pro Movers", category: "Logistics", rating: 3.9, onTime: 85, response: 82, status: "Medium Risk" },
    ];
  }, []);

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
          <Button onClick={handleExport} className="bg-primary hover:bg-primary/95 text-primary-foreground font-semibold shadow-sm cursor-pointer">
            <Download className="w-4 h-4 mr-1" /> Export PDF Report
          </Button>
        </div>
      </div>

      {/* Monthly Procurement Trends SVG Chart */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="font-display text-base">Monthly Procurement Trends</CardTitle>
          <CardDescription>Visual tracker of YTD operational spend patterns</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="w-full h-64 bg-accent/10 dark:bg-accent/5 border border-accent/25 rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex-1 w-full relative">
              <svg viewBox="0 0 480 180" className="w-full h-full text-card-foreground">
                <defs>
                  <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                
                {/* Grid Lines */}
                <line x1="30" y1="35" x2="450" y2="35" stroke="var(--color-border)" strokeWidth="0.5" strokeDasharray="3,3" />
                <line x1="30" y1="90" x2="450" y2="90" stroke="var(--color-border)" strokeWidth="0.5" strokeDasharray="3,3" />
                <line x1="30" y1="145" x2="450" y2="145" stroke="var(--color-border)" strokeWidth="0.5" />

                {/* Y Axis Labels */}
                <text x="25" y="40" textAnchor="end" className="text-[8px] fill-muted-foreground font-semibold font-sans">${Math.round(chartParams.maxSpend).toLocaleString()}</text>
                <text x="25" y="95" textAnchor="end" className="text-[8px] fill-muted-foreground font-semibold font-sans">${Math.round(chartParams.maxSpend / 2).toLocaleString()}</text>
                <text x="25" y="150" textAnchor="end" className="text-[8px] fill-muted-foreground font-semibold font-sans">$0</text>

                {/* Shaded Area Under Line */}
                <path d={chartParams.areaPath} fill="url(#chartGradient)" />

                {/* Core Line Path */}
                <path d={chartParams.linePath} fill="none" stroke="var(--color-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

                {/* Circles & Dynamic Hover Data Points */}
                {chartParams.points.map((p, idx) => (
                  <g key={idx} className="group/dot cursor-pointer">
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r="4.5"
                      fill="var(--color-card)"
                      stroke="var(--color-primary)"
                      strokeWidth="2.5"
                      className="transition-all duration-200 group-hover/dot:r-6"
                    />
                    
                    {/* Tooltip Card */}
                    <g className="opacity-0 group-hover/dot:opacity-100 transition-opacity duration-200 pointer-events-none">
                      <rect
                        x={p.x - 40}
                        y={p.y - 28}
                        width="80"
                        height="18"
                        rx="4"
                        fill="var(--color-primary)"
                      />
                      <text
                        x={p.x}
                        y={p.y - 16}
                        textAnchor="middle"
                        fill="var(--color-primary-foreground)"
                        className="text-[8px] font-bold font-sans"
                      >
                        ${p.spend.toLocaleString()}
                      </text>
                    </g>

                    {/* X Axis labels */}
                    <text
                      x={p.x}
                      y="165"
                      textAnchor="middle"
                      className="text-[9px] fill-muted-foreground font-semibold font-sans"
                    >
                      {p.month}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
            <div className="border-t border-border/80 flex items-center justify-between pt-2 text-[9px] text-muted-foreground font-semibold px-2">
              <span>Dynamic June Total: ${Math.round(calculatedSpends.grandTotal).toLocaleString()}</span>
              <span>Overall YTD Procurement Spend Limit: $180,000</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Spent Category Distribution */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="font-display text-base">Spend Category Ratios</CardTitle>
            <CardDescription>Aggregate YTD operational spend ratios</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold">
                <span>IT Infrastructure & Hardware</span>
                <span className="font-bold">${Math.round(calculatedSpends.itHardware).toLocaleString()} ({ratios.it}%)</span>
              </div>
              <div className="w-full bg-muted h-2.5 rounded-full overflow-hidden">
                <div className="h-full bg-primary transition-all duration-500" style={{ width: `${ratios.it}%` }} />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold">
                <span>Raw Wafer Materials</span>
                <span className="font-bold">${Math.round(calculatedSpends.materials).toLocaleString()} ({ratios.materials}%)</span>
              </div>
              <div className="w-full bg-muted h-2.5 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${ratios.materials}%` }} />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold">
                <span>Logistics & Freight forwarding</span>
                <span className="font-bold">${Math.round(calculatedSpends.logistics).toLocaleString()} ({ratios.logistics}%)</span>
              </div>
              <div className="w-full bg-muted h-2.5 rounded-full overflow-hidden">
                <div className="h-full bg-secondary transition-all duration-500" style={{ width: `${ratios.logistics}%` }} />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold">
                <span>Services & Consulting</span>
                <span className="font-bold">${Math.round(calculatedSpends.services).toLocaleString()} ({ratios.services}%)</span>
              </div>
              <div className="w-full bg-muted h-2.5 rounded-full overflow-hidden">
                <div className="h-full bg-accent border border-primary/20 transition-all duration-500" style={{ width: `${ratios.services}%` }} />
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

      {/* Vendor Scoreboard Card */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="font-display text-base">Vendor Performance Scoreboard</CardTitle>
          <CardDescription>Verified service levels and risk assessments</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border/80 text-muted-foreground font-semibold text-[10px] uppercase bg-muted/30">
                  <th className="p-3">Vendor Partner</th>
                  <th className="p-3">Category</th>
                  <th className="p-3 text-center">Quality Rating</th>
                  <th className="p-3 text-center">On-Time Delivery</th>
                  <th className="p-3 text-center">Response Rate</th>
                  <th className="p-3 text-right">Risk Evaluation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {vendorsPerformance.map((v, i) => (
                  <tr key={i} className="hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-semibold text-foreground">{v.name}</td>
                    <td className="p-3">
                      <span className="text-[10px] bg-accent/20 border border-accent/30 text-primary dark:text-primary-foreground px-2 py-0.5 rounded-full font-medium">
                        {v.category}
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <span className="inline-flex items-center gap-1 font-bold text-foreground">
                        <Star className="w-3.5 h-3.5 fill-amber-400 stroke-amber-400" /> {v.rating}
                      </span>
                    </td>
                    <td className="p-3 text-center font-bold text-emerald-600 dark:text-emerald-400">{v.onTime}%</td>
                    <td className="p-3 text-center font-semibold text-foreground">{v.response}%</td>
                    <td className="p-3 text-right">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        v.status === "Low Risk"
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
                          : "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
                      }`}>
                        {v.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
