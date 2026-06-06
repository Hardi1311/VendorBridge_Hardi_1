"use client";

import React, { useState, useMemo } from "react";
import { useRole } from "@/context/RoleContext";
import {
  CheckCircle2,
  Clock,
  MessageSquare,
  Building,
  User,
  History,
  ShieldCheck,
  AlertCircle
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

export default function ApprovalsInbox() {
  const { role, approvals: requests, approveRequest, rejectRequest } = useRole();

  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(
    requests.length > 0 ? requests[0].id : null
  );

  // Auto select first request if none is selected
  React.useEffect(() => {
    if (!selectedRequestId && requests.length > 0) {
      setSelectedRequestId(requests[0].id);
    }
  }, [requests, selectedRequestId]);

  const selectedRequest = useMemo(() => {
    return requests.find((r) => r.id === selectedRequestId) || null;
  }, [requests, selectedRequestId]);

  const [remarks, setRemarks] = useState("");
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectForm, setShowRejectForm] = useState(false);

  const handleApprove = () => {
    if (!selectedRequest) return;
    const comment = remarks || "Approved in accordance with procurement specifications.";

    approveRequest(selectedRequest.id, comment);
    setRemarks("");
    alert(`Request ${selectedRequest.id} has been Approved.`);
  };

  const handleReject = () => {
    if (!selectedRequest) return;
    if (!rejectReason.trim()) {
      alert("Please provide a rejection reason.");
      return;
    }

    rejectRequest(selectedRequest.id, rejectReason);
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
              {requests.length === 0 ? (
                <p className="text-xs text-muted-foreground p-4 text-center">No approvals requests found.</p>
              ) : (
                requests.map((req) => (
                  <div
                    key={req.id}
                    onClick={() => {
                      setSelectedRequestId(req.id);
                      setShowRejectForm(false);
                      setRemarks("");
                    }}
                    className={`p-3.5 rounded-xl border transition-all duration-200 cursor-pointer ${
                      selectedRequestId === req.id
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
                ))
              )}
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
                      {role !== "approver" ? (
                        <div className="p-4 border border-dashed border-border rounded-xl bg-muted/40 text-center space-y-2">
                          <AlertCircle className="w-6 h-6 text-primary mx-auto" />
                          <p className="font-bold text-xs">Clearance Clearance Required</p>
                          <p className="text-[10px] text-muted-foreground">
                            You are viewing this as **{role}**. Please switch role to **approver** in the top header or guide widget to authorize this recommendation.
                          </p>
                        </div>
                      ) : !showRejectForm ? (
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
                              className="text-destructive hover:bg-destructive/10 border-destructive/20 cursor-pointer"
                            >
                              Reject Request
                            </Button>
                            <Button
                              onClick={handleApprove}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-1 shadow cursor-pointer"
                            >
                              <ShieldCheck className="w-4 h-4" /> Approve Recommendation
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-3 bg-red-50/20 dark:bg-red-950/10 p-4 rounded-xl border border-red-500/20 animate-in slide-in-from-top-3 duration-250">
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
                        <div className="w-7.5 h-7.5 rounded-full bg-muted border border-border flex items-center justify-center shrink-0 z-10 text-xs font-bold font-mono">
                          {i + 1}
                        </div>
                        <div className="space-y-1 pt-0.5">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <span className="font-bold text-xs text-foreground">{h.action}</span>
                            <span className="text-[10px] text-muted-foreground font-medium">• {h.actor}</span>
                            <span className="text-[9px] text-muted-foreground/60 ml-auto">{h.time}</span>
                          </div>
                          {h.details && (
                            <p className="text-[11px] text-muted-foreground bg-muted/20 p-2 rounded border border-border/50 max-w-lg mt-1">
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
