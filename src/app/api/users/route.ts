import { NextRequest, NextResponse } from "next/server";
import { supabase, supabaseAdmin } from "@/lib/supabase/client";
import { successResponse, handleError, unauthorizedResponse, verifyAuth, badRequestResponse } from "@/lib/api/responses";
import { User } from "@/types";

export async function GET(request: NextRequest) {
  try {
    const user = await verifyAuth(request);
    if (!user) return unauthorizedResponse();

    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const role = searchParams.get("role") || "";

    let query = supabase.from("users").select("*", { count: "exact" });

    if (role) {
      query = query.eq("role", role);
    }

    const offset = (page - 1) * limit;
    const { data, count, error } = await query.order("created_at", { ascending: false }).range(offset, offset + limit - 1);

    if (error) throw error;

    return NextResponse.json(
      successResponse(data as User[], "Users retrieved successfully", {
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

    const body: Partial<User> = await request.json();

    if (!body.email || !body.name || !body.role) {
      return badRequestResponse("Email, name, and role are required");
    }

    try {
      // Create auth user
      const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
        email: body.email,
        password: Math.random().toString(36).slice(-12),
        email_confirm: true,
      });

      if (authError) throw authError;

      // Create user profile
      const { data, error } = await supabase
        .from("users")
        .insert([
          {
            id: authUser.user?.id,
            email: body.email,
            name: body.name,
            role: body.role,
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        ])
        .select()
        .single();

      if (error) throw error;

      return NextResponse.json(successResponse(data, "User created successfully"), { status: 201 });
    } catch (error) {
      throw error;
    }
  } catch (error) {
    return handleError(error);
  }
}
