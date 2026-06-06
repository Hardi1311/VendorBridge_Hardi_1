"use client";

import React, { useState } from "react";
import { useRole } from "@/context/RoleContext";
import {
  Search,
  Filter,
  ShieldCheck,
  UserPlus,
  Phone,
  Mail
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

interface Contact {
  name: string;
  role: string;
  email: string;
  phone: string;
}

interface Vendor {
  id: string;
  name: string;
  category: string;
  rating: number;
  onTimeRate: number;
  status: "Active" | "Inactive" | "Suspended";
  gstin: string;
  contacts: Contact[];
}

export default function VendorDirectory() {
  const { role } = useRole();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");

  const [vendors, setVendors] = useState<Vendor[]>([
    {
      id: "VND-201",
      name: "Acme Industrial Supplies",
      category: "Materials",
      rating: 4.8,
      onTimeRate: 98,
      status: "Active",
      gstin: "07AAAAA1111A1Z1",
      contacts: [
        { name: "John Doe", role: "Sales Manager", email: "john@acme.com", phone: "+1 555-0199" },
      ]
    },
    {
      id: "VND-202",
      name: "Zenith Solutions Corp",
      category: "IT Hardware",
      rating: 4.2,
      onTimeRate: 91,
      status: "Active",
      gstin: "27BBBBB2222B2Z2",
      contacts: [
        { name: "Alice Smith", role: "Key Account Lead", email: "alice@zenith.com", phone: "+1 555-0214" }
      ]
    },
    {
      id: "VND-203",
      name: "Apex Supplies LLC",
      category: "Materials",
      rating: 4.5,
      onTimeRate: 95,
      status: "Active",
      gstin: "19CCCCC3333C3Z3",
      contacts: [
        { name: "Robert Johnson", role: "Operations Director", email: "robert@apex.com", phone: "+1 555-0322" }
      ]
    },
    {
      id: "VND-204",
      name: "Logistics Pro Movers",
      category: "Logistics",
      rating: 3.9,
      onTimeRate: 85,
      status: "Suspended",
      gstin: "09DDDDD4444D4Z4",
      contacts: [
        { name: "Emma Watson", role: "Logistics Lead", email: "emma@logistics.com", phone: "+1 555-0455" }
      ]
    }
  ]);

  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(vendors[0]);
  const [showAddForm, setShowAddForm] = useState(false);

  // Form State
  const [newName, setNewName] = useState("");
  const [newCat, setNewCat] = useState("Materials");
  const [newGst, setNewGst] = useState("");

  const handleAddVendor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName) return;

    const newVendor: Vendor = {
      id: `VND-${Math.floor(200 + Math.random() * 800)}`,
      name: newName,
      category: newCat,
      rating: 5.0,
      onTimeRate: 100,
      status: "Active",
      gstin: newGst || "N/A",
      contacts: [
        { name: "General Contacts", role: "Support", email: `info@${newName.toLowerCase().replace(/\s/g, "")}.com`, phone: "+1 555-0100" }
      ]
    };

    setVendors([newVendor, ...vendors]);
    setSelectedVendor(newVendor);
    setShowAddForm(false);
    setNewName("");
    setNewGst("");
  };

  const toggleStatus = (id: string, currentStatus: "Active" | "Inactive" | "Suspended") => {
    const nextStatus = currentStatus === "Active" ? "Suspended" : "Active";
    setVendors(prev =>
      prev.map(v => (v.id === id ? { ...v, status: nextStatus } : v))
    );
    setSelectedVendor(prev => prev && prev.id === id ? { ...prev, status: nextStatus } : prev);
  };

  const filteredVendors = vendors.filter(v => {
    const matchesSearch = v.name.toLowerCase().includes(searchTerm.toLowerCase()) || v.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = filterCategory === "All" || v.category === filterCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold font-display text-primary dark:text-foreground">
            Vendor Management
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Monitor vendor scorecards, tax profiles, and operational validation.
          </p>
        </div>
        <div className="flex gap-2">
          {showAddForm ? (
            <Button variant="outline" onClick={() => setShowAddForm(false)}>
              Cancel Setup
            </Button>
          ) : (
            role === "officer" && (
              <Button onClick={() => setShowAddForm(true)} className="bg-primary hover:bg-primary/95 text-primary-foreground">
                <UserPlus className="w-4.5 h-4.5 mr-1" /> Add Supplier
              </Button>
            )
          )}
        </div>
      </div>

      {showAddForm ? (
        <Card className="bg-card border-border max-w-lg mx-auto shadow-md">
          <CardHeader>
            <CardTitle className="font-display text-lg">Onboard New Supplier</CardTitle>
            <CardDescription>Setup details, category tags, and GST compliance.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddVendor} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-muted-foreground uppercase">Supplier Company Name</label>
                <Input
                  required
                  placeholder="e.g. Oracle Systems Ltd"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-muted-foreground uppercase">Tender Category</label>
                <select
                  value={newCat}
                  onChange={(e) => setNewCat(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm"
                >
                  <option value="Materials">Materials</option>
                  <option value="IT Hardware">IT Hardware</option>
                  <option value="Logistics">Logistics</option>
                  <option value="Services">Services</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-muted-foreground uppercase">GSTIN Registration Details</label>
                <Input
                  placeholder="e.g. 07AAAAA1111A1Z1"
                  value={newGst}
                  onChange={(e) => setNewGst(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full bg-primary hover:bg-primary/95 text-primary-foreground font-bold shadow-md">
                Register Supplier Profile
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Side: Directory Filters & List */}
          <div className="space-y-4">
            <Card className="bg-card border-border shadow-sm">
              <CardContent className="p-4 space-y-3">
                <div className="relative">
                  <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by supplier name..."
                    className="pl-9"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="flex gap-2 items-center">
                  <Filter className="w-3.5 h-3.5 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground font-semibold uppercase">Category Filter:</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {["All", "Materials", "IT Hardware", "Logistics", "Services"].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setFilterCategory(cat)}
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full border transition-all ${
                        filterCategory === cat
                          ? "bg-primary border-primary text-primary-foreground"
                          : "border-border hover:bg-muted text-muted-foreground"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* List box */}
            <Card className="bg-card border-border shadow-sm">
              <CardContent className="p-2 space-y-1.5 max-h-[30rem] overflow-y-auto">
                {filteredVendors.map((v) => (
                  <div
                    key={v.id}
                    onClick={() => setSelectedVendor(v)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all duration-200 ${
                      selectedVendor?.id === v.id
                        ? "border-primary bg-primary/5 dark:bg-primary/10 shadow-sm"
                        : "border-border hover:bg-muted/30"
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <span className="font-bold text-xs font-display text-foreground">{v.name}</span>
                      <Badge
                        className={`text-[8px] font-bold uppercase ${
                          v.status === "Active"
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
                            : "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300"
                        }`}
                      >
                        {v.status}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center text-[10px] text-muted-foreground mt-2 pt-1.5 border-t border-border/40">
                      <span>{v.category}</span>
                      <span className="font-bold text-primary dark:text-primary-foreground">{v.rating} ★</span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Right Side: scorecard profile details */}
          <div className="lg:col-span-2">
            {selectedVendor ? (
              <div className="space-y-6 animate-in fade-in duration-300">
                {/* Header card with rating gauges */}
                <Card className="bg-card border-border shadow-sm">
                  <CardContent className="p-6">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-6 border-b border-border">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-accent/30 border border-accent/20 flex items-center justify-center font-bold text-xl font-display text-primary">
                          {selectedVendor.name.charAt(0)}
                        </div>
                        <div>
                          <h3 className="text-xl font-bold font-display text-foreground">{selectedVendor.name}</h3>
                          <p className="text-xs text-muted-foreground mt-0.5 flex gap-2">
                            <span>ID: <strong>{selectedVendor.id}</strong></span>
                            <span>GST: <strong>{selectedVendor.gstin}</strong></span>
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {role === "admin" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => toggleStatus(selectedVendor.id, selectedVendor.status)}
                            className={
                              selectedVendor.status === "Active"
                                ? "text-destructive border-destructive/20 hover:bg-destructive/10"
                                : "text-emerald-600 border-emerald-500/20 hover:bg-emerald-50"
                            }
                          >
                            {selectedVendor.status === "Active" ? "Suspend Vendor" : "Activate Vendor"}
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Operational scores (WOW Visual metrics) */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 pt-6">
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold text-muted-foreground uppercase">Performance Rating</p>
                        <p className="text-2xl font-bold font-display text-primary dark:text-primary-foreground">{selectedVendor.rating} / 5.0</p>
                        <div className="w-full bg-border h-1 rounded-full overflow-hidden">
                          <div className="h-full bg-primary" style={{ width: `${(selectedVendor.rating / 5) * 100}%` }} />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <p className="text-[10px] font-bold text-muted-foreground uppercase">On-Time Fulfillment</p>
                        <p className="text-2xl font-bold font-display text-emerald-600 dark:text-emerald-400">{selectedVendor.onTimeRate}%</p>
                        <div className="w-full bg-border h-1 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500" style={{ width: `${selectedVendor.onTimeRate}%` }} />
                        </div>
                      </div>

                      <div className="space-y-1 col-span-2 sm:col-span-1">
                        <p className="text-[10px] font-bold text-muted-foreground uppercase">Validation Status</p>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                          <ShieldCheck className="w-4 h-4" /> Cleared & Verified
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Contacts card */}
                <Card className="bg-card border-border shadow-sm">
                  <CardHeader>
                    <CardTitle className="font-display text-base">Company Contacts</CardTitle>
                    <CardDescription>Primary points of contact at {selectedVendor.name}.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {selectedVendor.contacts.map((c, i) => (
                      <div key={i} className="p-4 rounded-xl border border-border bg-muted/20 space-y-3 max-w-md">
                        <div>
                          <p className="font-bold text-sm text-foreground">{c.name}</p>
                          <p className="text-xs text-muted-foreground">{c.role}</p>
                        </div>
                        <div className="space-y-1.5 text-xs text-muted-foreground pt-2 border-t border-border/60">
                          <p className="flex items-center gap-2">
                            <Mail className="w-4 h-4 text-primary shrink-0" /> {c.email}
                          </p>
                          <p className="flex items-center gap-2">
                            <Phone className="w-4 h-4 text-primary shrink-0" /> {c.phone}
                          </p>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center border border-dashed border-border rounded-2xl text-muted-foreground">
                Select a supplier on the left to review metrics profiles.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
