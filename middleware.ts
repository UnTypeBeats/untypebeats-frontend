/**
 * Next.js middleware for authentication
 */
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Protected routes
  const protectedPaths = ['/beats', '/upload'];
  const isProtected = protectedPaths.some(path =>
    request.nextUrl.pathname.startsWith(path)
  );
  
  // For now, let client-side handle auth redirects
  // In production, you'd verify the Firebase token here
  
  return NextResponse.next();
}

export const config = {
  matcher: ['/beats/:path*', '/upload/:path*'],
};

