import { NextRequest, NextResponse } from "next/server";
import { APIResponse } from "@/types";

export function successResponse<T>(
  data: T,
  message?: string,
  pagination?: {
    page: number;
    limit: number;
    total: number;
  }
): APIResponse<T> {
  const response: APIResponse<T> = {
    success: true,
    data,
  };

  if (message) response.message = message;

  if (pagination) {
    response.pagination = {
      ...pagination,
      pages: Math.ceil(pagination.total / pagination.limit),
    };
  }

  return response;
}

export function errorResponse(error: string, details?: unknown): APIResponse<never> {
  console.error("API Error:", error, details);
  return {
    success: false,
    error,
  };
}

export function handleError(error: unknown): NextResponse<APIResponse<never>> {
  const message = error instanceof Error ? error.message : "Internal server error";
  return NextResponse.json(errorResponse(message), { status: 500 });
}

export async function verifyAuth(request: NextRequest) {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return null;
  }

  const token = authHeader.slice(7);

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/user`, {
      headers: {
        Authorization: `Bearer ${token}`,
        apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
      },
    });

    if (!response.ok) return null;

    const user = await response.json();
    return user;
  } catch {
    return null;
  }
}

export function unauthorizedResponse(): NextResponse<APIResponse<never>> {
  return NextResponse.json(errorResponse("Unauthorized"), { status: 401 });
}

export function forbiddenResponse(): NextResponse<APIResponse<never>> {
  return NextResponse.json(errorResponse("Forbidden"), { status: 403 });
}

export function notFoundResponse(): NextResponse<APIResponse<never>> {
  return NextResponse.json(errorResponse("Not found"), { status: 404 });
}

export function badRequestResponse(message: string): NextResponse<APIResponse<never>> {
  return NextResponse.json(errorResponse(message), { status: 400 });
}
