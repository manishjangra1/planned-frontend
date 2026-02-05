// API route to proxy media requests from the backend
import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  // Await the params in Next.js 15
  const resolvedParams = await params;
  try {
    // Get the backend API URL
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || '';
    
    // Reconstruct the media path
    const mediaPath = resolvedParams.path.join('/');
    const fullUrl = `${backendUrl}/media/${mediaPath}`;

    // Get the auth token from cookies
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;

    // Make request to backend with auth
    const headers: HeadersInit = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(fullUrl, {
      headers,
      method: 'GET',
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Media not found' },
        { status: response.status }
      );
    }

    // Get the content type from the backend response
    const contentType = response.headers.get('content-type') || 'application/octet-stream';
    
    // Stream the response back to the client
    const buffer = await response.arrayBuffer();
    
    // Use environment variable for allowed origin, fallback to same-origin policy
    const allowedOrigin = process.env.NEXT_PUBLIC_ALLOWED_ORIGIN || process.env.NEXT_PUBLIC_APP_URL || '';

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000', // Cache for 1 year
        ...(allowedOrigin && { 'Access-Control-Allow-Origin': allowedOrigin }),
      },
    });

  } catch {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}