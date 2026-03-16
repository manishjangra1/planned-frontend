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
    
    console.log('Proxying media request to:', fullUrl);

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
      console.error(`Failed to fetch media: ${response.status} ${response.statusText}`);
      return NextResponse.json(
        { error: 'Media not found' },
        { status: response.status }
      );
    }

    // Get the content type from the backend response
    const contentType = response.headers.get('content-type') || 'application/octet-stream';
    
    // Stream the response back to the client
    const buffer = await response.arrayBuffer();
    
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0', // Never cache - always fetch fresh
        'Pragma': 'no-cache',
        'Expires': '0',
        'Access-Control-Allow-Origin': '*',
      },
    });

  } catch (error) {
    console.error('Error proxying media request:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}