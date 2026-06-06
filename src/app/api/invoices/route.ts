import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/client";
import { successResponse, handleError, unauthorizedResponse, verifyAuth, badRequestResponse } from "@/lib/api/responses";
import { Invoice } from "@/types";

export async function GET(request: NextRequest) {
  try {
    const user = await verifyAuth(request);
    if (!user) return unauthorizedResponse();

    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const status = searchParams.get("status") || "";

    let query = supabase.from("invoices").select("*", { count: "exact" });

    if (status) {
      query = query.eq("status", status);
    }

    const offset = (page - 1) * limit;
    const { data, count, error } = await query.order("created_at", { ascending: false }).range(offset, offset + limit - 1);

    if (error) throw error;

    return NextResponse.json(
      successResponse(data as Invoice[], "Invoices retrieved successfully", {
        page,
        limit,
        total: count || 0,
      })
    );
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await verifyAuth(request);
    if (!user) return unauthorizedResponse();

    const body: Partial<Invoice> = await request.json();

    if (!body.invoice_number || !body.po_id || !body.vendor_id) {
      return badRequestResponse("Invoice number, PO ID, and Vendor ID are required");
    }

    const { data, error } = await supabase
      .from("invoices")
      .insert([
        {
          ...body,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          status: "draft",
          line_items: [],
        },
      ])
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(successResponse(data, "Invoice created successfully"), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
