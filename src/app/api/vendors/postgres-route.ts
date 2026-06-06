import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db/postgres";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const search = searchParams.get("search") || "";

    const offset = (page - 1) * limit;

    // Build query
    let query = 'SELECT * FROM vendors';
    const params: any[] = [];

    if (search) {
      query += ' WHERE name ILIKE $1 OR email ILIKE $1';
      params.push(`%${search}%`);
    }

    // Get total count
    const countQuery = 'SELECT COUNT(*) as total FROM vendors' + 
      (search ? ' WHERE name ILIKE $1 OR email ILIKE $1' : '');
    const countResult = await pool.query(countQuery, params);
    const total = parseInt(countResult.rows[0].total);

    // Get paginated results
    query += ` ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const result = await pool.query(query, params);

    return NextResponse.json({
      success: true,
      data: result.rows,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    console.error("Vendors API Error:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      name,
      email,
      phone,
      address,
      city,
      state,
      postal_code,
      country,
      tax_id,
      payment_terms,
    } = body;

    // Validation
    if (!name || !email) {
      return NextResponse.json(
        { success: false, error: "Name and email are required" },
        { status: 400 }
      );
    }

    const query = `
      INSERT INTO vendors (
        name, email, phone, address, city, state, postal_code, country, 
        tax_id, payment_terms, is_active, rating, total_orders, 
        on_time_delivery_rate, quality_rating, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, NOW(), NOW())
      RETURNING *
    `;

    const result = await pool.query(query, [
      name,
      email,
      phone || null,
      address || null,
      city || null,
      state || null,
      postal_code || null,
      country || null,
      tax_id || null,
      payment_terms || null,
      true, // is_active
      0, // rating
      0, // total_orders
      0, // on_time_delivery_rate
      0, // quality_rating
    ]);

    return NextResponse.json(
      {
        success: true,
        data: result.rows[0],
        message: "Vendor created successfully",
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Create Vendor Error:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
