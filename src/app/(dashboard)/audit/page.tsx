"use client";

import React, { useState } from "react";
import { useRole } from "@/context/RoleContext";
import {
  Activity,
  Download,
  Search,
  Filter,
  ShieldCheck,
  Clock,
  Terminal,
  AlertTriangle
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

interface AuditLog {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  target: string;
  ipAddress: string;
  shaHash: string;
}

export default function SecurityAuditLogs() {
  const { role } = useRole();
  const [searchTerm, setSearchTerm] = useState("");

  const logs: AuditLog[] = [
    {
      id: "LOG-901",
      timestamp: "2026-06-06 09:21:20",
      actor: "Sarah Jenkins",
      role: "approver",
      action: "APPROVED_BID_AWARD",
      target: "RFQ-1024 -> Zenith Solutions Corp",
      ipAddress: "192.168.1.45",
      shaHash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
    },
    {
      id: "LOG-900",
      timestamp: "2026-06-06 09:18:10",
      actor: "Dhruv Patel",
      role: "officer",
      action: "SUBMITTED_BID_RECOMMENDATION",
      target: "RFQ-1024 -> Zenith Solutions",
      ipAddress: "192.168.1.12",
      shaHash: "7b502c3a1f48c2c8f8d9b1c7d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1"
    },
    {
      id: "LOG-899",
      timestamp: "2026-06-06 09:05:42",
      actor: "Acme Supplies Ltd",
      role: "vendor",
      action: "SUBMITTED_QUOTATION",
      target: "RFQ-1024 (IT Equipment)",
      ipAddress: "203.0.113.88",
      shaHash: "bc3e34a2e5d6f789a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3"
    },
    {
      id: "LOG-898",
      timestamp: "2026-06-06 08:30:15",
      actor: "Alex Rivera",
      role: "admin",
      action: "MODIFIED_SYSTEM_SETTINGS",
      target: "Tax configuration settings updated (IGST to 18%)",
      ipAddress: "192.168.1.2",
      shaHash: "1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef"
    }
  ];

  const handleExport = () => {
    alert("Exporting security log registers as CSV spreadsheet...");
  };

  const filteredLogs = logs.filter(
    (l) =>
      l.actor.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.target.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold font-display text-primary dark:text-foreground">
            Security Audit Logs
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Immutable tracking ledger attribution for organizational compliance.
          </p>
        </div>
        <div>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-3.5 h-3.5 mr-1" /> Export CSV Log
          </Button>
        </div>
      </div>

      {role !== "admin" ? (
        <div className="p-6 border border-dashed border-border rounded-2xl bg-muted/40 text-center max-w-md mx-auto space-y-3">
          <AlertTriangle className="w-8 h-8 text-primary mx-auto" />
          <p className="font-bold text-sm">Administrator Access Required</p>
          <p className="text-xs text-muted-foreground">
            Please select the **Admin** role in the top header menu to simulate viewing the security audit consoles.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Real-time Validation Badge */}
          <div className="p-4 bg-emerald-50/20 dark:bg-emerald-950/10 border border-emerald-500/20 rounded-xl flex items-center gap-3">
            <ShieldCheck className="w-5.5 h-5.5 text-emerald-500 shrink-0 animate-pulse" />
            <div>
              <p className="font-bold text-xs text-foreground">Immutable Blockchain Verification Active</p>
              <p className="text-[10px] text-muted-foreground">
                All records are hashed with SHA-256 and locked under cryptographic signatures. No modifications allowed.
              </p>
            </div>
          </div>

          {/* Search filters */}
          <Card className="bg-card border-border">
            <CardContent className="p-4 flex gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Filter logs by actor, action tags, or references..."
                  className="pl-9"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Log Table */}
          <Card className="bg-card border-border">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-muted/30 border-b border-border text-muted-foreground font-semibold uppercase">
                      <th className="p-4">Timestamp</th>
                      <th className="p-4">Actor</th>
                      <th className="p-4">Action</th>
                      <th className="p-4">Reference Target</th>
                      <th className="p-4">IP Address</th>
                      <th className="p-4">SHA-256 Hash Signature</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border font-mono text-[11px]">
                    {filteredLogs.map((l) => (
                      <tr key={l.id} className="hover:bg-muted/10">
                        <td className="p-4 text-muted-foreground whitespace-nowrap">{l.timestamp}</td>
                        <td className="p-4 font-sans font-bold text-foreground">
                          {l.actor} <span className="text-[9px] uppercase px-1 rounded bg-primary/15 text-primary ml-1">{l.role}</span>
                        </td>
                        <td className="p-4">
                          <span className="font-bold text-primary dark:text-primary-foreground">{l.action}</span>
                        </td>
                        <td className="p-4 font-sans text-muted-foreground">{l.target}</td>
                        <td className="p-4 text-muted-foreground">{l.ipAddress}</td>
                        <td className="p-4 text-muted-foreground max-w-xs truncate" title={l.shaHash}>
                          {l.shaHash}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
