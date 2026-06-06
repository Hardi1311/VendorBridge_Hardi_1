import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/client";
import { successResponse, handleError, badRequestResponse, unauthorizedResponse } from "@/lib/api/responses";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return badRequestResponse("Email and password are required");
    }

    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (error) {
      return badRequestResponse(error.message);
    }

    // Create user profile
    const { error: profileError } = await supabaseAdmin.from("users").insert([
      {
        id: data.user?.id,
        email,
        name: email.split("@")[0],
        role: "vendor",
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ]);

    if (profileError) throw profileError;

    return NextResponse.json(
      successResponse(
        { user: data.user, message: "Registration successful" },
        "User registered successfully"
      ),
      { status: 201 }
    );
  } catch (error) {
    return handleError(error);
  }
}
