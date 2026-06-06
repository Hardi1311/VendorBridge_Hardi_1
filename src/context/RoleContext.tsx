"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export type UserRole = "admin" | "officer" | "approver" | "vendor";

export interface MockUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  orgName?: string;
}

export interface RfqItem {
  description: string;
  qty: number;
  unit: string;
}

export interface RfqRecord {
  id: string;
  title: string;
  description: string;
  items: RfqItem[];
  status: "Draft" | "Published" | "Closed" | "Awaiting Approval" | "Awarded";
  bids: number;
  deadline: string;
  recommendedVendor?: string;
  recommendedAmount?: number;
}

export interface BidQuotation {
  id: string;
  rfqId: string;
  vendorId: string;
  vendorName: string;
  linePrices: Record<number, number>;
  leadTimeDays: number;
  remarks: string;
  totalPrice: number;
  status: "Pending" | "Recommended" | "Awarded" | "Rejected";
}

export interface ApprovalRequest {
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

export interface POItem {
  desc: string;
  qty: number;
  price: number;
}

export interface PurchaseOrder {
  id: string;
  rfqId: string;
  vendorId: string;
  vendorName: string;
  issueDate: string;
  deliveryDate: string;
  items: POItem[];
  status: "Generated" | "Sent" | "Acknowledged" | "Completed";
  total: number;
}

export interface InvoiceItem {
  desc: string;
  qty: number;
  price: number;
}

export interface InvoiceRecord {
  id: string;
  poId: string;
  vendorName: string;
  billingDate: string;
  items: InvoiceItem[];
  cgstRate: number;
  sgstRate: number;
  igstRate: number;
  status: "Draft" | "Issued" | "Paid" | "Cancelled";
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  target: string;
  ipAddress: string;
  shaHash: string;
  prevHash?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  type: "info" | "success" | "warning";
  read: boolean;
  role: UserRole;
}

interface RoleContextType {
  role: UserRole;
  user: MockUser;
  switchRole: (newRole: UserRole) => void;
  mockUsers: Record<UserRole, MockUser>;

  // Procurement Database State
  rfqs: RfqRecord[];
  quotes: BidQuotation[];
  approvals: ApprovalRequest[];
  purchaseOrders: PurchaseOrder[];
  invoices: InvoiceRecord[];
  auditLogs: AuditLog[];
  notifications: NotificationItem[];

  // Scoring Weights for recommendation engine
  priceWeight: number;
  deliveryWeight: number;
  ratingWeight: number;
  setWeights: (price: number, delivery: number, rating: number) => void;

  // Sandbox active step
  activeStep: number;
  completeStep: (stepNumber: number) => void;
  setStep: (stepNumber: number) => void;

