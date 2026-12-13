import NextAuth from "next-auth";
import { NextResponse, type NextRequest } from "next/server";
import { authConfig } from "@/lib/auth.config";

const { auth } = NextAuth({
  ...authConfig,
  callbacks: {
    ...authConfig.callbacks,
    // Handled in `proxy` below using the incoming request's origin so
    // redirects never cross origins when AUTH_URL differs (e.g. www vs apex).
    authorized: undefined,
  },
});

export function proxy(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const { pathname, search } = request.nextUrl;

  const handler = auth((req) => {
    const isLoggedIn = !!req.auth?.user;
    const userRole = (req.auth?.user as { role?: string } | undefined)?.role;

    const isAdminPath = pathname.startsWith("/admin");
    const isProfilePath = pathname.startsWith("/profile");
    const isAuthPath =
      pathname.startsWith("/login") || pathname.startsWith("/register");

    if (isAdminPath) {
      if (!isLoggedIn) {
        const loginUrl = new URL("/login", origin);
        loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
        return NextResponse.redirect(loginUrl);
      }
      if (userRole !== "ADMIN") {
        return NextResponse.redirect(new URL("/", origin));
      }
      return NextResponse.next();
    }

    if (isProfilePath) {
      if (!isLoggedIn) {
        const loginUrl = new URL("/login", origin);
        loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
        return NextResponse.redirect(loginUrl);
      }
      return NextResponse.next();
    }

    if (isAuthPath && isLoggedIn) {
      const target = userRole === "ADMIN" ? "/admin" : "/profile";
      return NextResponse.redirect(new URL(target, origin));
    }

    return NextResponse.next();
  });

  return handler(request, {} as never);
}

export const config = {
  matcher: ["/admin/:path*", "/profile/:path*", "/login", "/register"],
};
