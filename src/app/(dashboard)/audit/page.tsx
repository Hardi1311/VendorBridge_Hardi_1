"use client";

import React, { useState } from "react";
import { useRole } from "@/context/RoleContext";
import {
  Download,
  Search,
  ShieldCheck,
  ChevronRight,
  Terminal,
  AlertTriangle
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function SecurityAuditLogs() {
  const { role, auditLogs } = useRole();
  const [searchTerm, setSearchTerm] = useState("");

  const handleExport = () => {
    alert("Exporting security log registers as CSV spreadsheet...");
  };

  const filteredLogs = auditLogs.filter(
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
          <Button variant="outline" size="sm" onClick={handleExport} className="cursor-pointer">
            <Download className="w-3.5 h-3.5 mr-1" /> Export CSV Log
          </Button>
        </div>
      </div>

      {role !== "admin" ? (
        <div className="p-6 border border-dashed border-border rounded-2xl bg-muted/40 text-center max-w-md mx-auto space-y-3">
          <AlertTriangle className="w-8 h-8 text-primary mx-auto animate-bounce" />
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

          {/* Cryptographic Ledger Chain Visualizer */}
          <Card className="bg-card border-border shadow-sm overflow-hidden">
            <CardHeader className="bg-muted/10 border-b border-border/80">
              <CardTitle className="font-display text-sm flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-emerald-500 animate-pulse" /> Cryptographic Ledger Chain Visualizer
              </CardTitle>
              <CardDescription>Visual link representation of the immutable SHA-256 block sequence</CardDescription>
            </CardHeader>
            <CardContent className="p-4 overflow-x-auto flex items-center gap-4 py-6 scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent">
              {auditLogs.slice().reverse().map((log, index) => {
                return (
                  <React.Fragment key={log.id}>
                    {index > 0 && (
                      <div className="flex flex-col items-center shrink-0">
                        <ChevronRight className="w-6 h-6 text-emerald-500 animate-pulse" />
                        <span className="text-[9px] text-muted-foreground/60 font-mono mt-1 font-bold">LINKED</span>
                      </div>
                    )}
                    <div className="p-4 bg-muted/40 border border-border rounded-xl shrink-0 w-64 space-y-3 relative hover:border-emerald-500/50 hover:shadow-md transition-all duration-300">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-primary dark:text-secondary font-mono bg-primary/10 px-2 py-0.5 rounded">
                          Block #{log.id}
                        </span>
                        <span className="flex items-center gap-1 text-[9px] text-emerald-600 dark:text-emerald-400 font-bold uppercase">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span> Verified
                        </span>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-foreground truncate">{log.action}</p>
                        <p className="text-[10px] text-muted-foreground truncate">{log.target}</p>
                        <p className="text-[9px] text-muted-foreground/80 font-mono italic">By: {log.actor} ({log.role})</p>
                      </div>
                      <div className="pt-2 border-t border-border/60 space-y-1.5">
                        <div className="space-y-0.5">
                          <span className="text-[8px] uppercase font-bold text-muted-foreground/85">Prev Hash:</span>
                          <p className="text-[8px] font-mono text-muted-foreground truncate" title={log.prevHash}>
                            {log.prevHash || "0000000000000000000000000000000000000000000000000000000000000000"}
                          </p>
                        </div>
                        <div className="space-y-0.5">
                          <span className="text-[8px] uppercase font-bold text-primary/85">Block Hash:</span>
                          <p className="text-[8px] font-mono text-emerald-600 dark:text-emerald-400 font-bold truncate" title={log.shaHash}>
                            {log.shaHash}
                          </p>
                        </div>
                      </div>
                    </div>
                  </React.Fragment>
                );
              })}
            </CardContent>
          </Card>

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
                      <tr key={l.id} className="hover:bg-muted/10 transition-colors">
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
