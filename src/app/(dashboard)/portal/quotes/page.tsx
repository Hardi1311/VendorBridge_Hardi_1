"use client";

import React, { useState, useMemo } from "react";
import { useRole } from "@/context/RoleContext";
import {
  BadgeCent,
  FileCheck,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

export default function VendorBiddingPortal() {
  const { role, rfqs: rfqList, quotes: allQuotes, submitQuote } = useRole();

  const vendorRfqs = useMemo(() => {
    // Show RFQs that are published or closed
    return rfqList.filter((r) => r.status !== "Draft");
  }, [rfqList]);

  const [selectedRfqId, setSelectedRfqId] = useState<string | null>(
    vendorRfqs.length > 0 ? vendorRfqs[0].id : null
  );

  // If no selected RFQ but we have RFQs, select the first one
  React.useEffect(() => {
    if (!selectedRfqId && vendorRfqs.length > 0) {
      setSelectedRfqId(vendorRfqs[0].id);
    }
  }, [vendorRfqs, selectedRfqId]);

  const selectedRfq = useMemo(() => {
    return vendorRfqs.find((r) => r.id === selectedRfqId) || null;
  }, [vendorRfqs, selectedRfqId]);

  // Form states for bidding
  const [linePrices, setLinePrices] = useState<Record<number, number>>({});
  const [leadTime, setLeadTime] = useState(5);
  const [remarks, setRemarks] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  // Check if Acme has already submitted a quote for this RFQ in global context
  const submittedQuoteInfo = useMemo(() => {
    if (!selectedRfq) return null;
    const q = allQuotes.find((quote) => quote.rfqId === selectedRfq.id && quote.vendorId === "user-vendor");
    if (q) {
      return {
        total: q.totalPrice,
        leadTimeDays: q.leadTimeDays,
        remarks: q.remarks
      };
    }
    return null;
  }, [selectedRfq, allQuotes]);

  // Reset local form when RFQ selection changes
  React.useEffect(() => {
    setLinePrices({});
    setLeadTime(5);
    setRemarks("");
    setIsEditing(false);
  }, [selectedRfqId]);

  const handleStartEdit = () => {
    if (selectedRfq && submittedQuoteInfo) {
      const q = allQuotes.find((quote) => quote.rfqId === selectedRfq.id && quote.vendorId === "user-vendor");
      if (q) {
        setLinePrices(q.linePrices);
        setLeadTime(q.leadTimeDays);
        setRemarks(q.remarks);
        setIsEditing(true);
      }
    }
  };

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
      alert("Please enter valid prices for line items.");
      return;
    }

    submitQuote(selectedRfq.id, linePrices, leadTime, remarks);
    setIsEditing(false);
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
          <AlertCircle className="w-8 h-8 text-primary mx-auto animate-bounce" />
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
                {vendorRfqs.length === 0 ? (
                  <p className="text-xs text-muted-foreground p-4 text-center">No active RFQ invites found.</p>
                ) : (
                  vendorRfqs.map((r) => {
                    const quote = allQuotes.find(q => q.rfqId === r.id && q.vendorId === "user-vendor");
                    const statusText = quote ? "Submitted" : r.status === "Awarded" ? "Awarded" : "Open Invitation";
                    return (
                      <div
                        key={r.id}
                        onClick={() => setSelectedRfqId(r.id)}
                        className={`p-3.5 rounded-xl border transition-all duration-200 cursor-pointer ${
                          selectedRfqId === r.id
                            ? "border-primary bg-primary/5 dark:bg-primary/10 shadow-sm"
                            : "border-border hover:bg-muted/30"
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <span className="font-bold text-xs font-display text-primary dark:text-primary-foreground">{r.id}</span>
                          <Badge
                            className={`text-[8px] font-bold uppercase ${
                              quote
                                ? "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300"
                                : r.status === "Awarded"
                                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
                                : "bg-zinc-100 text-zinc-800 dark:bg-zinc-900/40 dark:text-zinc-300"
                            }`}
                          >
                            {statusText}
                          </Badge>
                        </div>
                        <p className="font-bold text-xs text-foreground mt-2 truncate max-w-xs">{r.title}</p>
                        <div className="flex justify-between items-center text-[10px] text-muted-foreground mt-2.5 pt-2 border-t border-border/40">
                          <span>Due: {r.deadline}</span>
                          {quote && <span className="font-bold text-foreground">${quote.totalPrice.toLocaleString()}</span>}
                        </div>
                      </div>
                    );
                  })
                )}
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
                    <CardDescription>{selectedRfq.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="p-6">
                    {!submittedQuoteInfo || isEditing ? (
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
                                    <td className="p-3 font-semibold text-foreground">{item.description}</td>
                                    <td className="p-3 text-center">{item.qty} {item.unit}</td>
                                    <td className="p-3 text-right w-36">
                                      <Input
                                        type="number"
                                        required
                                        min="1"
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
                                  <td className="p-3 text-right text-primary dark:text-primary-foreground font-bold text-base">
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
                              placeholder="e.g. Terms include product replacement mapping warranties."
                              value={remarks}
                              onChange={(e) => setRemarks(e.target.value)}
                            />
                          </div>
                        </div>

                        <div className="pt-4 border-t border-border flex justify-end gap-3">
                          {isEditing && (
                            <Button variant="outline" onClick={() => setIsEditing(false)} className="font-semibold">
                              Cancel
                            </Button>
                          )}
                          <Button type="submit" className="bg-primary hover:bg-primary/95 text-primary-foreground font-bold flex items-center gap-1 shadow-md cursor-pointer">
                            <FileCheck className="w-4.5 h-4.5" /> {isEditing ? "Submit Revision" : "Submit Bid Quotation"}
                          </Button>
                        </div>
                      </form>
                    ) : (
                      <div className="space-y-6 animate-in zoom-in-95 duration-200">
                        <div className="p-4 bg-emerald-50/20 dark:bg-emerald-950/10 border border-emerald-500/20 rounded-xl flex items-center gap-3">
                          <CheckCircle2 className="w-5.5 h-5.5 text-emerald-500 shrink-0" />
                          <div>
                            <p className="font-bold text-xs text-foreground">Quotation Successfully Submitted</p>
                            <p className="text-[10px] text-muted-foreground">
                              Your proposal bid is currently under evaluation by the procurement officer.
                            </p>
                          </div>
                        </div>

                        {/* Bid Details Summary */}
                        <div className="border border-border rounded-xl p-4 space-y-3 text-xs bg-muted/20 max-w-sm">
                          <div className="flex justify-between text-muted-foreground">
                            <span>Bidding Price Total:</span>
                            <span className="font-bold text-foreground">${submittedQuoteInfo.total.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-muted-foreground">
                            <span>Lead Delivery Time:</span>
                            <span className="font-bold text-foreground">{submittedQuoteInfo.leadTimeDays} Days</span>
                          </div>
                          {submittedQuoteInfo.remarks && (
                            <div className="flex justify-between text-muted-foreground">
                              <span>Remarks:</span>
                              <span className="font-semibold text-foreground text-right max-w-[200px] truncate" title={submittedQuoteInfo.remarks}>{submittedQuoteInfo.remarks}</span>
                            </div>
                          )}
                          <div className="flex justify-between text-muted-foreground pt-1.5 border-t border-border/40">
                            <span>Status:</span>
                            <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 font-bold uppercase text-[9px]">
                              Under Evaluation
                            </Badge>
                          </div>
                        </div>

                        {selectedRfq.status === "Published" && (
                          <Button onClick={handleStartEdit} variant="outline" className="w-full text-xs font-bold border-border hover:bg-muted py-2 text-foreground">
                            Revise / Edit Quotation
                          </Button>
                        )}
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