  // Actions
  createRFQ: (title: string, description: string, deadline: string, items: RfqItem[]) => string;
  submitQuote: (rfqId: string, linePrices: Record<number, number>, leadTimeDays: number, remarks: string) => void;
  recommendQuote: (rfqId: string, vendorName: string, amount: number) => void;
  approveRequest: (approvalId: string, remarks: string) => void;
  rejectRequest: (approvalId: string, reason: string) => void;
  acknowledgePO: (poId: string) => void;
  issueInvoice: (poId: string, cgstRate: number, sgstRate: number, igstRate: number) => void;
  payInvoice: (invoiceId: string) => void;
  resetDemoData: () => void;
}

const mockUsers: Record<UserRole, MockUser> = {
  admin: {
    id: "user-admin",
    name: "Alex Rivera",
    email: "admin@vendorbridge.com",
    role: "admin",
    orgName: "VendorBridge Corp",
  },
  officer: {
    id: "user-officer",
    name: "Dhruv Patel",
    email: "officer@vendorbridge.com",
    role: "officer",
    orgName: "VendorBridge Corp",
  },
  approver: {
    id: "user-approver",
    name: "Sarah Jenkins",
    email: "approver@vendorbridge.com",
    role: "approver",
    orgName: "VendorBridge Corp",
  },
  vendor: {
    id: "user-vendor",
    name: "Acme Industrial",
    email: "portal@acme.com",
    role: "vendor",
    orgName: "Acme Supplies Ltd",
  },
};

// Cryptographic hash helper simulation
function generateHash(input: string, prevHash = ""): string {
  let hash = 0;
  const source = input + prevHash;
  for (let i = 0; i < source.length; i++) {
    hash = (hash << 5) - hash + source.charCodeAt(i);
    hash |= 0;
  }
  const hex = Math.abs(hash).toString(16).padEnd(8, "e");
  const salt = "a5e8c14298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852ba44";
  return (hex + salt).substring(0, 64);
}

// Initial Mock Seed Data
const initialRfqs: RfqRecord[] = [
  {
    id: "RFQ-1024",
    title: "IT Infrastructure Upgrade",
    description: "Procurement of Xeon server racks, managed PoE switches, and high-capacity UPS nodes.",
    status: "Closed",
    bids: 3,
    deadline: "2026-06-05",
    items: [
      { description: "Server Nodes (Intel Xeon 64-Core)", qty: 2, unit: "units" },
      { description: "Managed Network Switches (48-Port)", qty: 4, unit: "units" },
      { description: "Uninterruptible Power Supply (UPS) 10kVA", qty: 2, unit: "units" },
    ],
  },
  {
    id: "RFQ-1025",
    title: "Raw Silicon Batch 4B",
    description: "High purity semiconductor grade raw silicon wafers for manufacturing labs.",
    status: "Published",
    bids: 0,
    deadline: "2026-06-18",
    items: [
      { description: "12-inch wafers (Pack of 50)", qty: 10, unit: "packs" },
    ],
  },
  {
    id: "RFQ-1022",
    title: "Logistics Routing Contract",
    description: "Freight forwarding and container transportation from Seattle port to warehouses.",
    status: "Awarded",
    bids: 5,
    deadline: "2026-06-01",
    items: [
      { description: "Standard container shipment", qty: 12, unit: "runs" },
    ],
    recommendedVendor: "Logistics Pro Movers",
    recommendedAmount: 3600,
  },
];

const initialQuotes: BidQuotation[] = [
  {
    id: "QT-301",
    rfqId: "RFQ-1024",
    vendorId: "user-vendor",
    vendorName: "Acme Industrial",
    linePrices: { 0: 3500, 1: 525, 2: 1200 },
    leadTimeDays: 5,
    remarks: "Specs matched, standard delivery guarantees.",
    totalPrice: 11500,
    status: "Pending",
  },
  {
    id: "QT-302",
    rfqId: "RFQ-1024",
    vendorId: "vendor-zenith",
    vendorName: "Zenith Solutions",
    linePrices: { 0: 3200, 1: 420, 2: 1300 },
    leadTimeDays: 3,
    remarks: "Premium packaging, immediate tracking enabled.",
    totalPrice: 10680,
    status: "Pending",
  },
  {
    id: "QT-303",
    rfqId: "RFQ-1024",
    vendorId: "vendor-apex",
    vendorName: "Apex Supplies",
    linePrices: { 0: 3400, 1: 600, 2: 850 },
    leadTimeDays: 7,
    remarks: "Bulk pricing matching contract rates.",
    totalPrice: 10900,
    status: "Pending",
  },
  {
    id: "QT-300",
    rfqId: "RFQ-1022",
    vendorId: "vendor-logistics",
    vendorName: "Logistics Pro Movers",
    linePrices: { 0: 300 },
    leadTimeDays: 3,
    remarks: "Seattle port contract clearance.",
    totalPrice: 3600,
    status: "Awarded",
  },
];

const initialApprovals: ApprovalRequest[] = [
  {
    id: "APR-881",
    type: "Bid Award Selection",
    rfqId: "RFQ-1024",
    title: "IT Infrastructure Upgrade",
    requester: "Dhruv Patel (Procurement)",
    recommendedVendor: "Zenith Solutions",
    amount: "$10,680",
    date: "2026-06-06",
    status: "Pending",
    history: [
      { actor: "Dhruv Patel", action: "Created Recommendation Request", time: "10 mins ago", details: "Recommended award to Zenith Solutions due to shortest lead time (3 days)." },
    ],
  },
  {
    id: "APR-882",
    type: "New Vendor Clearance",
    rfqId: "N/A",
    title: "Clearance: Global Logistics Ltd",
    requester: "Admin System",
    recommendedVendor: "Global Logistics Ltd",
    amount: "N/A",
    date: "2026-06-05",
    status: "Pending",
    history: [
      { actor: "Admin System", action: "Triggered Onboarding Clearance", time: "1 day ago", details: "Background checking and regulatory risk audits verified." },
    ],
  },
  {
    id: "APR-880",
    type: "Purchase Override",
    rfqId: "RFQ-1011",
    title: "Silicon wafer shipment 3C",
    requester: "Dhruv Patel",
    recommendedVendor: "Acme Industrial",
    amount: "$42,000",
    date: "3 days ago",
    status: "Approved",
    remarks: "Urgent wafer supply, approved override on standard bidding duration constraint.",
    history: [
      { actor: "Dhruv Patel", action: "Submitted Override Request", time: "3 days ago" },
      { actor: "Sarah Jenkins (Approver)", action: "Approved Award Selection", time: "3 days ago", details: "Approved override due to silicon wafer scarcity warning." }
    ]
  }
];

const initialPOs: PurchaseOrder[] = [
  {
    id: "PO-9088",
    rfqId: "RFQ-1024",
    vendorId: "vendor-zenith",
    vendorName: "Zenith Solutions",
    issueDate: "2026-06-06",
    deliveryDate: "2026-06-12",
    status: "Sent",
    total: 10680,
    items: [
      { desc: "Server Nodes (Intel Xeon 64-Core)", qty: 2, price: 3200 },
      { desc: "Managed Network Switches (48-Port)", qty: 4, price: 420 },
      { desc: "Uninterruptible Power Supply (UPS) 10kVA", qty: 2, price: 1300 },
    ],
  },
  {
    id: "PO-9085",
    rfqId: "RFQ-1022",
    vendorId: "vendor-logistics",
    vendorName: "Logistics Pro Movers",
    issueDate: "2026-06-02",
    deliveryDate: "2026-06-05",
    status: "Acknowledged",
    total: 3600,
    items: [
      { desc: "Standard container shipment", qty: 12, price: 300 },
    ],
  },
  {
    id: "PO-9080",
    rfqId: "RFQ-1011",
    vendorId: "user-vendor",
    vendorName: "Acme Industrial",
    issueDate: "2026-05-28",
    deliveryDate: "2026-06-01",
    status: "Completed",
    total: 42000,
    items: [
      { desc: "Silicon Wafer Batch", qty: 10, price: 4200 },
    ],
  },
];

const initialInvoices: InvoiceRecord[] = [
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
      { desc: "Standard container shipment", qty: 12, price: 300 },
    ],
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
    ],
  },
];

