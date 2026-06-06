"use client";

import React, { useState } from "react";
import { useRole } from "@/context/RoleContext";
import {
  UserPlus,
  ShieldAlert,
  Search
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: "admin" | "officer" | "approver" | "vendor";
  status: "Active" | "Inactive";
}

export default function UserManagement() {
  const { role } = useRole();
  const [searchTerm, setSearchTerm] = useState("");

  const [usersList, setUsersList] = useState<UserRecord[]>([
    { id: "USR-001", name: "Alex Rivera", email: "admin@vendorbridge.com", role: "admin", status: "Active" },
    { id: "USR-002", name: "Dhruv Patel", email: "officer@vendorbridge.com", role: "officer", status: "Active" },
    { id: "USR-003", name: "Sarah Jenkins", email: "approver@vendorbridge.com", role: "approver", status: "Active" },
    { id: "USR-004", name: "Acme Industrial Supplies", email: "portal@acme.com", role: "vendor", status: "Active" },
  ]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [userRole, setUserRole] = useState<"admin" | "officer" | "approver" | "vendor">("officer");

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;

    const newUser: UserRecord = {
      id: `USR-${Math.floor(100 + Math.random() * 900)}`,
      name,
      email,
      role: userRole,
      status: "Active"
    };

    setUsersList([...usersList, newUser]);
    setShowAddForm(false);
    setName("");
    setEmail("");
  };

  const toggleStatus = (id: string, currentStatus: "Active" | "Inactive") => {
    setUsersList(prev =>
      prev.map(u => (u.id === id ? { ...u, status: currentStatus === "Active" ? "Inactive" : "Active" } : u))
    );
  };

  const filteredUsers = usersList.filter(
    u => u.name.toLowerCase().includes(searchTerm.toLowerCase()) || u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold font-display text-primary dark:text-foreground">
            User Administration
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Configure platform login keys, user role claims, and clearance levels.
          </p>
        </div>
        <div>
          {role === "admin" && (
            <Button
              onClick={() => setShowAddForm(!showAddForm)}
              className="bg-primary hover:bg-primary/95 text-primary-foreground font-semibold shadow flex items-center gap-1"
            >
              <UserPlus className="w-4 h-4" /> {showAddForm ? "Cancel Add" : "Create User"}
            </Button>
          )}
        </div>
      </div>

      {role !== "admin" ? (
        <div className="p-6 border border-dashed border-border rounded-2xl bg-muted/40 text-center max-w-md mx-auto space-y-3">
          <ShieldAlert className="w-8 h-8 text-primary mx-auto" />
          <p className="font-bold text-sm">Administrator Clearance Required</p>
          <p className="text-xs text-muted-foreground">
            Please select the **Admin** role in the top header menu to simulate managing system accounts.
          </p>
        </div>
      ) : showAddForm ? (
        <Card className="bg-card border-border max-w-lg mx-auto shadow-md">
          <CardHeader>
            <CardTitle className="font-display text-lg">Create System User</CardTitle>
            <CardDescription>Configure credentials and assign system permissions</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateUser} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-muted-foreground uppercase">Full Name</label>
                <Input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Liam Sterling" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-muted-foreground uppercase">Email Address</label>
                <Input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="liam@vendorbridge.com" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-muted-foreground uppercase">Access Role Claim</label>
                <select
                  value={userRole}
                  onChange={(e) => setUserRole(e.target.value as UserRecord["role"])}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm"
                >
                  <option value="admin">Admin</option>
                  <option value="officer">Procurement Officer</option>
                  <option value="approver">Approver Manager</option>
                  <option value="vendor">Vendor Supplier</option>
                </select>
              </div>
              <Button type="submit" className="w-full bg-primary hover:bg-primary/95 text-primary-foreground font-bold shadow-md">
                Create System Profile
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          <Card className="bg-card border-border">
            <CardContent className="p-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Filter users by name or email account..."
                  className="pl-9"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border shadow-sm">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="bg-muted/30 border-b border-border text-muted-foreground font-semibold text-xs uppercase">
                      <th className="p-4">User ID</th>
                      <th className="p-4">Account Holder</th>
                      <th className="p-4">Assigned Role</th>
                      <th className="p-4">Operational Status</th>
                      <th className="p-4 text-right">Clearance Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-muted/10">
                        <td className="p-4 font-bold font-display text-primary dark:text-primary-foreground">{u.id}</td>
                        <td className="p-4">
                          <div>
                            <p className="font-bold text-foreground">{u.name}</p>
                            <p className="text-xs text-muted-foreground">{u.email}</p>
                          </div>
                        </td>
                        <td className="p-4">
                          <Badge className="bg-primary/15 text-primary dark:text-primary-foreground font-bold capitalize text-[10px]">
                            {u.role}
                          </Badge>
                        </td>
                        <td className="p-4">
                          <Badge
                            className={`text-[9px] font-bold uppercase ${
                              u.status === "Active"
                                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
                                : "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300"
                            }`}
                          >
                            {u.status}
                          </Badge>
                        </td>
                        <td className="p-4 text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => toggleStatus(u.id, u.status)}
                            className={
                              u.status === "Active"
                                ? "text-destructive border-destructive/20 hover:bg-destructive/10"
                                : "text-emerald-600 border-emerald-500/20 hover:bg-emerald-50"
                            }
                          >
                            {u.status === "Active" ? "Suspend" : "Activate"}
                          </Button>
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
