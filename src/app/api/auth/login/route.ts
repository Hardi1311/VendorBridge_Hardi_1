import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/client";
import { successResponse, handleError, badRequestResponse } from "@/lib/api/responses";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return badRequestResponse("Email and password are required");
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return badRequestResponse(error.message);
    }

    // Fetch user profile
    const { data: profile } = await supabase.from("users").select("*").eq("id", data.user?.id).single();

    return NextResponse.json(
      successResponse(
        {
          user: data.user,
          profile,
          session: data.session,
        },
        "Login successful"
      )
    );
  } catch (error) {
    return handleError(error);
  }
}
