// Core types for the VendorBridge application

export type UserRole = "admin" | "officer" | "approver" | "vendor";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  company?: string;
  phone?: string;
  avatar_url?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Vendor {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  tax_id: string;
  payment_terms: string;
  is_active: boolean;
  rating: number;
  total_orders: number;
  on_time_delivery_rate: number;
  quality_rating: number;
  created_at: string;
  updated_at: string;
  created_by: string;
}

export interface RFQ {
  id: string;
  title: string;
  description: string;
  status: "draft" | "published" | "closed" | "awarded";
  required_date: string;
  budget: number;
  quantity_range_min: number;
  quantity_range_max: number;
  line_items: RFQLineItem[];
  selected_vendors: string[];
  created_by: string;
  created_at: string;
  updated_at: string;
  deadline: string;
  notes?: string;
}

export interface RFQLineItem {
  id: string;
  rfq_id: string;
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
  specifications?: string;
}

export interface RFQResponse {
  id: string;
  rfq_id: string;
  vendor_id: string;
  status: "pending" | "submitted" | "accepted" | "rejected";
  quote_price: number;
  delivery_days: number;
  payment_terms: string;
  notes?: string;
  attachments?: string[];
  submitted_at?: string;
  created_at: string;
  updated_at: string;
}

export interface PurchaseOrder {
  id: string;
  po_number: string;
  vendor_id: string;
  rfq_id?: string;
  status: "draft" | "pending_approval" | "approved" | "shipped" | "received" | "cancelled";
  order_date: string;
  delivery_date: string;
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  line_items: POLineItem[];
  notes?: string;
  attachments?: string[];
  payment_status: "pending" | "partial" | "paid";
  approver_id?: string;
  approved_at?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface POLineItem {
  id: string;
  po_id: string;
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
  received_quantity?: number;
  specifications?: string;
}

export interface Invoice {
  id: string;
  invoice_number: string;
  po_id: string;
  vendor_id: string;
  status: "draft" | "pending" | "approved" | "paid" | "disputed";
  invoice_date: string;
  due_date: string;
  amount: number;
  tax: number;
  shipping: number;
  total: number;
  line_items: InvoiceLineItem[];
  notes?: string;
  attachments?: string[];
  payment_method?: string;
  paid_at?: string;
  created_at: string;
  updated_at: string;
}

export interface InvoiceLineItem {
  id: string;
  invoice_id: string;
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
}

export interface Approval {
  id: string;
  po_id: string;
  approver_id: string;
  status: "pending" | "approved" | "rejected";
  feedback?: string;
  created_at: string;
  updated_at: string;
  approved_at?: string;
}

export interface AuditLog {
  id: string;
  entity_type: "vendor" | "rfq" | "po" | "invoice" | "user";
  entity_id: string;
  action: "create" | "update" | "delete" | "approve" | "reject";
  performed_by: string;
  changes?: Record<string, unknown>;
  timestamp: string;
}

export interface Notification {
  id: string;
  recipient_id: string;
  type: "info" | "warning" | "error" | "success";
  title: string;
  message: string;
  related_entity_type?: string;
  related_entity_id?: string;
  is_read: boolean;
  created_at: string;
}

export interface Analytics {
  total_vendors: number;
  active_rfqs: number;
  pending_orders: number;
  unpaid_invoices: number;
  avg_delivery_time: number;
  on_time_delivery_rate: number;
  total_spend: number;
  avg_order_value: number;
  monthly_spend: Record<string, number>;
}

export interface APIResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sort?: string;
  order?: "asc" | "desc";
  search?: string;
}
