"use client";

import React, { useState } from "react";
import { useRole } from "@/context/RoleContext";
import {
  FileCheck,
  Printer,
  Download,
  Clock,
  ArrowRight,
  TrendingUp,
  Building,
  CheckCircle2,
  Calendar,
  AlertTriangle,
  FolderOpen
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface POItem {
  desc: string;
  qty: number;
  price: number;
}

interface PurchaseOrder {
  id: string;
  rfqId: string;
  vendorName: string;
  issueDate: string;
  deliveryDate: string;
  items: POItem[];
  status: "Generated" | "Sent" | "Acknowledged" | "Completed";
  total: number;
}

export default function PurchaseOrders() {
  const { role } = useRole();

  const [orders, setOrders] = useState<PurchaseOrder[]>([
    {
      id: "PO-9088",
      rfqId: "RFQ-1024",
      vendorName: "Zenith Solutions Corp",
      issueDate: "2026-06-06",
      deliveryDate: "2026-06-12",
      status: "Sent",
      total: 10680,
      items: [
        { desc: "Server Nodes (Intel Xeon 64-Core)", qty: 2, price: 4200 },
        { desc: "Managed Network Switches (48-Port)", qty: 4, price: 920 },
        { desc: "Uninterruptible Power Supply (UPS) 10kVA", qty: 2, price: 1300 },
      ]
    },
    {
      id: "PO-9085",
      rfqId: "RFQ-1022",
      vendorName: "Logistics Pro Movers",
      issueDate: "2026-06-02",
      deliveryDate: "2026-06-05",
      status: "Acknowledged",
      total: 3600,
      items: [
        { desc: "Standard container shipment", qty: 3, price: 1200 },
      ]
    },
    {
      id: "PO-9080",
      rfqId: "RFQ-1011",
      vendorName: "Acme Industrial Supplies",
      issueDate: "2026-05-28",
      deliveryDate: "2026-06-01",
      status: "Completed",
      total: 42000,
      items: [
        { desc: "Silicon Wafer Batch", qty: 10, price: 4200 },
      ]
    }
  ]);

  const [selectedOrder, setSelectedOrder] = useState<PurchaseOrder | null>(orders[0]);

  const handleAcknowledge = () => {
    if (!selectedOrder) return;
    setOrders(prev =>
      prev.map(o => (o.id === selectedOrder.id ? { ...o, status: "Acknowledged" } : o))
    );
    setSelectedOrder(prev => prev ? { ...prev, status: "Acknowledged" } : null);
    alert(`Success! PO ${selectedOrder.id} has been acknowledged.`);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="border-b border-border pb-4 flex justify-between items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold font-display text-primary dark:text-foreground">
            Purchase Orders
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Track binding dispatch orders, signatures, and supply receipts.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: PO List */}
        <div className="space-y-4">
          <Card className="bg-card border-border shadow-sm">
            <CardHeader className="p-4 border-b border-border">
              <CardTitle className="font-display text-sm">Dispatched Orders</CardTitle>
            </CardHeader>
            <CardContent className="p-2 space-y-2">
              {orders.map((o) => (
                <div
                  key={o.id}
                  onClick={() => setSelectedOrder(o)}
                  className={`p-3.5 rounded-xl border transition-all duration-200 cursor-pointer ${
                    selectedOrder?.id === o.id
                      ? "border-primary bg-primary/5 dark:bg-primary/10 shadow-sm"
                      : "border-border hover:bg-muted/30"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-xs font-display text-primary dark:text-primary-foreground">{o.id}</span>
                    <Badge
                      className={`text-[8px] font-bold uppercase ${
                        o.status === "Completed"
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
                          : o.status === "Acknowledged"
                          ? "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300"
                          : "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
                      }`}
                    >
                      {o.status}
                    </Badge>
                  </div>
                  <p className="font-bold text-xs text-foreground mt-2">{o.vendorName}</p>
                  <div className="flex justify-between items-center text-[10px] text-muted-foreground mt-2.5 pt-2 border-t border-border/40">
                    <span>Issued: {o.issueDate}</span>
                    <span className="font-bold text-foreground">${o.total.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Right Columns: PO Details and Print-optimized View */}
        <div className="lg:col-span-2">
          {selectedOrder ? (
            <div className="space-y-6 animate-in fade-in duration-300">
              {/* Interactive Detail Box */}
              <Card className="bg-card border-border shadow-sm overflow-hidden">
                <CardHeader className="bg-muted/20 border-b border-border/80 p-6 flex flex-row justify-between items-start">
                  <div>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase">Tender Ref: {selectedOrder.rfqId}</span>
                    <CardTitle className="font-display text-xl mt-1">{selectedOrder.id}</CardTitle>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => window.print()} className="h-8">
                      <Printer className="w-3.5 h-3.5 mr-1" /> Print
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                  {/* Supplier Summary info */}
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <p className="font-bold text-muted-foreground uppercase text-[10px]">Supplier Details</p>
                      <p className="font-semibold mt-1 text-foreground">{selectedOrder.vendorName}</p>
                      <p className="text-muted-foreground mt-0.5">Verified Partner Network</p>
                    </div>
                    <div>
                      <p className="font-bold text-muted-foreground uppercase text-[10px]">Shipment Schedule</p>
                      <p className="font-semibold mt-1 text-foreground">Est. Delivery: {selectedOrder.deliveryDate}</p>
                      <p className="text-muted-foreground mt-0.5">Shipping Method: Express Delivery</p>
                    </div>
                  </div>

                  {/* Line Items spec */}
                  <div className="border border-border rounded-xl overflow-hidden mt-4">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-muted/30 border-b border-border text-muted-foreground font-semibold">
                          <th className="p-3">Specification Detail</th>
                          <th className="p-3 text-center">Qty</th>
                          <th className="p-3 text-right">Unit Cost</th>
                          <th className="p-3 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {selectedOrder.items.map((it, i) => (
                          <tr key={i} className="hover:bg-muted/10">
                            <td className="p-3 font-semibold text-foreground">{it.desc}</td>
                            <td className="p-3 text-center">{it.qty}</td>
                            <td className="p-3 text-right">${it.price.toLocaleString()}</td>
                            <td className="p-3 text-right font-bold">${(it.qty * it.price).toLocaleString()}</td>
                          </tr>
                        ))}
                        <tr className="font-bold bg-muted/20">
                          <td className="p-3" colSpan={3}>Aggregate PO Total Value</td>
                          <td className="p-3 text-right text-primary dark:text-primary-foreground text-sm">
                            ${selectedOrder.total.toLocaleString()}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Acknowledgment Controls for Vendor */}
                  {role === "vendor" && selectedOrder.status === "Sent" && (
                    <div className="pt-4 border-t border-border flex items-center justify-between bg-primary/5 p-4 rounded-xl border border-primary/10">
                      <div className="space-y-0.5">
                        <p className="font-bold text-xs flex items-center gap-1 text-primary">
                          <AlertTriangle className="w-4 h-4 text-warning" /> PO Acknowledgment Needed
                        </p>
                        <p className="text-[10px] text-muted-foreground">Sign and acknowledge to initiate fulfillment timelines.</p>
                      </div>
                      <Button onClick={handleAcknowledge} className="bg-primary hover:bg-primary/95 text-primary-foreground font-semibold shadow-sm">
                        <FileCheck className="w-4 h-4 mr-1" /> Sign PO Receipt
                      </Button>
                    </div>
                  )}

                  {selectedOrder.status === "Acknowledged" && (
                    <div className="pt-4 border-t border-border text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4.5 h-4.5" /> Order receipt is Acknowledged by supplier. Delivery pipeline is active.
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center border border-dashed border-border rounded-2xl text-muted-foreground">
              Select an order on the left to view invoice/purchase order specs.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
