import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/client";
import { successResponse, handleError, unauthorizedResponse, verifyAuth } from "@/lib/api/responses";

export async function POST(request: NextRequest) {
  try {
    const user = await verifyAuth(request);
    if (!user) return unauthorizedResponse();

    const { error } = await supabase.auth.signOut();

    if (error) throw error;

    return NextResponse.json(successResponse(null, "Logged out successfully"));
  } catch (error) {
    return handleError(error);
  }
}
