import { NextResponse } from 'next/server';
import { testConnection } from '@/lib/db/postgres';

export async function GET() {
  try {
    const isConnected = await testConnection();
    
    if (isConnected) {
      return NextResponse.json({
        status: 'success',
        message: 'PostgreSQL database connected successfully',
        database: process.env.DB_NAME,
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        user: process.env.DB_USER,
      });
    } else {
      return NextResponse.json(
        {
          status: 'error',
          message: 'Failed to connect to PostgreSQL database',
        },
        { status: 500 }
      );
    }
  } catch (error) {
    return NextResponse.json(
      {
        status: 'error',
        message: 'Database connection test failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
