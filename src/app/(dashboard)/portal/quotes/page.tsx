"use client";

import React, { useState } from "react";
import { useRole } from "@/context/RoleContext";
import {
  BadgeCent,
  Calendar,
  Clock,
  ArrowRight,
  TrendingUp,
  FileCheck,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

interface RFQSpecItem {
  desc: string;
  qty: number;
}

interface AssignedRFQ {
  id: string;
  title: string;
  scope: string;
  items: RFQSpecItem[];
  deadline: string;
  status: "Draft" | "Submitted" | "Accepted" | "Rejected";
  vendorPrice?: number;
  leadTimeDays?: number;
}

export default function VendorBiddingPortal() {
  const { role } = useRole();

  const [rfqs, setRfqs] = useState<AssignedRFQ[]>([
    {
      id: "RFQ-1025",
      title: "Raw Silicon Wafer Supplies Batch 4B",
      scope: "Silicon crystal wafer batch. Specs: 12-inch wafers, purity 99.999%, cleanroom packed.",
      deadline: "2026-06-18",
      status: "Draft",
      items: [
        { desc: "12-inch wafers (Pack of 50)", qty: 10 }
      ]
    },
    {
      id: "RFQ-1024",
      title: "IT Infrastructure Upgrade Hardware",
      scope: "Procurement of Intel Xeon servers, Cisco Gigabit network hubs, and APC UPS modules.",
      deadline: "2026-06-05",
      status: "Submitted",
      vendorPrice: 11500,
      leadTimeDays: 5,
      items: [
        { desc: "Server Nodes (Intel Xeon 64-Core)", qty: 2 },
        { desc: "Managed Network Switches (48-Port)", qty: 4 },
        { desc: "Uninterruptible Power Supply (UPS) 10kVA", qty: 2 },
      ]
    }
  ]);

  const [selectedRfq, setSelectedRfq] = useState<AssignedRFQ | null>(rfqs[0]);

  // Form states for bidding
  const [linePrices, setLinePrices] = useState<Record<number, number>>({ 0: 0 });
  const [leadTime, setLeadTime] = useState(5);
  const [remarks, setRemarks] = useState("");

  const calculateTotal = () => {
    if (!selectedRfq) return 0;
    return selectedRfq.items.reduce((sum, item, idx) => {
      const price = linePrices[idx] || 0;
      return sum + price * item.qty;
    }, 0);
  };

  const handleSubmitQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRfq) return;

    const total = calculateTotal();
    if (total <= 0) {
      alert("Please enter prices for line items.");
      return;
    }

    setRfqs(prev =>
      prev.map(r =>
        r.id === selectedRfq.id
          ? {
              ...r,
              status: "Submitted",
              vendorPrice: total,
              leadTimeDays: leadTime
            }
          : r
      )
    );

    setSelectedRfq(prev => prev ? {
      ...prev,
      status: "Submitted",
      vendorPrice: total,
      leadTimeDays: leadTime
    } : null);

    alert(`Success! Quotation for ${selectedRfq.id} has been submitted. Value: $${total.toLocaleString()}`);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="border-b border-border pb-4">
        <h1 className="text-2xl md:text-3xl font-bold font-display text-primary dark:text-foreground">
          Vendor Bidding Console
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Submit competitive quotations and track outstanding RFQ assignments.
        </p>
      </div>

      {role !== "vendor" ? (
        <div className="p-6 border border-dashed border-border rounded-2xl bg-muted/40 text-center max-w-md mx-auto space-y-3">
          <AlertCircle className="w-8 h-8 text-primary mx-auto" />
          <p className="font-bold text-sm">Vendor Workspace Required</p>
          <p className="text-xs text-muted-foreground">
            Please select the **Vendor** role in the top header menu to simulate submitting quotations as an active vendor.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Assigned RFQ List */}
          <div className="space-y-4">
            <Card className="bg-card border-border shadow-sm">
              <CardHeader className="p-4 border-b border-border">
                <CardTitle className="font-display text-sm">RFQ Invitations</CardTitle>
              </CardHeader>
              <CardContent className="p-2 space-y-2">
                {rfqs.map((r) => (
                  <div
                    key={r.id}
                    onClick={() => {
                      setSelectedRfq(r);
                      setLinePrices({ 0: 0 });
                    }}
                    className={`p-3.5 rounded-xl border transition-all duration-200 cursor-pointer ${
                      selectedRfq?.id === r.id
                        ? "border-primary bg-primary/5 dark:bg-primary/10 shadow-sm"
                        : "border-border hover:bg-muted/30"
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <span className="font-bold text-xs font-display text-primary dark:text-primary-foreground">{r.id}</span>
                      <Badge
                        className={`text-[8px] font-bold uppercase ${
                          r.status === "Submitted"
                            ? "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300"
                            : r.status === "Draft"
                            ? "bg-zinc-100 text-zinc-800 dark:bg-zinc-900/40 dark:text-zinc-300"
                            : "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
                        }`}
                      >
                        {r.status}
                      </Badge>
                    </div>
                    <p className="font-bold text-xs text-foreground mt-2 truncate max-w-xs">{r.title}</p>
                    <div className="flex justify-between items-center text-[10px] text-muted-foreground mt-2.5 pt-2 border-t border-border/40">
                      <span>Due: {r.deadline}</span>
                      {r.vendorPrice && <span className="font-bold text-foreground">${r.vendorPrice.toLocaleString()}</span>}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Right Columns: Quote submission form */}
          <div className="lg:col-span-2">
            {selectedRfq ? (
              <div className="space-y-6 animate-in fade-in duration-300">
                <Card className="bg-card border-border shadow-sm">
                  <CardHeader className="bg-muted/20 border-b border-border/80 p-6">
                    <span className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider">
                      Deadline: {selectedRfq.deadline}
                    </span>
                    <CardTitle className="font-display text-lg mt-1">{selectedRfq.title} ({selectedRfq.id})</CardTitle>
                    <CardDescription>{selectedRfq.scope}</CardDescription>
                  </CardHeader>
                  <CardContent className="p-6">
                    {selectedRfq.status === "Draft" ? (
                      <form onSubmit={handleSubmitQuote} className="space-y-6">
                        {/* Line items pricing */}
                        <div className="space-y-3">
                          <h3 className="font-bold text-sm text-foreground">Specify Unit Pricing</h3>
                          <div className="border border-border rounded-xl overflow-hidden">
                            <table className="w-full text-left text-xs border-collapse">
                              <thead>
                                <tr className="bg-muted/30 border-b border-border text-muted-foreground font-semibold">
                                  <th className="p-3">Specification Requirement</th>
                                  <th className="p-3 text-center">Required Qty</th>
                                  <th className="p-3 text-right">Unit Bid ($)</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-border">
                                {selectedRfq.items.map((item, idx) => (
                                  <tr key={idx}>
                                    <td className="p-3 font-semibold text-foreground">{item.desc}</td>
                                    <td className="p-3 text-center">{item.qty}</td>
                                    <td className="p-3 text-right w-36">
                                      <Input
                                        type="number"
                                        required
                                        placeholder="0.00"
                                        className="text-right h-8"
                                        value={linePrices[idx] || ""}
                                        onChange={(e) => {
                                          const val = parseFloat(e.target.value) || 0;
                                          setLinePrices({ ...linePrices, [idx]: val });
                                        }}
                                      />
                                    </td>
                                  </tr>
                                ))}
                                <tr className="font-bold bg-muted/20 text-sm">
                                  <td className="p-3" colSpan={2}>Autocalculated Quote Total</td>
                                  <td className="p-3 text-right text-primary dark:text-primary-foreground font-bold">
                                    ${calculateTotal().toLocaleString()}
                                  </td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>

                        {/* Timeline delivery details */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-muted-foreground uppercase">Estimated Lead Time (Days)</label>
                            <Input
                              type="number"
                              required
                              min={1}
                              value={leadTime}
                              onChange={(e) => setLeadTime(parseInt(e.target.value) || 1)}
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-muted-foreground uppercase">Remarks / Notes</label>
                            <Input
                              placeholder="e.g. Terms include free switch replacement mapping warranties."
                              value={remarks}
                              onChange={(e) => setRemarks(e.target.value)}
                            />
                          </div>
                        </div>

                        <div className="pt-4 border-t border-border flex justify-end">
                          <Button type="submit" className="bg-primary hover:bg-primary/95 text-primary-foreground font-bold flex items-center gap-1 shadow-md">
                            <FileCheck className="w-4.5 h-4.5" /> Submit Bid Quotation
                          </Button>
                        </div>
                      </form>
                    ) : (
                      <div className="space-y-6">
                        <div className="p-4 bg-emerald-50/20 dark:bg-emerald-950/10 border border-emerald-500/20 rounded-xl flex items-center gap-3">
                          <CheckCircle2 className="w-5.5 h-5.5 text-emerald-500 shrink-0" />
                          <div>
                            <p className="font-bold text-xs text-foreground">Quotation Successfully Submitted</p>
                            <p className="text-[10px] text-muted-foreground">Your proposal bid is currently under evaluation by the procurement officer.</p>
                          </div>
                        </div>

                        {/* Bid Details Summary */}
                        <div className="border border-border rounded-xl p-4 space-y-3 text-xs bg-muted/20 max-w-sm">
                          <div className="flex justify-between text-muted-foreground">
                            <span>Bidding Price Total:</span>
                            <span className="font-bold text-foreground">${selectedRfq.vendorPrice?.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-muted-foreground">
                            <span>Lead Delivery Time:</span>
                            <span className="font-bold text-foreground">{selectedRfq.leadTimeDays} Days</span>
                          </div>
                          <div className="flex justify-between text-muted-foreground">
                            <span>Status:</span>
                            <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 font-bold uppercase text-[9px]">
                              Under Evaluation
                            </Badge>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center border border-dashed border-border rounded-2xl text-muted-foreground">
                Select an RFQ on the left to prepare quotation.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
