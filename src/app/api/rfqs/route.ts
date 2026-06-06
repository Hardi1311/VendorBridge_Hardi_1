import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/client";
import { successResponse, handleError, unauthorizedResponse, verifyAuth, badRequestResponse } from "@/lib/api/responses";
import { RFQ } from "@/types";

export async function GET(request: NextRequest) {
  try {
    const user = await verifyAuth(request);
    if (!user) return unauthorizedResponse();

    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "";

    let query = supabase.from("rfqs").select("*", { count: "exact" });

    if (search) {
      query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
    }

    if (status) {
      query = query.eq("status", status);
    }

    const offset = (page - 1) * limit;
    const { data, count, error } = await query.order("created_at", { ascending: false }).range(offset, offset + limit - 1);

    if (error) throw error;

    return NextResponse.json(
      successResponse(data as RFQ[], "RFQs retrieved successfully", {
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

    const body: Partial<RFQ> = await request.json();

    // Validation
    if (!body.title || !body.description) {
      return badRequestResponse("Title and description are required");
    }

    const { data, error } = await supabase
      .from("rfqs")
      .insert([
        {
          ...body,
          created_by: user.id,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          status: "draft",
          selected_vendors: [],
          line_items: [],
        },
      ])
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(successResponse(data, "RFQ created successfully"), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
