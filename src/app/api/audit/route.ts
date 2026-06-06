import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/client";
import { successResponse, handleError, unauthorizedResponse, verifyAuth } from "@/lib/api/responses";
import { AuditLog } from "@/types";

export async function GET(request: NextRequest) {
  try {
    const user = await verifyAuth(request);
    if (!user) return unauthorizedResponse();

    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");
    const entity_type = searchParams.get("entity_type") || "";

    let query = supabase.from("audit_logs").select("*", { count: "exact" });

    if (entity_type) {
      query = query.eq("entity_type", entity_type);
    }

    const offset = (page - 1) * limit;
    const { data, count, error } = await query.order("timestamp", { ascending: false }).range(offset, offset + limit - 1);

    if (error) throw error;

    return NextResponse.json(
      successResponse(data as AuditLog[], "Audit logs retrieved successfully", {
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

    const body: Partial<AuditLog> = await request.json();

    const { data, error } = await supabase
      .from("audit_logs")
      .insert([
        {
          ...body,
          performed_by: user.id,
          timestamp: new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(successResponse(data, "Audit log created successfully"), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
