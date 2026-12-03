import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PROTECTED = ['/dashboard', '/resume-builder', '/ats-check', '/cover-letter', '/assistant', '/settings', '/checkout', '/admin'];

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (PROTECTED.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)) && !request.cookies.has('ra_session')) {
    const url = request.nextUrl.clone();
    url.pathname = '/auth/login';
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ['/((?!api|_next|print|favicon|.*\\..*).*)'] };
