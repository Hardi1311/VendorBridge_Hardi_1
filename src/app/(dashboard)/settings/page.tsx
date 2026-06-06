"use client";

import React, { useState } from "react";
import { useRole } from "@/context/RoleContext";
import {
  Building,
  Save
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function SystemSettings() {
  const { user } = useRole();
  const [orgName, setOrgName] = useState(user.orgName || "VendorBridge Corp");
  const [gstin, setGstin] = useState("07AAAAA1111A1Z1");
  const [currency, setCurrency] = useState("USD ($)");

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    alert("System configurations successfully saved to client preferences.");
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="border-b border-border pb-4">
        <h1 className="text-2xl md:text-3xl font-bold font-display text-primary dark:text-foreground">
          System Settings
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Configure organization profiles, GST rates, and localization rules.
        </p>
      </div>

      <div className="max-w-2xl">
        <Card className="bg-card border-border shadow-sm">
          <CardHeader>
            <CardTitle className="font-display text-base flex items-center gap-1.5">
              <Building className="w-4.5 h-4.5 text-primary" /> Profile Configurations
            </CardTitle>
            <CardDescription>Legal registration credentials for tax compliance invoices</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-muted-foreground uppercase">Organization Legal Name</label>
                  <Input
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-muted-foreground uppercase">GSTIN Registration</label>
                  <Input
                    value={gstin}
                    onChange={(e) => setGstin(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-muted-foreground uppercase">System Standard Currency</label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm"
                  >
                    <option value="USD ($)">USD ($)</option>
                    <option value="INR (₹)">INR (₹)</option>
                    <option value="EUR (€)">EUR (€)</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-muted-foreground uppercase">Compliance Audit Interval</label>
                  <Input disabled value="Automated Live Auditing" />
                </div>
              </div>

              <div className="pt-4 border-t border-border flex justify-end">
                <Button type="submit" className="bg-primary hover:bg-primary/95 text-primary-foreground font-semibold shadow flex items-center gap-1">
                  <Save className="w-4.5 h-4.5" /> Save Configurations
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
