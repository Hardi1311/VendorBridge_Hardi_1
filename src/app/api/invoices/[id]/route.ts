import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/client";
import { successResponse, handleError, unauthorizedResponse, verifyAuth, notFoundResponse } from "@/lib/api/responses";
import { Invoice } from "@/types";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await verifyAuth(request);
    if (!user) return unauthorizedResponse();

    const { id } = await params;
    const { data, error } = await supabase.from("invoices").select("*").eq("id", id).single();

    if (error) return notFoundResponse();

    return NextResponse.json(successResponse(data as Invoice));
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
      .from("invoices")
      .update({
        ...body,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();

    if (error) return notFoundResponse();

    return NextResponse.json(successResponse(data, "Invoice updated successfully"));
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

    const { error } = await supabase.from("invoices").delete().eq("id", id);

    if (error) return notFoundResponse();

    return NextResponse.json(successResponse(null, "Invoice deleted successfully"));
  } catch (error) {
    return handleError(error);
  }
}