const initialAuditLogs: AuditLog[] = [
  {
    id: "LOG-901",
    timestamp: "2026-06-06 09:21:20",
    actor: "Sarah Jenkins",
    role: "approver",
    action: "APPROVED_BID_AWARD",
    target: "RFQ-1024 -> Zenith Solutions",
    ipAddress: "192.168.1.45",
    shaHash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    prevHash: "7b502c3a1f48c2c8f8d9b1c7d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1",
  },
  {
    id: "LOG-900",
    timestamp: "2026-06-06 09:18:10",
    actor: "Dhruv Patel",
    role: "officer",
    action: "SUBMITTED_BID_RECOMMENDATION",
    target: "RFQ-1024 -> Zenith Solutions",
    ipAddress: "192.168.1.12",
    shaHash: "7b502c3a1f48c2c8f8d9b1c7d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1",
    prevHash: "bc3e34a2e5d6f789a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3",
  },
  {
    id: "LOG-899",
    timestamp: "2026-06-06 09:05:42",
    actor: "Acme Supplies Ltd",
    role: "vendor",
    action: "SUBMITTED_QUOTATION",
    target: "RFQ-1024 (IT Equipment)",
    ipAddress: "203.0.113.88",
    shaHash: "bc3e34a2e5d6f789a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3",
    prevHash: "1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef",
  },
  {
    id: "LOG-898",
    timestamp: "2026-06-06 08:30:15",
    actor: "Alex Rivera",
    role: "admin",
    action: "MODIFIED_SYSTEM_SETTINGS",
    target: "Tax configuration settings updated (IGST to 18%)",
    ipAddress: "192.168.1.2",
    shaHash: "1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef",
    prevHash: "0000000000000000000000000000000000000000000000000000000000000000",
  },
];

