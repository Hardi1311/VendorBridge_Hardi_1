import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/client";
import { successResponse, handleError, unauthorizedResponse, verifyAuth, notFoundResponse } from "@/lib/api/responses";
import { RFQ } from "@/types";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await verifyAuth(request);
    if (!user) return unauthorizedResponse();

    const { id } = await params;
    const { data, error } = await supabase.from("rfqs").select("*").eq("id", id).single();

    if (error) return notFoundResponse();

    return NextResponse.json(successResponse(data as RFQ));
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await verifyAuth(request);
    if (!user) return unauthorizedResponse();

    const { id } = await params;
    const body = await request.json();

    const { data, error } = await supabase
      .from("rfqs")
      .update({
        ...body,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();

    if (error) return notFoundResponse();

    return NextResponse.json(successResponse(data, "RFQ updated successfully"));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await verifyAuth(request);
    if (!user) return unauthorizedResponse();

    const { id } = await params;

    // Soft delete by setting status to closed
    const { error } = await supabase
      .from("rfqs")
      .update({ status: "closed", updated_at: new Date().toISOString() })
      .eq("id", id);

    if (error) return notFoundResponse();

    return NextResponse.json(successResponse(null, "RFQ deleted successfully"));
  } catch (error) {
    return handleError(error);
  }
}
