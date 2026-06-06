"use client";

import React, { useState } from "react";
import { useRole } from "@/context/RoleContext";
import {
  CheckCircle2,
  XCircle,
  Clock,
  MessageSquare,
  FileCheck,
  Building,
  User,
  Sliders,
  DollarSign,
  History,
  Activity,
  ArrowRight,
  ShieldCheck,
  AlertCircle
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

interface ApprovalRequest {
  id: string;
  type: string;
  rfqId: string;
  title: string;
  requester: string;
  recommendedVendor: string;
  amount: string;
  date: string;
  status: "Pending" | "Approved" | "Rejected";
  remarks?: string;
  history: { actor: string; action: string; time: string; details?: string }[];
}

export default function ApprovalsInbox() {
  const { role } = useRole();

  // Mock list of approvals
  const [requests, setRequests] = useState<ApprovalRequest[]>([
    {
      id: "APR-881",
      type: "Bid Award Selection",
      rfqId: "RFQ-1024",
      title: "IT Infrastructure Upgrade",
      requester: "Dhruv Patel (Procurement)",
      recommendedVendor: "Zenith Solutions Corp",
      amount: "$10,680",
      date: "Today",
      status: "Pending",
      history: [
        { actor: "Dhruv Patel", action: "Created Recommendation Request", time: "10 mins ago", details: "Recommended award to Zenith Solutions due to 4.2★ rating and shortest lead time (3 days)." },
        { actor: "System Engine", action: "Scoring Weight Applied", time: "10 mins ago", details: "Scoring weights: Price (60%), Delivery (20%), Rating (20%)." }
      ]
    },
    {
      id: "APR-882",
      type: "New Vendor Clearance",
      rfqId: "N/A",
      title: "Clearance: Global Logistics Ltd",
      requester: "Admin System",
      recommendedVendor: "Global Logistics Ltd",
      amount: "N/A",
      date: "Yesterday",
      status: "Pending",
      history: [
        { actor: "Admin System", action: "Triggered Onboarding Clearance", time: "1 day ago", details: "GST registration, risk rating, and background verification cleared." }
      ]
    },
    {
      id: "APR-880",
      type: "Purchase Override",
      rfqId: "RFQ-1011",
      title: "Silicon wafer shipment 3C",
      requester: "Dhruv Patel",
      recommendedVendor: "Acme Industrial Ltd",
      amount: "$42,000",
      date: "3 days ago",
      status: "Approved",
      remarks: "Urgent wafer supply, approved override on standard bidding duration constraint.",
      history: [
        { actor: "Dhruv Patel", action: "Submitted Override Request", time: "3 days ago" },
        { actor: "Sarah Jenkins (Approver)", action: "Approved Award Selection", time: "3 days ago", details: "Approved override due to silicon wafer scarcity warning." }
      ]
    }
  ]);

  const [selectedRequest, setSelectedRequest] = useState<ApprovalRequest | null>(requests[0]);
  const [remarks, setRemarks] = useState("");
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectForm, setShowRejectForm] = useState(false);

  const handleApprove = () => {
    if (!selectedRequest) return;
    const comment = remarks || "Approved in accordance with procurement specs.";

    setRequests(prev =>
      prev.map(r =>
        r.id === selectedRequest.id
          ? {
              ...r,
              status: "Approved",
              remarks: comment,
              history: [
                ...r.history,
                { actor: "Sarah Jenkins (Manager)", action: "Approved Request", time: "Just now", details: comment }
              ]
            }
          : r
      )
    );

    // Update locally selected detail view
    setSelectedRequest(prev => prev ? {
      ...prev,
      status: "Approved",
      remarks: comment,
      history: [
        ...prev.history,
        { actor: "Sarah Jenkins (Manager)", action: "Approved Request", time: "Just now", details: comment }
      ]
    } : null);

    setRemarks("");
    alert(`Request ${selectedRequest.id} has been Approved.`);
  };

  const handleReject = () => {
    if (!selectedRequest) return;
    if (!rejectReason.trim()) {
      alert("Please provide a rejection reason.");
      return;
    }

    setRequests(prev =>
      prev.map(r =>
        r.id === selectedRequest.id
          ? {
              ...r,
              status: "Rejected",
              remarks: rejectReason,
              history: [
                ...r.history,
                { actor: "Sarah Jenkins (Manager)", action: "Rejected Request", time: "Just now", details: `Reason: ${rejectReason}` }
              ]
            }
          : r
      )
    );

    setSelectedRequest(prev => prev ? {
      ...prev,
      status: "Rejected",
      remarks: rejectReason,
      history: [
        ...prev.history,
        { actor: "Sarah Jenkins (Manager)", action: "Rejected Request", time: "Just now", details: `Reason: ${rejectReason}` }
      ]
    } : null);

    setRejectReason("");
    setShowRejectForm(false);
    alert(`Request ${selectedRequest.id} has been Rejected.`);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Title block */}
      <div className="border-b border-border pb-4">
        <h1 className="text-2xl md:text-3xl font-bold font-display text-primary dark:text-foreground">
          Approvals Inbox
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Review award recommendations, budget overrides, and vendor clearances.
        </p>
      </div>

      {/* Split review screen layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: List of Approval requests */}
        <div className="space-y-4">
          <Card className="bg-card border-border">
            <CardHeader className="p-4 border-b border-border">
              <CardTitle className="font-display text-sm">Clearance Inbox</CardTitle>
            </CardHeader>
            <CardContent className="p-2 space-y-2">
              {requests.map((req) => (
                <div
                  key={req.id}
                  onClick={() => {
                    setSelectedRequest(req);
                    setShowRejectForm(false);
                    setRemarks("");
                  }}
                  className={`p-3.5 rounded-xl border transition-all duration-200 cursor-pointer ${
                    selectedRequest?.id === req.id
                      ? "border-primary bg-primary/5 dark:bg-primary/10 shadow-sm"
                      : "border-border hover:bg-muted/30"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-bold font-display text-primary px-1.5 py-0.5 rounded bg-primary/10">
                      {req.id}
                    </span>
                    <Badge
                      className={
                        req.status === "Pending"
                          ? "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 text-[9px] font-bold"
                          : req.status === "Approved"
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 text-[9px] font-bold"
                          : "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300 text-[9px] font-bold"
                      }
                    >
                      {req.status}
                    </Badge>
                  </div>
                  <div className="mt-2.5">
                    <p className="font-bold text-xs text-foreground">{req.type}</p>
                    <p className="text-[11px] text-muted-foreground truncate">{req.title}</p>
                  </div>
                  <div className="mt-3 flex justify-between items-center text-[10px] text-muted-foreground pt-2 border-t border-border/50">
                    <span>By: {req.requester.split(" ")[0]}</span>
                    <span className="font-bold text-foreground">{req.amount}</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Right Columns: Live interactive detail panel & Audit Trail */}
        <div className="lg:col-span-2 space-y-6">
          {selectedRequest ? (
            <div className="space-y-6">
              {/* Core Details panel */}
              <Card className="bg-card border-border shadow-sm">
                <CardHeader className="bg-muted/20 border-b border-border/80 p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider">
                        {selectedRequest.type}
                      </span>
                      <CardTitle className="font-display text-lg mt-1">{selectedRequest.title}</CardTitle>
                    </div>
                    <div>
                      <Badge
                        className={`text-xs font-bold px-3 py-1 ${
                          selectedRequest.status === "Pending"
                            ? "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
                            : selectedRequest.status === "Approved"
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
                            : "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300"
                        }`}
                      >
                        {selectedRequest.status}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                  {/* Scope summary grids */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-muted/20 p-4 rounded-xl border border-border">
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase">Requester Profile</p>
                      <p className="text-xs font-semibold flex items-center gap-1 text-foreground">
                        <User className="w-4 h-4 text-primary" /> {selectedRequest.requester}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase">Tender Ref</p>
                      <p className="text-xs font-semibold text-foreground">
                        {selectedRequest.rfqId}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase">Recommended Winner</p>
                      <p className="text-xs font-semibold flex items-center gap-1 text-foreground">
                        <Building className="w-4 h-4 text-secondary" /> {selectedRequest.recommendedVendor}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase">Tender Recommendation Value</p>
                      <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        {selectedRequest.amount}
                      </p>
                    </div>
                  </div>

                  {/* Decision controls if Pending */}
                  {selectedRequest.status === "Pending" && (
                    <div className="pt-4 border-t border-border space-y-4">
                      {!showRejectForm ? (
                        <div className="space-y-3">
                          <label className="text-xs font-bold text-foreground">Add Approval Remarks (Optional)</label>
                          <Input
                            placeholder="e.g. Cleared for PO dispatch, bid matches technical checklist criteria."
                            value={remarks}
                            onChange={(e) => setRemarks(e.target.value)}
                          />
                          <div className="flex justify-end gap-3 pt-2">
                            <Button
                              variant="outline"
                              onClick={() => setShowRejectForm(true)}
                              className="text-destructive hover:bg-destructive/10 border-destructive/20"
                            >
                              Reject Request
                            </Button>
                            <Button
                              onClick={handleApprove}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-1 shadow"
                            >
                              <ShieldCheck className="w-4 h-4" /> Approve Recommendation
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-3 bg-red-50/20 dark:bg-red-950/10 p-4 rounded-xl border border-red-500/20">
                          <label className="text-xs font-bold text-destructive">Rejection Remarks (Required)</label>
                          <textarea
                            rows={2}
                            placeholder="Please explain the criteria that failed clearance..."
                            className="w-full rounded-md border border-red-500/25 bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-red-500"
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                          />
                          <div className="flex justify-end gap-3">
                            <Button variant="outline" size="sm" onClick={() => setShowRejectForm(false)}>
                              Cancel
                            </Button>
                            <Button
                              size="sm"
                              onClick={handleReject}
                              className="bg-red-600 hover:bg-red-700 text-white font-semibold flex items-center gap-1"
                            >
                              Confirm Rejection
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Remarks Display if Completed */}
                  {selectedRequest.status !== "Pending" && selectedRequest.remarks && (
                    <div className="pt-4 border-t border-border space-y-2">
                      <p className="text-xs font-bold text-foreground">Decision Remarks:</p>
                      <div className="p-3 bg-muted/40 rounded-lg border border-border text-xs text-muted-foreground italic flex gap-2">
                        <MessageSquare className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                        <span>"{selectedRequest.remarks}"</span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* History Audit Timeline (Approved feature) */}
              <Card className="bg-card border-border shadow-sm">
                <CardHeader>
                  <CardTitle className="font-display text-base flex items-center gap-1.5">
                    <History className="w-4.5 h-4.5 text-primary" /> Approval Audit Trail
                  </CardTitle>
                  <CardDescription>Immutable tracking logs for security compliance</CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-6 relative before:absolute before:left-3.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-border">
                    {selectedRequest.history.map((h, i) => (
                      <div key={i} className="flex gap-4 relative">
                        <div className="w-7.5 h-7.5 rounded-full bg-muted border border-border flex items-center justify-center shrink-0 z-10 text-xs font-bold">
                          {i + 1}
                        </div>
                        <div className="space-y-1 pt-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs text-foreground">{h.action}</span>
                            <span className="text-[10px] text-muted-foreground font-medium">• {h.actor}</span>
                            <span className="text-[9px] text-muted-foreground/60 ml-auto">{h.time}</span>
                          </div>
                          {h.details && (
                            <p className="text-[11px] text-muted-foreground bg-muted/20 p-2 rounded border border-border/50 max-w-lg">
                              {h.details}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center border border-dashed border-border rounded-2xl text-muted-foreground">
              Select an item on the left to review.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
