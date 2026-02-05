import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({ 
    status: 'ok',
    message: 'Website is running!',
    timestamp: new Date().toISOString(),
    frontend: 'Next.js server is working',
    backend: `Check ${process.env.NEXT_PUBLIC_BASE_URL || ''}/health`
  });
}