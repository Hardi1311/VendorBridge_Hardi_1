import { APIResponse, PaginationParams } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api";

export class APIClient {
  private static token: string | null = null;

  static setToken(token: string) {
    this.token = token;
    localStorage.setItem("auth_token", token);
  }

  static getToken(): string | null {
    if (this.token) return this.token;
    if (typeof window !== "undefined") {
      return localStorage.getItem("auth_token");
    }
    return null;
  }

  static clearToken() {
    this.token = null;
    if (typeof window !== "undefined") {
      localStorage.removeItem("auth_token");
    }
  }

  static async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<APIResponse<T>> {
    const token = this.getToken();
    const headers = new Headers({
      "Content-Type": "application/json",
    });

    if (options.headers) {
      const optionHeaders = options.headers instanceof Headers
        ? options.headers
        : new Headers(options.headers as Record<string, string>);
      optionHeaders.forEach((value, key) => {
        headers.set(key, value);
      });
    }

    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "API request failed");
    }

    return response.json();
  }

  // Auth endpoints
  static async register(email: string, password: string) {
    return this.request("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  }

  static async login(email: string, password: string) {
    const response = await this.request<{
      user: any;
      profile: any;
      session: any;
    }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    if (response.data?.session?.access_token) {
      this.setToken(response.data.session.access_token);
    }

    return response;
  }

  static async logout() {
    const response = await this.request("/auth/logout", { method: "POST" });
    this.clearToken();
    return response;
  }

  static async getMe() {
    return this.request("/auth/me");
  }

  // Vendors
  static async getVendors(params?: PaginationParams & { search?: string }) {
    const query = new URLSearchParams();
    if (params?.page) query.append("page", params.page.toString());
    if (params?.limit) query.append("limit", params.limit.toString());
    if (params?.search) query.append("search", params.search);
    if (params?.sort) query.append("sort", params.sort);
    if (params?.order) query.append("order", params.order);

    return this.request(`/vendors?${query.toString()}`);
  }

  static async getVendor(id: string) {
    return this.request(`/vendors/${id}`);
  }

  static async createVendor(data: any) {
    return this.request("/vendors", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  static async updateVendor(id: string, data: any) {
    return this.request(`/vendors/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  static async deleteVendor(id: string) {
    return this.request(`/vendors/${id}`, { method: "DELETE" });
  }

  // RFQs
  static async getRFQs(params?: PaginationParams & { status?: string }) {
    const query = new URLSearchParams();
    if (params?.page) query.append("page", params.page.toString());
    if (params?.limit) query.append("limit", params.limit.toString());
    if (params?.search) query.append("search", params.search);
    if (params?.status) query.append("status", params.status);

    return this.request(`/rfqs?${query.toString()}`);
  }

  static async getRFQ(id: string) {
    return this.request(`/rfqs/${id}`);
  }

  static async createRFQ(data: any) {
    return this.request("/rfqs", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  static async updateRFQ(id: string, data: any) {
    return this.request(`/rfqs/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  static async deleteRFQ(id: string) {
    return this.request(`/rfqs/${id}`, { method: "DELETE" });
  }

  // Purchase Orders
  static async getPurchaseOrders(params?: PaginationParams & { status?: string }) {
    const query = new URLSearchParams();
    if (params?.page) query.append("page", params.page.toString());
    if (params?.limit) query.append("limit", params.limit.toString());
    if (params?.status) query.append("status", params.status);

    return this.request(`/purchase-orders?${query.toString()}`);
  }

  static async getPurchaseOrder(id: string) {
    return this.request(`/purchase-orders/${id}`);
  }

  static async createPurchaseOrder(data: any) {
    return this.request("/purchase-orders", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  static async updatePurchaseOrder(id: string, data: any) {
    return this.request(`/purchase-orders/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  static async deletePurchaseOrder(id: string) {
    return this.request(`/purchase-orders/${id}`, { method: "DELETE" });
  }

  // Invoices
  static async getInvoices(params?: PaginationParams & { status?: string }) {
    const query = new URLSearchParams();
    if (params?.page) query.append("page", params.page.toString());
    if (params?.limit) query.append("limit", params.limit.toString());
    if (params?.status) query.append("status", params.status);

    return this.request(`/invoices?${query.toString()}`);
  }

  static async getInvoice(id: string) {
    return this.request(`/invoices/${id}`);
  }

  static async createInvoice(data: any) {
    return this.request("/invoices", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  static async updateInvoice(id: string, data: any) {
    return this.request(`/invoices/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  static async deleteInvoice(id: string) {
    return this.request(`/invoices/${id}`, { method: "DELETE" });
  }

  // Approvals
  static async getApprovals(params?: PaginationParams) {
    const query = new URLSearchParams();
    if (params?.page) query.append("page", params.page.toString());
    if (params?.limit) query.append("limit", params.limit.toString());

    return this.request(`/approvals?${query.toString()}`);
  }

  static async createApproval(data: any) {
    return this.request("/approvals", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  static async updateApproval(id: string, data: any) {
    return this.request(`/approvals/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  // Users
  static async getUsers(params?: PaginationParams & { role?: string }) {
    const query = new URLSearchParams();
    if (params?.page) query.append("page", params.page.toString());
    if (params?.limit) query.append("limit", params.limit.toString());
    if (params?.role) query.append("role", params.role);

    return this.request(`/users?${query.toString()}`);
  }

  static async getUser(id: string) {
    return this.request(`/users/${id}`);
  }

  static async createUser(data: any) {
    return this.request("/users", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  // Analytics
  static async getAnalytics() {
    return this.request("/analytics");
  }

  // Audit Logs
  static async getAuditLogs(params?: PaginationParams & { entity_type?: string }) {
    const query = new URLSearchParams();
    if (params?.page) query.append("page", params.page.toString());
    if (params?.limit) query.append("limit", params.limit.toString());
    if (params?.entity_type) query.append("entity_type", params.entity_type);

    return this.request(`/audit?${query.toString()}`);
  }
}

export default APIClient;
