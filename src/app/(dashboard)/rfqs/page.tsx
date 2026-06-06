"use client";

import React, { useState, useMemo } from "react";
import { useRole, RfqItem, RfqRecord } from "@/context/RoleContext";
import {
  Plus,
  ChevronRight,
  Trash2,
  Zap,
  Sliders,
  Calendar,
  PlusCircle,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

export default function RfqWorkspace() {
  const {
    role,
    rfqs: rfqList,
    quotes: allQuotes,
    createRFQ,
    recommendQuote,
    priceWeight: priceWeightContext,
    deliveryWeight: deliveryWeightContext,
    ratingWeight: ratingWeightContext,
    setWeights
  } = useRole();

  // View States
  const [activeTab, setActiveTab] = useState<"list" | "create" | "compare">("list");
  const [selectedRfqId, setSelectedRfqId] = useState<string | null>(null);

  const selectedRfq = useMemo(() => {
    return rfqList.find((r) => r.id === selectedRfqId) || null;
  }, [rfqList, selectedRfqId]);

  // RFQ Creation Wizard Form States
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newDeadline, setNewDeadline] = useState("2026-06-30");
  const [newItems, setNewItems] = useState<RfqItem[]>([
    { description: "Custom Item Spec", qty: 1, unit: "units" }
  ]);
  const [wizardStep, setWizardStep] = useState(1);

  // Local weight values (initialised from context)
  const [localPriceWeight, setLocalPriceWeight] = useState(priceWeightContext);
  const [localDeliveryWeight, setLocalDeliveryWeight] = useState(deliveryWeightContext);
  const [localRatingWeight, setLocalRatingWeight] = useState(ratingWeightContext);

  // Synchronise weights when context updates
  React.useEffect(() => {
    setLocalPriceWeight(priceWeightContext);
    setLocalDeliveryWeight(deliveryWeightContext);
    setLocalRatingWeight(ratingWeightContext);
  }, [priceWeightContext, deliveryWeightContext, ratingWeightContext]);

  // Filter bids for matrix dynamically
  const currentQuotes = useMemo(() => {
    if (!selectedRfq) return [];
    return allQuotes.filter((q) => q.rfqId === selectedRfq.id);
  }, [allQuotes, selectedRfq]);

  // Recalculate Scoring Matrix dynamically based on Sliders
  const calculatedBids = useMemo(() => {
    if (currentQuotes.length === 0) return [];

    const minPrice = Math.min(...currentQuotes.map((q) => q.totalPrice));
    const minLeadTime = Math.min(...currentQuotes.map((q) => q.leadTimeDays));

    const pw = localPriceWeight / 100;
    const dw = localDeliveryWeight / 100;
    const rw = localRatingWeight / 100;

    const ratingLookup: Record<string, number> = {
      "Acme Industrial": 4.8,
      "Zenith Solutions": 4.2,
      "Apex Supplies": 4.5
    };

    const computeScore = (price: number, leadTime: number, vendorName: string) => {
      const priceFactor = minPrice / price; // lower is better, max value = 1
      const deliveryFactor = minLeadTime / leadTime; // lower lead time is better, max = 1
      const rating = ratingLookup[vendorName] || 4.0;
      const ratingFactor = rating / 5; // rating out of 5, max = 1

      const weighted = (priceFactor * pw + deliveryFactor * dw + ratingFactor * rw) * 100;
      return Math.round(weighted);
    };

    return currentQuotes.map((q) => {
      const score = computeScore(q.totalPrice, q.leadTimeDays, q.vendorName);
      return {
        name: q.vendorName,
        total: q.totalPrice,
        leadTime: `${q.leadTimeDays} days`,
        rating: `${ratingLookup[q.vendorName] || 4.0} / 5.0`,
        score,
        highlight: q.totalPrice === minPrice
      };
    }).sort((a, b) => b.score - a.score); // sort highest score first
  }, [currentQuotes, localPriceWeight, localDeliveryWeight, localRatingWeight]);

  // Add line item to creation form
  const addLineItem = () => {
    setNewItems([...newItems, { description: "", qty: 1, unit: "units" }]);
  };

  // Remove line item
  const removeLineItem = (index: number) => {
    setNewItems(newItems.filter((_, i) => i !== index));
  };

  // Submit RFQ Wizard
  const handleCreateRfq = () => {
    const itemsToCreate = newItems.filter(item => item.description.trim() !== "");
    if (itemsToCreate.length === 0) {
      alert("Please add at least one line item.");
      return;
    }

    const createdId = createRFQ(
      newTitle || "Untitled Procurement",
      newDesc || "No description provided.",
      newDeadline,
      itemsToCreate
    );

    setActiveTab("list");
    setWizardStep(1);
    setNewTitle("");
    setNewDesc("");
    setNewItems([{ description: "Custom Item Spec", qty: 1, unit: "units" }]);
  };

  const handleOpenCompare = (rfq: RfqRecord) => {
    setSelectedRfqId(rfq.id);
    setActiveTab("compare");
  };

  const handleAwardRecommendation = (vendorName: string, amount: number) => {
    if (!selectedRfq) return;
    recommendQuote(selectedRfq.id, vendorName, amount);
    alert(`Success! Recommended award for ${selectedRfq.id} sent to Sarah Jenkins with recommendation: ${vendorName}`);
    setActiveTab("list");
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Title & Stats Navigation */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold font-display text-primary dark:text-foreground">
            RFQ Workspace
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Configure Request for Quotation pipelines, invite suppliers, and compare competitive bids.
          </p>
        </div>
        <div className="flex gap-2">
          {activeTab !== "list" && (
            <Button variant="outline" onClick={() => { setActiveTab("list"); setWizardStep(1); }}>
              Back to Workspace
            </Button>
          )}
          {activeTab === "list" && role === "officer" && (
            <Button onClick={() => setActiveTab("create")} className="bg-primary hover:bg-primary/95 text-primary-foreground font-semibold shadow-sm">
              <Plus className="w-4.5 h-4.5 mr-1" /> Create RFQ
            </Button>
          )}
        </div>
      </div>

      {/* Main Panel views */}
      {activeTab === "list" && (
        <div className="grid grid-cols-1 gap-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="font-display text-lg">Active RFP/RFQ Pipelines</CardTitle>
              <CardDescription>Draft, published, and closed bid tenders.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-border/80 text-muted-foreground font-semibold text-xs uppercase bg-muted/30">
                      <th className="p-4">RFQ ID</th>
                      <th className="p-4">Tender Title</th>
                      <th className="p-4">Submission Deadline</th>
                      <th className="p-4 text-center">Bids Recv</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {rfqList.map((rfq) => (
                      <tr key={rfq.id} className="hover:bg-muted/30 transition-colors">
                        <td className="p-4 font-bold font-display text-primary dark:text-primary-foreground">{rfq.id}</td>
                        <td className="p-4">
                          <div>
                            <p className="font-bold text-foreground">{rfq.title}</p>
                            <p className="text-xs text-muted-foreground truncate max-w-xs">{rfq.description}</p>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className="flex items-center gap-1 text-xs">
                            <Calendar className="w-3.5 h-3.5 text-muted-foreground" /> {rfq.deadline}
                          </span>
                        </td>
                        <td className="p-4 text-center font-semibold">{rfq.bids}</td>
                        <td className="p-4">
                          <Badge
                            className={
                              rfq.status === "Published"
                                ? "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 font-bold uppercase text-[9px]"
                                : rfq.status === "Closed"
                                ? "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 font-bold uppercase text-[9px]"
                                : rfq.status === "Awaiting Approval"
                                ? "bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300 font-bold uppercase text-[9px]"
                                : rfq.status === "Awarded"
                                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 font-bold uppercase text-[9px]"
                                : "bg-zinc-100 text-zinc-800 dark:bg-zinc-900/40 dark:text-zinc-300 font-bold uppercase text-[9px]"
                            }
                          >
                            {rfq.status}
                          </Badge>
                        </td>
                        <td className="p-4 text-right">
                          {rfq.status === "Closed" && (
                            <Button
                              size="sm"
                              className="bg-secondary hover:bg-secondary/90 text-secondary-foreground font-semibold flex items-center gap-1 shadow-sm ml-auto cursor-pointer"
                              onClick={() => handleOpenCompare(rfq)}
                            >
                              <Sliders className="w-3.5 h-3.5" /> Compare & Award
                            </Button>
                          )}
                          {rfq.status === "Published" && (
                            <span className="text-xs text-muted-foreground italic flex items-center justify-end gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-ping"></span> Awaiting bids
                            </span>
                          )}
                          {rfq.status === "Awaiting Approval" && (
                            <span className="text-xs text-purple-600 dark:text-purple-400 font-medium italic">Sent for clearance</span>
                          )}
                          {rfq.status === "Awarded" && (
                            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1 justify-end">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Award finalized
                            </span>
                          )}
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

      {/* RFQ Creation Wizard Step-by-Step UI */}
      {activeTab === "create" && (
        <Card className="bg-card border-border max-w-2xl mx-auto shadow-md">
          <CardHeader className="border-b border-border pb-4">
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="font-display text-lg">Create Request for Quotation</CardTitle>
                <CardDescription>Publish a new procurement tender to verified vendors.</CardDescription>
              </div>
              <Badge className="bg-accent text-accent-foreground font-bold font-display">Step {wizardStep} of 3</Badge>
            </div>
            {/* Visual Stepper */}
            <div className="w-full bg-border h-1.5 rounded-full mt-4 flex overflow-hidden">
              <div className={`h-full bg-primary transition-all duration-300 ${wizardStep === 1 ? "w-1/3" : wizardStep === 2 ? "w-2/3" : "w-full"}`} />
            </div>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            {wizardStep === 1 && (
              <div className="space-y-4">
                <h3 className="font-bold text-sm text-foreground">Step 1: Tender Details</h3>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-muted-foreground uppercase">Tender Title</label>
                  <Input
                    placeholder="e.g. IT Equipment Logistics Pack"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-muted-foreground uppercase">Scope Description</label>
                  <textarea
                    rows={3}
                    placeholder="Specify project details, compliance demands, and vendor criteria..."
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-muted-foreground uppercase">Bidding Deadline Date</label>
                  <Input
                    type="date"
                    value={newDeadline}
                    onChange={(e) => setNewDeadline(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-muted-foreground uppercase">Tender Attachments / Technical Specs</label>
                  <Input
                    type="file"
                    className="text-xs file:mr-4 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20 cursor-pointer"
                    onChange={(e) => {
                      const files = e.target.files;
                      if (files && files.length > 0) {
                        alert(`File attached successfully: ${files[0].name} (${Math.round(files[0].size / 1024)} KB)`);
                      }
                    }}
                  />
                </div>
                <div className="flex justify-end pt-4">
                  <Button onClick={() => setWizardStep(2)} className="bg-primary hover:bg-primary/95 text-primary-foreground font-semibold">
                    Next: Line Items <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </div>
            )}

            {wizardStep === 2 && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-sm text-foreground">Step 2: Line Items Specs</h3>
                  <Button variant="outline" size="sm" onClick={addLineItem} className="text-xs font-semibold">
                    <PlusCircle className="w-3.5 h-3.5 mr-1" /> Add Line
                  </Button>
                </div>
                <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                  {newItems.map((item, index) => (
                    <div key={index} className="flex gap-2 items-center bg-muted/30 p-3 rounded-lg border border-border animate-in fade-in duration-200">
                      <div className="flex-1">
                        <Input
                          placeholder="Item description / Specifications"
                          value={item.description}
                          onChange={(e) => {
                            const updated = [...newItems];
                            updated[index].description = e.target.value;
                            setNewItems(updated);
                          }}
                        />
                      </div>
                      <div className="w-20">
                        <Input
                          type="number"
                          placeholder="Qty"
                          value={item.qty}
                          onChange={(e) => {
                            const updated = [...newItems];
                            updated[index].qty = parseInt(e.target.value) || 1;
                            setNewItems(updated);
                          }}
                        />
                      </div>
                      <div className="w-24">
                        <Input
                          placeholder="Unit (e.g. kg)"
                          value={item.unit}
                          onChange={(e) => {
                            const updated = [...newItems];
                            updated[index].unit = e.target.value;
                            setNewItems(updated);
                          }}
                        />
                      </div>
                      {newItems.length > 1 && (
                        <button
                          onClick={() => removeLineItem(index)}
                          className="p-1.5 text-destructive hover:bg-destructive/10 rounded-md transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <div className="flex justify-between pt-4 border-t border-border">
                  <Button variant="outline" onClick={() => setWizardStep(1)}>
                    Back
                  </Button>
                  <Button onClick={() => setWizardStep(3)} className="bg-primary hover:bg-primary/95 text-primary-foreground font-semibold">
                    Next: Assign Vendors <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </div>
            )}

            {wizardStep === 3 && (
              <div className="space-y-4">
                <h3 className="font-bold text-sm text-foreground">Step 3: Verified Supplier Assignment</h3>
                <p className="text-xs text-muted-foreground leading-normal">
                  The system will automatically invite verified suppliers matching the criteria. Below are active matches ready to receive this RFQ.
                </p>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-3 border border-border rounded-xl bg-card">
                    <div>
                      <p className="font-bold text-xs">Acme Industrial Supplies</p>
                      <p className="text-[10px] text-muted-foreground">Category: Materials, IT Hardware • Rating: 4.8★</p>
                    </div>
                    <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">Auto Match</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 border border-border rounded-xl bg-card">
                    <div>
                      <p className="font-bold text-xs">Zenith Solutions Corp</p>
                      <p className="text-[10px] text-muted-foreground">Category: IT Hardware, Logistics • Rating: 4.2★</p>
                    </div>
                    <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">Auto Match</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 border border-border rounded-xl bg-card">
                    <div>
                      <p className="font-bold text-xs">Apex Supplies LLC</p>
                      <p className="text-[10px] text-muted-foreground">Category: Materials, IT Hardware • Rating: 4.5★</p>
                    </div>
                    <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">Auto Match</Badge>
                  </div>
                </div>
                <div className="flex justify-between pt-4 border-t border-border">
                  <Button variant="outline" onClick={() => setWizardStep(2)}>
                    Back
                  </Button>
                  <Button onClick={handleCreateRfq} className="bg-primary hover:bg-primary/95 text-primary-foreground flex items-center gap-1 font-bold shadow-md cursor-pointer">
                    <Zap className="w-4.5 h-4.5" /> Publish & Assign Tenders
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Quotation Comparison Matrix Panel (WOW Moment) */}
      {activeTab === "compare" && selectedRfq && (
        <div className="space-y-6">
          {/* Section Summary */}
          <div className="p-5 bg-gradient-to-r from-primary to-secondary text-primary-foreground rounded-2xl flex flex-col md:flex-row justify-between md:items-center gap-4 shadow-lg border border-primary/20 animate-in slide-in-from-top-4 duration-300">
            <div>
              <span className="text-[10px] font-bold uppercase bg-accent text-accent-foreground px-2 py-0.5 rounded-full select-none">
                Comparative Analysis Console
              </span>
              <h3 className="text-xl font-bold font-display mt-2">{selectedRfq.title} ({selectedRfq.id})</h3>
              <p className="text-xs text-primary-foreground/90 mt-1 leading-normal max-w-2xl">{selectedRfq.description}</p>
            </div>
            <div className="shrink-0 flex items-center gap-2">
              <Button size="sm" variant="secondary" onClick={() => setActiveTab("list")} className="font-semibold bg-white text-primary hover:bg-white/95">
                Close Matrix
              </Button>
            </div>
          </div>

          {currentQuotes.length === 0 ? (
            <div className="p-12 text-center border border-dashed border-border rounded-2xl bg-card">
              <AlertCircle className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
              <p className="font-bold text-sm">No bids received yet for this RFQ</p>
              <p className="text-xs text-muted-foreground mt-1">
                Please switch to the **Vendor** role and submit a quotation for this tender first!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left: Dynamic Weighted Scoring Config Sliders */}
              <Card className="bg-card border-border shadow-sm h-fit">
                <CardHeader className="border-b border-border/80">
                  <CardTitle className="font-display text-base flex items-center gap-1.5">
                    <Sliders className="w-4.5 h-4.5 text-primary" /> Recommendation Engine
                  </CardTitle>
                  <CardDescription>Adjust weight factors to dynamically score bids</CardDescription>
                </CardHeader>
                <CardContent className="pt-6 space-y-6">
                  {/* Slider 1: Price Importance */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-muted-foreground">Price Importance</span>
                      <span className="text-primary font-bold">{localPriceWeight}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="5"
                      value={localPriceWeight}
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        setLocalPriceWeight(val);
                        const remaining = 100 - val;
                        setLocalDeliveryWeight(Math.round(remaining / 2));
                        setLocalRatingWeight(Math.round(remaining / 2));
                        setWeights(val, Math.round(remaining / 2), Math.round(remaining / 2));
                      }}
                      className="w-full accent-primary h-2 bg-muted rounded-lg appearance-none cursor-pointer"
                    />
                    <p className="text-[10px] text-muted-foreground leading-normal">Favors bids with lowest aggregate prices.</p>
                  </div>

                  {/* Slider 2: Delivery Speed */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-muted-foreground">Lead Time Speed</span>
                      <span className="text-secondary font-bold">{localDeliveryWeight}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="5"
                      value={localDeliveryWeight}
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        setLocalDeliveryWeight(val);
                        const remaining = 100 - val;
                        setLocalPriceWeight(Math.round(remaining * 0.75));
                        setLocalRatingWeight(Math.round(remaining * 0.25));
                        setWeights(Math.round(remaining * 0.75), val, Math.round(remaining * 0.25));
                      }}
                      className="w-full accent-secondary h-2 bg-muted rounded-lg appearance-none cursor-pointer"
                    />
                    <p className="text-[10px] text-muted-foreground leading-normal">Favors suppliers offering rapid shipment execution.</p>
                  </div>

                  {/* Slider 3: Reputation */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-muted-foreground">Supplier Rating</span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold">{localRatingWeight}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="5"
                      value={localRatingWeight}
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        setLocalRatingWeight(val);
                        const remaining = 100 - val;
                        setLocalPriceWeight(Math.round(remaining * 0.75));
                        setLocalDeliveryWeight(Math.round(remaining * 0.25));
                        setWeights(Math.round(remaining * 0.75), Math.round(remaining * 0.25), val);
                      }}
                      className="w-full accent-emerald-500 h-2 bg-muted rounded-lg appearance-none cursor-pointer"
                    />
                    <p className="text-[10px] text-muted-foreground leading-normal">Favors suppliers with high performance records.</p>
                  </div>

                  {/* Scoring Funnel Recommendation output */}
                  {calculatedBids.length > 0 && (
                    <div className="p-4 rounded-xl bg-accent/30 dark:bg-accent/10 border border-accent/20 space-y-2 animate-in zoom-in-95 duration-200">
                      <h4 className="font-bold text-xs text-primary dark:text-secondary flex items-center gap-1 select-none">
                        <Zap className="w-4 h-4 fill-primary/10" /> Engine Recommendation:
                      </h4>
                      <div className="flex items-center justify-between mt-1">
                        <span className="font-bold text-sm text-foreground">{calculatedBids[0].name}</span>
                        <Badge className="bg-emerald-600 text-white font-bold text-[10px] px-2 py-0.5">
                          Score: {calculatedBids[0].score}/100
                        </Badge>
                      </div>
                      <p className="text-[10px] text-muted-foreground leading-normal">
                        Optimal choice balancing cost, timeline efficiency, and supplier reputation parameters.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Right Side Double Column: Side-by-Side Comparison Matrix */}
              <div className="lg:col-span-2 space-y-6">
                {/* Matrix Table Card */}
                <Card className="bg-card border-border shadow-sm overflow-hidden">
                  <CardHeader className="bg-muted/30 border-b border-border/80">
                    <CardTitle className="font-display text-base">Per Line Item Bid Breakdown</CardTitle>
                    <CardDescription>Lowest price highlighted in green indicators.</CardDescription>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-border text-muted-foreground font-bold uppercase bg-muted/10">
                            <th className="p-4">Item Specifications</th>
                            <th className="p-4 text-center">Qty</th>
                            {currentQuotes.map((q) => (
                              <th key={q.id} className="p-4">{q.vendorName}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {selectedRfq.items.map((item, idx) => {
                            const prices = currentQuotes.map((q) => q.linePrices[idx] || 0);
                            const minPrice = Math.min(...prices);
                            return (
                              <tr key={idx} className="hover:bg-muted/10 transition-colors">
                                <td className="p-4 font-semibold text-foreground">{item.description}</td>
                                <td className="p-4 text-center text-muted-foreground">{item.qty} {item.unit}</td>
                                {currentQuotes.map((q) => {
                                  const price = q.linePrices[idx] || 0;
                                  const isMin = price === minPrice && currentQuotes.length > 1;
                                  return (
                                    <td key={q.id} className={`p-4 ${isMin ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 font-bold" : ""}`}>
                                      ${price.toLocaleString()}
                                    </td>
                                  );
                                })}
                              </tr>
                            );
                          })}
                          {/* Totals Summary Row */}
                          <tr className="font-bold bg-muted/20 border-t border-border">
                            <td className="p-4 text-sm">Aggregate Total Bid</td>
                            <td className="p-4"></td>
                            {currentQuotes.map((q) => {
                              const isRec = calculatedBids[0]?.name === q.vendorName;
                              return (
                                <td key={q.id} className={`p-4 text-sm ${isRec ? "text-emerald-600 dark:text-emerald-400 font-bold" : ""}`}>
                                  ${q.totalPrice.toLocaleString()}
                                </td>
                              );
                            })}
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>

                {/* Dynamic Rankings & Direct Award Action */}
                <Card className="bg-card border-border shadow-sm">
                  <CardHeader>
                    <CardTitle className="font-display text-base">Weighted Supplier Scores</CardTitle>
                    <CardDescription>Recalculates instantly when weights adjust on the left.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {calculatedBids.map((bid, index) => (
                      <div
                        key={bid.name}
                        className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-300 ${
                          index === 0
                            ? "border-emerald-500 bg-emerald-50/20 dark:bg-emerald-950/10 shadow-sm"
                            : "border-border hover:bg-muted/20"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-lg font-bold flex items-center justify-center text-xs font-display transition-colors ${
                            index === 0 ? "bg-emerald-500 text-white" : "bg-muted text-muted-foreground"
                          }`}>
                            #{index + 1}
                          </div>
                          <div>
                            <p className="font-bold text-sm text-foreground">{bid.name}</p>
                            <p className="text-[10px] text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 mt-0.5">
                              <span>Rating: <strong className="text-foreground">{bid.rating}</strong></span>
                              <span>Lead Time: <strong className="text-foreground">{bid.leadTime}</strong></span>
                              <span>Total Price: <strong className="text-foreground">${bid.total.toLocaleString()}</strong></span>
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 justify-between sm:justify-end">
                          <div className="text-right sm:text-right">
                            <p className="text-[10px] text-muted-foreground font-semibold">Match Score</p>
                            <p className={`text-lg font-bold font-display ${index === 0 ? "text-emerald-600 dark:text-emerald-400" : "text-foreground"}`}>{bid.score}/100</p>
                          </div>
                          <Button
                            size="sm"
                            onClick={() => handleAwardRecommendation(bid.name, bid.total)}
                            className={`font-semibold cursor-pointer ${
                              index === 0 ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow" : "bg-primary hover:bg-primary/95 text-primary-foreground"
                            }`}
                          >
                            Recommend Selection
                          </Button>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