const initialNotifications: NotificationItem[] = [
  {
    id: "n1",
    role: "admin",
    title: "New Vendor Onboarding",
    description: "Logistics Pro Movers submitted verification papers.",
    time: "2 mins ago",
    type: "info",
    read: false,
  },
  {
    id: "n2",
    role: "admin",
    title: "System Backup Successful",
    description: "Automated DB snapshot compiled successfully.",
    time: "1 hour ago",
    type: "success",
    read: true,
  },
  {
    id: "n3",
    role: "officer",
    title: "New Bid Submitted",
    description: "Zenith Solutions bid $10,680 on RFQ #1024.",
    time: "3 mins ago",
    type: "success",
    read: false,
  },
  {
    id: "n4",
    role: "officer",
    title: "Deadline Closing",
    description: "RFQ #1025 closes in 12 days.",
    time: "25 mins ago",
    type: "warning",
    read: false,
  },
  {
    id: "n5",
    role: "approver",
    title: "Approval Needed",
    description: "Award recommendation for RFQ #1024 requires your signature.",
    time: "10 mins ago",
    type: "warning",
    read: false,
  },
  {
    id: "n6",
    role: "vendor",
    title: "New RFQ Invitation",
    description: "You have been invited to quote for: Raw Silicon Batch 4B.",
    time: "5 mins ago",
    type: "info",
    read: false,
  },
];

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<UserRole>("officer");

  // Procurement Database State (persisted via localStorage)
  const [rfqs, setRfqs] = useState<RfqRecord[]>([]);
  const [quotes, setQuotes] = useState<BidQuotation[]>([]);
  const [approvals, setApprovals] = useState<ApprovalRequest[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  // Engine Weights
  const [priceWeight, setPriceWeight] = useState(60);
  const [deliveryWeight, setDeliveryWeight] = useState(20);
  const [ratingWeight, setRatingWeight] = useState(20);

  // Walkthrough Guides Step
  const [activeStep, setActiveStep] = useState(1);

  // Sync state from localStorage on load
  useEffect(() => {
    const cachedRfqs = localStorage.getItem("vb_rfqs");
    const cachedQuotes = localStorage.getItem("vb_quotes");
    const cachedApprovals = localStorage.getItem("vb_approvals");
    const cachedPOs = localStorage.getItem("vb_pos");
    const cachedInvoices = localStorage.getItem("vb_invoices");
    const cachedAudit = localStorage.getItem("vb_audit");
    const cachedNotifs = localStorage.getItem("vb_notifs");
    const cachedRole = localStorage.getItem("vb_role");
    const cachedStep = localStorage.getItem("vb_step");

    if (cachedRfqs) setRfqs(JSON.parse(cachedRfqs));
    else setRfqs(initialRfqs);

    if (cachedQuotes) setQuotes(JSON.parse(cachedQuotes));
    else setQuotes(initialQuotes);

    if (cachedApprovals) setApprovals(JSON.parse(cachedApprovals));
    else setApprovals(initialApprovals);

    if (cachedPOs) setPurchaseOrders(JSON.parse(cachedPOs));
    else setPurchaseOrders(initialPOs);

    if (cachedInvoices) setInvoices(JSON.parse(cachedInvoices));
    else setInvoices(initialInvoices);

    if (cachedAudit) setAuditLogs(JSON.parse(cachedAudit));
    else setAuditLogs(initialAuditLogs);

    if (cachedNotifs) setNotifications(JSON.parse(cachedNotifs));
    else setNotifications(initialNotifications);

    if (cachedRole) setRole(cachedRole as UserRole);
    if (cachedStep) setActiveStep(parseInt(cachedStep));
  }, []);

  // Save updates to localStorage
  const saveState = (
    newRfqs: RfqRecord[],
    newQuotes: BidQuotation[],
    newApprovals: ApprovalRequest[],
    newPOs: PurchaseOrder[],
    newInvoices: InvoiceRecord[],
    newAudit: AuditLog[],
    newNotifs: NotificationItem[]
  ) => {
    setRfqs(newRfqs);
    localStorage.setItem("vb_rfqs", JSON.stringify(newRfqs));

    setQuotes(newQuotes);
    localStorage.setItem("vb_quotes", JSON.stringify(newQuotes));

    setApprovals(newApprovals);
    localStorage.setItem("vb_approvals", JSON.stringify(newApprovals));

    setPurchaseOrders(newPOs);
    localStorage.setItem("vb_pos", JSON.stringify(newPOs));

    setInvoices(newInvoices);
    localStorage.setItem("vb_invoices", JSON.stringify(newInvoices));

    setAuditLogs(newAudit);
    localStorage.setItem("vb_audit", JSON.stringify(newAudit));

    setNotifications(newNotifs);
    localStorage.setItem("vb_notifs", JSON.stringify(newNotifs));
  };

  const switchRole = (newRole: UserRole) => {
    setRole(newRole);
    localStorage.setItem("vb_role", newRole);
  };

  const setWeights = (price: number, delivery: number, rating: number) => {
    setPriceWeight(price);
    setDeliveryWeight(delivery);
    setRatingWeight(rating);
  };

  const setStep = (stepNumber: number) => {
    setActiveStep(stepNumber);
    localStorage.setItem("vb_step", stepNumber.toString());
  };

  const completeStep = (stepNumber: number) => {
    if (activeStep === stepNumber) {
      const nextStep = stepNumber + 1;
      setStep(nextStep <= 6 ? nextStep : 6);
    }
  };

  const addAuditRecord = (action: string, target: string, actorName: string, actorRole: string, currentLogs: AuditLog[]): AuditLog[] => {
    const prevHash = currentLogs[0]?.shaHash || "0000000000000000000000000000000000000000000000000000000000000000";
    const timestamp = new Date().toISOString().replace("T", " ").substring(0, 19);
    const id = `LOG-${Math.floor(902 + Math.random() * 500)}`;
    const shaHash = generateHash(`${id}-${timestamp}-${actorName}-${action}-${target}`, prevHash);

    const newLog: AuditLog = {
      id,
      timestamp,
      actor: actorName,
      role: actorRole,
      action,
      target,
      ipAddress: "192.168.1.100",
      shaHash,
      prevHash,
    };
    return [newLog, ...currentLogs];
  };

  const addNotifRecord = (title: string, description: string, type: "info" | "success" | "warning", targetRole: UserRole, currentNotifs: NotificationItem[]): NotificationItem[] => {
    const newNotif: NotificationItem = {
      id: `n-${Math.random().toString(36).substr(2, 9)}`,
      role: targetRole,
      title,
      description,
      time: "Just now",
      type,
      read: false,
    };
    return [newNotif, ...currentNotifs];
  };

  // State Modification Operations
  const createRFQ = (title: string, description: string, deadline: string, items: RfqItem[]): string => {
    const newId = `RFQ-${Math.floor(1026 + Math.random() * 100)}`;
    const newRfq: RfqRecord = {
      id: newId,
      title,
      description,
      items,
      status: "Published",
      bids: 0,
      deadline,
    };

    const updatedRfqs = [newRfq, ...rfqs];
    const updatedAudit = addAuditRecord("PUBLISHED_RFQ", `Tender ${newId} (${title}) published.`, user.name, role, auditLogs);
    let updatedNotifs = addNotifRecord(`New RFQ Invitation: ${title}`, `RFQ ${newId} has been published and assigned.`, "info", "vendor", notifications);
    updatedNotifs = addNotifRecord(`RFQ ${newId} Published`, `RFQ ${newId} successfully published.`, "success", "officer", updatedNotifs);

    saveState(updatedRfqs, quotes, approvals, purchaseOrders, invoices, updatedAudit, updatedNotifs);
    completeStep(1);
    return newId;
  };

  const submitQuote = (rfqId: string, linePrices: Record<number, number>, leadTimeDays: number, remarks: string) => {
    const targetRfq = rfqs.find((r) => r.id === rfqId);
    if (!targetRfq) return;

    // Calculate total price based on quote items
    const totalPrice = targetRfq.items.reduce((sum, item, idx) => {
      const price = linePrices[idx] || 0;
      return sum + price * item.qty;
    }, 0);

    // Filter out existing quotes for this RFQ to make it editable
    const remainingQuotes = quotes.filter(q => q.rfqId !== rfqId);

    const newQuoteId = `QT-${Math.floor(304 + Math.random() * 500)}`;
    const newQuote: BidQuotation = {
      id: newQuoteId,
      rfqId,
      vendorId: user.id,
      vendorName: user.name,
      linePrices,
      leadTimeDays,
      remarks,
      totalPrice,
      status: "Pending",
    };

    // Zenith & Apex automatic bidding simulator for comparison matrix
    const zenithPrices: Record<number, number> = {};
    const apexPrices: Record<number, number> = {};
    targetRfq.items.forEach((item, idx) => {
      const base = linePrices[idx] || 100;
      zenithPrices[idx] = Math.round(base * 0.93);
      apexPrices[idx] = Math.round(base * 0.97);
    });

    const zenithQuote: BidQuotation = {
      id: `QT-${Math.floor(800 + Math.random() * 100)}`,
      rfqId,
      vendorId: "vendor-zenith",
      vendorName: "Zenith Solutions",
      linePrices: zenithPrices,
      leadTimeDays: Math.max(1, leadTimeDays - 2),
      remarks: "Autogenerated competitive comparison bid.",
      totalPrice: targetRfq.items.reduce((sum, item, idx) => sum + zenithPrices[idx] * item.qty, 0),
      status: "Pending",
    };

    const apexQuote: BidQuotation = {
      id: `QT-${Math.floor(900 + Math.random() * 100)}`,
      rfqId,
      vendorId: "vendor-apex",
      vendorName: "Apex Supplies",
      linePrices: apexPrices,
      leadTimeDays: leadTimeDays + 2,
      remarks: "Autogenerated competitive comparison bid.",
      totalPrice: targetRfq.items.reduce((sum, item, idx) => sum + apexPrices[idx] * item.qty, 0),
      status: "Pending",
    };

    const updatedQuotes = [newQuote, zenithQuote, apexQuote, ...remainingQuotes];
    const updatedRfqs = rfqs.map((r) =>
      r.id === rfqId ? { ...r, bids: 3, status: "Closed" as const } : r
    );

    const updatedAudit = addAuditRecord("SUBMITTED_QUOTATION", `Quotation submitted for ${rfqId} by Acme Industrial.`, user.name, role, auditLogs);
    let updatedNotifs = addNotifRecord(`New Bids Received`, `3 new bids received for RFQ ${rfqId}.`, "success", "officer", notifications);
    updatedNotifs = addNotifRecord(`Quotation Submitted`, `Your quotation for RFQ ${rfqId} has been filed.`, "info", "vendor", updatedNotifs);

    saveState(updatedRfqs, updatedQuotes, approvals, purchaseOrders, invoices, updatedAudit, updatedNotifs);
    completeStep(2);
  };

  const recommendQuote = (rfqId: string, vendorName: string, amount: number) => {
    const targetRfq = rfqs.find((r) => r.id === rfqId);
    if (!targetRfq) return;

    // Create approval request
    const newApprovalId = `APR-${Math.floor(900 + Math.random() * 100)}`;
    const newApproval: ApprovalRequest = {
      id: newApprovalId,
      type: "Bid Award Selection",
      rfqId,
      title: targetRfq.title,
      requester: "Dhruv Patel (Procurement)",
      recommendedVendor: vendorName,
      amount: `$${amount.toLocaleString()}`,
      date: new Date().toISOString().substring(0, 10),
      status: "Pending",
      history: [
        { actor: "Dhruv Patel", action: "Created Recommendation Request", time: "Just now", details: `Recommended award to ${vendorName} for $${amount.toLocaleString()} based on scoring engine matching.` },
      ],
    };

    const updatedRfqs = rfqs.map((r) =>
      r.id === rfqId
        ? {
            ...r,
            status: "Awaiting Approval" as const,
            recommendedVendor: vendorName,
            recommendedAmount: amount,
          }
        : r
    );
    const updatedQuotes = quotes.map((q) =>
      q.rfqId === rfqId ? { ...q, status: (q.vendorName === vendorName ? "Recommended" as const : "Pending" as const) } : q
    );

    const updatedApprovals = [newApproval, ...approvals];
    const updatedAudit = addAuditRecord("SUBMITTED_BID_RECOMMENDATION", `Recommended award for ${rfqId} -> ${vendorName}.`, user.name, role, auditLogs);
    let updatedNotifs = addNotifRecord(`Approval Required: ${targetRfq.title}`, `Bid award for ${rfqId} requires your signature.`, "warning", "approver", notifications);
    updatedNotifs = addNotifRecord(`Recommendation Submitted`, `Award selection for ${rfqId} sent to approvals.`, "info", "officer", updatedNotifs);

    saveState(updatedRfqs, updatedQuotes, updatedApprovals, purchaseOrders, invoices, updatedAudit, updatedNotifs);
    completeStep(3);
  };

  const approveRequest = (approvalId: string, remarks: string) => {
    const targetApproval = approvals.find((a) => a.id === approvalId);
    if (!targetApproval) return;

    const cleanAmount = parseInt(targetApproval.amount.replace(/[^0-9]/g, "")) || 0;

    // Update approvals status
    const updatedApprovals = approvals.map((a) =>
      a.id === approvalId
        ? {
            ...a,
            status: "Approved" as const,
            remarks,
            history: [
              ...a.history,
              { actor: "Sarah Jenkins (Approver)", action: "Approved Request", time: "Just now", details: remarks },
            ],
          }
        : a
    );

    // Update RFQ status to Awarded
    const updatedRfqs = rfqs.map((r) =>
      r.id === targetApproval.rfqId ? { ...r, status: "Awarded" as const } : r
    );

    // Update Bids status
    const updatedQuotes = quotes.map((q) =>
      q.rfqId === targetApproval.rfqId
        ? { ...q, status: (q.vendorName === targetApproval.recommendedVendor ? "Awarded" as const : "Rejected" as const) }
        : q
    );

    // Generate Purchase Order
    const newPOId = `PO-${Math.floor(9090 + Math.random() * 100)}`;
    const linkedRfq = rfqs.find((r) => r.id === targetApproval.rfqId);

    // Fetch quotation items prices
    const recommendedQuote = quotes.find((q) => q.rfqId === targetApproval.rfqId && q.vendorName === targetApproval.recommendedVendor);

    const poItems: POItem[] = (linkedRfq?.items || []).map((item, idx) => {
      const price = recommendedQuote?.linePrices[idx] || 100;
      return {
        desc: item.description,
        qty: item.qty,
        price,
      };
    });

    const newPO: PurchaseOrder = {
      id: newPOId,
      rfqId: targetApproval.rfqId,
      vendorId: recommendedQuote?.vendorId || "user-vendor",
      vendorName: targetApproval.recommendedVendor,
      issueDate: new Date().toISOString().substring(0, 10),
      deliveryDate: new Date(Date.now() + (recommendedQuote?.leadTimeDays || 5) * 86400000).toISOString().substring(0, 10),
      status: "Sent",
      total: cleanAmount,
      items: poItems,
    };

    const updatedPOs = [newPO, ...purchaseOrders];
    const updatedAudit = addAuditRecord("APPROVED_BID_AWARD", `Award selection for ${targetApproval.rfqId} approved. Generated PO ${newPOId}.`, user.name, role, auditLogs);
    let updatedNotifs = addNotifRecord(`PO Received: ${newPOId}`, `Purchase Order ${newPOId} has been issued to you.`, "success", "vendor", notifications);
    updatedNotifs = addNotifRecord(`RFQ Award Approved`, `Bid award clearance granted for ${targetApproval.rfqId}.`, "success", "officer", updatedNotifs);

    saveState(updatedRfqs, updatedQuotes, updatedApprovals, updatedPOs, invoices, updatedAudit, updatedNotifs);
    completeStep(4);
  };

  const rejectRequest = (approvalId: string, reason: string) => {
    const targetApproval = approvals.find((a) => a.id === approvalId);
    if (!targetApproval) return;

    const updatedApprovals = approvals.map((a) =>
      a.id === approvalId
        ? {
            ...a,
            status: "Rejected" as const,
            remarks: reason,
            history: [
              ...a.history,
              { actor: "Sarah Jenkins (Approver)", action: "Rejected Request", time: "Just now", details: `Rejection details: ${reason}` },
            ],
          }
        : a
    );

    const updatedRfqs = rfqs.map((r) =>
      r.id === targetApproval.rfqId ? { ...r, status: "Closed" as const } : r
    );

    const updatedAudit = addAuditRecord("REJECTED_BID_AWARD", `Award selection for ${targetApproval.rfqId} rejected. Reason: ${reason}`, user.name, role, auditLogs);
    const updatedNotifs = addNotifRecord(`RFQ Award Rejected`, `Clearance selection rejected for ${targetApproval.rfqId}.`, "warning", "officer", notifications);

    saveState(updatedRfqs, quotes, updatedApprovals, purchaseOrders, invoices, updatedAudit, updatedNotifs);
  };

  const acknowledgePO = (poId: string) => {
    const targetPO = purchaseOrders.find((p) => p.id === poId);
    if (!targetPO) return;

    const updatedPOs = purchaseOrders.map((o) =>
      o.id === poId ? { ...o, status: "Acknowledged" as const } : o
    );

    const updatedAudit = addAuditRecord("ACKNOWLEDGED_PO", `Purchase Order ${poId} signed receipt.`, user.name, role, auditLogs);
    let updatedNotifs = addNotifRecord(`PO Acknowledged: ${poId}`, `Vendor Acme has acknowledged PO ${poId}.`, "success", "officer", notifications);
    updatedNotifs = addNotifRecord(`PO Acknowledged`, `Purchase Order ${poId} acknowledged.`, "info", "vendor", updatedNotifs);

    // Auto trigger GST Invoice Generation
    // Auto CGST/SGST/IGST rates determination (Demo mode: Acme is inter-state -> IGST 18%, others local -> CGST 9%/SGST 9%)
    const isInterstate = targetPO.vendorName.includes("Acme");
    const cgstRate = isInterstate ? 0 : 9;
    const sgstRate = isInterstate ? 0 : 9;
    const igstRate = isInterstate ? 18 : 0;

    const newInvoiceId = `INV-${Math.floor(5592 + Math.random() * 100)}`;
    const invoiceItems: InvoiceItem[] = targetPO.items.map((item) => ({
      desc: item.desc,
      qty: item.qty,
      price: item.price,
    }));

    const newInvoice: InvoiceRecord = {
      id: newInvoiceId,
      poId: poId,
      vendorName: targetPO.vendorName,
      billingDate: new Date().toISOString().substring(0, 10),
      status: "Issued",
      cgstRate,
      sgstRate,
      igstRate,
      items: invoiceItems,
    };

    const updatedInvoices = [newInvoice, ...invoices];

    saveState(rfqs, quotes, approvals, updatedPOs, updatedInvoices, updatedAudit, updatedNotifs);
    completeStep(5);
  };

  const issueInvoice = (poId: string, cgstRate: number, sgstRate: number, igstRate: number) => {
    // Handled automatically on PO Acknowledgment to make the hackathon flow smoother!
  };

  const payInvoice = (invoiceId: string) => {
    const targetInvoice = invoices.find((inv) => inv.id === invoiceId);
    if (!targetInvoice) return;

    const updatedInvoices = invoices.map((inv) =>
      inv.id === invoiceId ? { ...inv, status: "Paid" as const } : inv
    );

    // Update PO status to Completed
    const updatedPOs = purchaseOrders.map((po) =>
      po.id === targetInvoice.poId ? { ...po, status: "Completed" as const } : po
    );

    const updatedAudit = addAuditRecord("PAID_INVOICE", `Invoice ${invoiceId} marked clear payment.`, user.name, role, auditLogs);
    let updatedNotifs = addNotifRecord(`Invoice Paid: ${invoiceId}`, `Payment cleared for invoice ${invoiceId}.`, "success", "vendor", notifications);
    updatedNotifs = addNotifRecord(`Invoice Payment Approved`, `Clearance approved for ${invoiceId}.`, "info", "officer", updatedNotifs);

    saveState(rfqs, quotes, approvals, updatedPOs, updatedInvoices, updatedAudit, updatedNotifs);
    completeStep(6);
  };

  const resetDemoData = () => {
    localStorage.removeItem("vb_rfqs");
    localStorage.removeItem("vb_quotes");
    localStorage.removeItem("vb_approvals");
    localStorage.removeItem("vb_pos");
    localStorage.removeItem("vb_invoices");
    localStorage.removeItem("vb_audit");
    localStorage.removeItem("vb_notifs");
    localStorage.removeItem("vb_step");

    setRfqs(initialRfqs);
    setQuotes(initialQuotes);
    setApprovals(initialApprovals);
    setPurchaseOrders(initialPOs);
    setInvoices(initialInvoices);
    setAuditLogs(initialAuditLogs);
    setNotifications(initialNotifications);
    setActiveStep(1);

    localStorage.setItem("vb_rfqs", JSON.stringify(initialRfqs));
    localStorage.setItem("vb_quotes", JSON.stringify(initialQuotes));
    localStorage.setItem("vb_approvals", JSON.stringify(initialApprovals));
    localStorage.setItem("vb_pos", JSON.stringify(initialPOs));
    localStorage.setItem("vb_invoices", JSON.stringify(initialInvoices));
    localStorage.setItem("vb_audit", JSON.stringify(initialAuditLogs));
    localStorage.setItem("vb_notifs", JSON.stringify(initialNotifications));
    localStorage.setItem("vb_step", "1");

    alert("Sandbox environment database has been reset successfully!");
  };

  const user = mockUsers[role];

  return (
    <RoleContext.Provider
      value={{
        role,
        user,
        switchRole,
        mockUsers,
        rfqs,
        quotes,
        approvals,
        purchaseOrders,
        invoices,
        auditLogs,
        notifications,
        priceWeight,
        deliveryWeight,
        ratingWeight,
        setWeights,
        activeStep,
        completeStep,
        setStep,
        createRFQ,
        submitQuote,
        recommendQuote,
        approveRequest,
        rejectRequest,
        acknowledgePO,
        issueInvoice,
        payInvoice,
        resetDemoData,
      }}
    >
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const context = useContext(RoleContext);
  if (context === undefined) {
    throw new Error("useRole must be used within a RoleProvider");
  }
  return context;
}
