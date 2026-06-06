import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/client";
import { successResponse, handleError, unauthorizedResponse, verifyAuth, badRequestResponse } from "@/lib/api/responses";
import { PurchaseOrder } from "@/types";

export async function GET(request: NextRequest) {
  try {
    const user = await verifyAuth(request);
    if (!user) return unauthorizedResponse();

    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const status = searchParams.get("status") || "";

    let query = supabase.from("purchase_orders").select("*", { count: "exact" });

    if (status) {
      query = query.eq("status", status);
    }

    const offset = (page - 1) * limit;
    const { data, count, error } = await query.order("created_at", { ascending: false }).range(offset, offset + limit - 1);

    if (error) throw error;

    return NextResponse.json(
      successResponse(data as PurchaseOrder[], "Purchase Orders retrieved successfully", {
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

    const body: Partial<PurchaseOrder> = await request.json();

    // Validation
    if (!body.vendor_id || !body.po_number) {
      return badRequestResponse("Vendor ID and PO number are required");
    }

    const { data, error } = await supabase
      .from("purchase_orders")
      .insert([
        {
          ...body,
          created_by: user.id,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          status: "draft",
          payment_status: "pending",
          line_items: [],
        },
      ])
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(successResponse(data, "Purchase Order created successfully"), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
