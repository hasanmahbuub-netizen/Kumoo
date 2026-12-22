import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/lib/session-cookie';

/** Quick redirect for signed-out visitors. The session itself is verified by requireAdmin(). */
export function proxy(request: NextRequest) {
  const open = process.env.NODE_ENV !== 'production' || process.env.ADMIN_OPEN === 'true';
  if (!open && !request.cookies.has(SESSION_COOKIE)) return NextResponse.redirect(new URL('/login', request.url));
  return NextResponse.next();
}

export const config = { matcher: ['/admin/:path*'] };
