import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/client";
import { successResponse, handleError, unauthorizedResponse, verifyAuth, notFoundResponse, forbiddenResponse } from "@/lib/api/responses";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await verifyAuth(request);
    if (!user) return unauthorizedResponse();

    const { id } = await params;
    const body = await request.json();

    // Verify user is the approver
    const { data: approval, error: fetchError } = await supabase
      .from("approvals")
      .select("approver_id")
      .eq("id", id)
      .single();

    if (fetchError || approval?.approver_id !== user.id) {
      return forbiddenResponse();
    }

    const { data, error } = await supabase
      .from("approvals")
      .update({
        ...body,
        updated_at: new Date().toISOString(),
        approved_at: body.status === "approved" ? new Date().toISOString() : null,
      })
      .eq("id", id)
      .select()
      .single();

    if (error) return notFoundResponse();

    return NextResponse.json(successResponse(data, "Approval updated successfully"));
  } catch (error) {
    return handleError(error);
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await verifyAuth(request);
    if (!user) return unauthorizedResponse();

    const { id } = await params;

    const { data, error } = await supabase
      .from("approvals")
      .select("*")
      .eq("id", id)
      .single();

    if (error) return notFoundResponse();

    return NextResponse.json(successResponse(data, "Approval retrieved successfully"));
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

    // Verify user is the approver
    const { data: approval, error: fetchError } = await supabase
      .from("approvals")
      .select("approver_id")
      .eq("id", id)
      .single();

    if (fetchError || approval?.approver_id !== user.id) {
      return forbiddenResponse();
    }

    const { error } = await supabase
      .from("approvals")
      .delete()
      .eq("id", id);

    if (error) return notFoundResponse();

    return NextResponse.json(successResponse(null, "Approval deleted successfully"));
  } catch (error) {
    return handleError(error);
  }
}
