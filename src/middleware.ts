import { NextResponse } from 'next/server';
import { withAuth } from 'next-auth/middleware';

// Manual enum to avoid importing from @prisma/client in middleware (Edge Runtime compatibility)
const UserRole = {
  THERAPIST: 'THERAPIST',
  CLIENT: 'CLIENT',
  ADMIN: 'ADMIN',
};

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const pathname = req.nextUrl.pathname;

    // Protect therapist routes
    if (pathname.startsWith('/therapist') && token?.role !== UserRole.THERAPIST) {
      return NextResponse.redirect(new URL('/', req.url));
    }

    // Protect client routes
    if (pathname.startsWith('/client') && token?.role !== UserRole.CLIENT) {
      return NextResponse.redirect(new URL('/', req.url));
    }

    // Protect admin routes
    if (pathname.startsWith('/admin') && token?.role !== UserRole.ADMIN) {
      return NextResponse.redirect(new URL('/', req.url));
    }
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

export const config = {
  matcher: ['/therapist/:path*', '/client/:path*', '/admin/:path*'],
};
