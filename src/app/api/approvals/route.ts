import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/client";
import { successResponse, handleError, unauthorizedResponse, verifyAuth, badRequestResponse } from "@/lib/api/responses";
import { Approval } from "@/types";

export async function GET(request: NextRequest) {
  try {
    const user = await verifyAuth(request);
    if (!user) return unauthorizedResponse();

    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const status = searchParams.get("status") || "";

    let query = supabase.from("approvals").select("*", { count: "exact" });

    if (status) {
      query = query.eq("status", status);
    }

    const offset = (page - 1) * limit;
    const { data, count, error } = await query.order("created_at", { ascending: false }).range(offset, offset + limit - 1);

    if (error) throw error;

    return NextResponse.json(
      successResponse(data as Approval[], "Approvals retrieved successfully", {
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

    const body: Partial<Approval> = await request.json();

    if (!body.po_id) {
      return badRequestResponse("PO ID is required");
    }

    const { data, error } = await supabase
      .from("approvals")
      .insert([
        {
          ...body,
          approver_id: user.id,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          status: "pending",
        },
      ])
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(successResponse(data, "Approval created successfully"), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
