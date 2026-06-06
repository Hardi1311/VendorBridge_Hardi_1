"use client";

import React, { useState } from "react";
import { useRole } from "@/context/RoleContext";
import {
  FileText,
  Printer,
  Mail,
  CheckCircle2,
  DollarSign,
  TrendingUp,
  Percent,
  Plus,
  Send
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

interface InvoiceItem {
  desc: string;
  qty: number;
  price: number;
}

interface InvoiceRecord {
  id: string;
  poId: string;
  vendorName: string;
  billingDate: string;
  items: InvoiceItem[];
  cgstRate: number; // in %
  sgstRate: number; // in %
  igstRate: number; // in %
  status: "Draft" | "Issued" | "Paid" | "Cancelled";
}

export default function InvoicesLedger() {
  const { role } = useRole();

  const [invoices, setInvoices] = useState<InvoiceRecord[]>([
    {
      id: "INV-5591",
      poId: "PO-9085",
      vendorName: "Logistics Pro Movers",
      billingDate: "2026-06-05",
      status: "Issued",
      cgstRate: 9,
      sgstRate: 9,
      igstRate: 0,
      items: [
        { desc: "Standard container shipment", qty: 3, price: 1200 },
      ]
    },
    {
      id: "INV-5588",
      poId: "PO-9080",
      vendorName: "Acme Industrial Supplies",
      billingDate: "2026-06-01",
      status: "Paid",
      cgstRate: 0,
      sgstRate: 0,
      igstRate: 18,
      items: [
        { desc: "Silicon Wafer Batch", qty: 10, price: 4200 },
      ]
    }
  ]);

  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceRecord | null>(invoices[0]);
  const [emailSending, setEmailSending] = useState(false);

  // Compute Invoice Finances
  const invoiceFinances = (inv: InvoiceRecord) => {
    const subtotal = inv.items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const cgstAmount = (subtotal * inv.cgstRate) / 100;
    const sgstAmount = (subtotal * inv.sgstRate) / 100;
    const igstAmount = (subtotal * inv.igstRate) / 100;
    const totalTax = cgstAmount + sgstAmount + igstAmount;
    const grandTotal = subtotal + totalTax;

    return {
      subtotal,
      cgstAmount,
      sgstAmount,
      igstAmount,
      totalTax,
      grandTotal,
    };
  };

  const handleSendEmail = () => {
    if (!selectedInvoice) return;
    setEmailSending(true);
    setTimeout(() => {
      setEmailSending(false);
      alert(`Success! Invoice ${selectedInvoice.id} has been dispatched to email accounts via Resend API.`);
    }, 1500);
  };

  const handlePayInvoice = () => {
    if (!selectedInvoice) return;
    setInvoices(prev =>
      prev.map(inv => (inv.id === selectedInvoice.id ? { ...inv, status: "Paid" } : inv))
    );
    setSelectedInvoice(prev => prev ? { ...prev, status: "Paid" } : null);
    alert(`Success! Invoice ${selectedInvoice.id} marked as PAID.`);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="border-b border-border pb-4 flex justify-between items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold font-display text-primary dark:text-foreground">
            Invoices Ledger
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Audit tax breakdowns, GST compliant ledgers, and payments clearing.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column: Invoice list */}
        <div className="space-y-4">
          <Card className="bg-card border-border shadow-sm">
            <CardHeader className="p-4 border-b border-border">
              <CardTitle className="font-display text-sm">Audited Invoices</CardTitle>
            </CardHeader>
            <CardContent className="p-2 space-y-2">
              {invoices.map((inv) => {
                const finances = invoiceFinances(inv);
                return (
                  <div
                    key={inv.id}
                    onClick={() => setSelectedInvoice(inv)}
                    className={`p-3.5 rounded-xl border transition-all duration-200 cursor-pointer ${
                      selectedInvoice?.id === inv.id
                        ? "border-primary bg-primary/5 dark:bg-primary/10 shadow-sm"
                        : "border-border hover:bg-muted/30"
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <span className="font-bold text-xs font-display text-primary dark:text-primary-foreground">{inv.id}</span>
                      <Badge
                        className={`text-[8px] font-bold uppercase ${
                          inv.status === "Paid"
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
                            : "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
                        }`}
                      >
                        {inv.status}
                      </Badge>
                    </div>
                    <p className="font-bold text-xs text-foreground mt-2">{inv.vendorName}</p>
                    <div className="flex justify-between items-center text-[10px] text-muted-foreground mt-2.5 pt-2 border-t border-border/40">
                      <span>Ref: {inv.poId}</span>
                      <span className="font-bold text-foreground">${finances.grandTotal.toLocaleString()}</span>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>

        {/* Right columns: Invoice detailed ledger & calculations */}
        <div className="lg:col-span-2">
          {selectedInvoice ? (
            <div className="space-y-6 animate-in fade-in duration-300">
              {/* Detailed Invoice Ledger card */}
              <Card className="bg-card border-border shadow-sm overflow-hidden">
                {/* Header operations */}
                <CardHeader className="bg-muted/20 border-b border-border/80 p-6 flex flex-row justify-between items-start">
                  <div>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase">Linked Order: {selectedInvoice.poId}</span>
                    <CardTitle className="font-display text-xl mt-1">{selectedInvoice.id}</CardTitle>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={handleSendEmail} disabled={emailSending} className="h-8">
                      <Send className="w-3.5 h-3.5 mr-1" /> {emailSending ? "Sending..." : "Dispatch Email"}
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => window.print()} className="h-8">
                      <Printer className="w-3.5 h-3.5 mr-1" /> Print
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                  {/* Partner profiles */}
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <p className="font-bold text-muted-foreground uppercase text-[10px]">Billed By</p>
                      <p className="font-semibold mt-1 text-foreground">{selectedInvoice.vendorName}</p>
                      <p className="text-muted-foreground mt-0.5">Verified Supply Partner</p>
                    </div>
                    <div>
                      <p className="font-bold text-muted-foreground uppercase text-[10px]">Issued Date</p>
                      <p className="font-semibold mt-1 text-foreground">{selectedInvoice.billingDate}</p>
                      <p className="text-muted-foreground mt-0.5">GST Compliant Ledger</p>
                    </div>
                  </div>

                  {/* Line breakdown */}
                  <div className="border border-border rounded-xl overflow-hidden mt-4">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-muted/30 border-b border-border text-muted-foreground font-semibold">
                          <th className="p-3">Item Specs</th>
                          <th className="p-3 text-center">Qty</th>
                          <th className="p-3 text-right">Unit Price</th>
                          <th className="p-3 text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {selectedInvoice.items.map((it, i) => (
                          <tr key={i}>
                            <td className="p-3 font-semibold text-foreground">{it.desc}</td>
                            <td className="p-3 text-center">{it.qty}</td>
                            <td className="p-3 text-right">${it.price.toLocaleString()}</td>
                            <td className="p-3 text-right font-bold">${(it.qty * it.price).toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* GST Tax Ledger Breakdown (CGST/SGST/IGST breakdown) */}
                  {(() => {
                    const finances = invoiceFinances(selectedInvoice);
                    return (
                      <div className="space-y-2 border-t border-border pt-4 max-w-sm ml-auto text-xs">
                        <div className="flex justify-between text-muted-foreground">
                          <span>Subtotal:</span>
                          <span className="font-semibold text-foreground">${finances.subtotal.toLocaleString()}</span>
                        </div>

                        {selectedInvoice.cgstRate > 0 && (
                          <div className="flex justify-between text-muted-foreground">
                            <span>CGST ({selectedInvoice.cgstRate}%):</span>
                            <span className="font-semibold text-foreground">${finances.cgstAmount.toLocaleString()}</span>
                          </div>
                        )}

                        {selectedInvoice.sgstRate > 0 && (
                          <div className="flex justify-between text-muted-foreground">
                            <span>SGST ({selectedInvoice.sgstRate}%):</span>
                            <span className="font-semibold text-foreground">${finances.sgstAmount.toLocaleString()}</span>
                          </div>
                        )}

                        {selectedInvoice.igstRate > 0 && (
                          <div className="flex justify-between text-muted-foreground">
                            <span>IGST ({selectedInvoice.igstRate}%):</span>
                            <span className="font-semibold text-foreground">${finances.igstAmount.toLocaleString()}</span>
                          </div>
                        )}

                        <div className="flex justify-between text-muted-foreground border-t border-border/60 pt-2">
                          <span>Aggregate Taxes:</span>
                          <span className="font-semibold text-foreground">${finances.totalTax.toLocaleString()}</span>
                        </div>

                        <div className="flex justify-between text-sm font-bold border-t-2 border-primary/20 pt-2 text-primary dark:text-primary-foreground">
                          <span>Grand Total (incl. GST):</span>
                          <span>${finances.grandTotal.toLocaleString()}</span>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Paying clearing actions */}
                  {role === "officer" && selectedInvoice.status === "Issued" && (
                    <div className="pt-4 border-t border-border flex justify-end gap-3">
                      <Button onClick={handlePayInvoice} className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-1 shadow">
                        <CheckCircle2 className="w-4 h-4" /> Approve Payment Clearing
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center border border-dashed border-border rounded-2xl text-muted-foreground">
              Select an invoice on the left to view financial details.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
