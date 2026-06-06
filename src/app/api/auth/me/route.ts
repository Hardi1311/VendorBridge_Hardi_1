import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/client";
import { successResponse, handleError, unauthorizedResponse, verifyAuth } from "@/lib/api/responses";

export async function GET(request: NextRequest) {
  try {
    const user = await verifyAuth(request);
    if (!user) return unauthorizedResponse();

    // Fetch user profile
    const { data: profile, error } = await supabase.from("users").select("*").eq("id", user.id).single();

    if (error) throw error;

    return NextResponse.json(
      successResponse(
        {
          user,
          profile,
        },
        "User retrieved successfully"
      )
    );
  } catch (error) {
    return handleError(error);
  }
}
