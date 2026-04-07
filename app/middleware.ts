import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Retrieve the secure admin session cookie
  const session = request.cookies.get('admin_session');

  // If the user is trying to access any route starting with /admin
  if (request.nextUrl.pathname.startsWith('/admin')) {
    // If the 'admin_session' cookie is missing
    if (!session) {
      // Intercept and redirect to the login gateway immediately
      return NextResponse.redirect(new URL('/adminlogin', request.url));
    }
  }

  // Allow the request to proceed if checks pass
  return NextResponse.next();
}

// Ensure the middleware only runs on admin-related paths for performance
export const config = {
  matcher: ['/admin/:path*'],
};