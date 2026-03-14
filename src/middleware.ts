import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Skip middleware for API routes, static files, and login/register pages
  if (
    pathname.startsWith('/_next') ||
    pathname.includes('.') ||
    pathname.startsWith('/api') ||
    pathname === '/login' ||
    pathname === '/'
  ) {
    if (pathname === '/') {
        return NextResponse.redirect(new URL('/login', request.url));
    }
    return NextResponse.next();
  }

  // Get user role from cookie (simulated auth for this MVP)
  const roleCookie = request.cookies.get('user_role');
  const role = roleCookie?.value;

  if (!role) {
    // Not authenticated or no role
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Enforce Route-Based Access Control (RBAC)
  if (pathname.startsWith('/dashboard') && role !== 'ORG_ADMIN') {
    return NextResponse.redirect(new URL('/unauthorized', request.url));
  }
  
  if (pathname.startsWith('/portal') && role !== 'CITIZEN') {
    return NextResponse.redirect(new URL('/unauthorized', request.url));
  }
  
  if (pathname.startsWith('/audit') && role !== 'AUDITOR') {
    return NextResponse.redirect(new URL('/unauthorized', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
