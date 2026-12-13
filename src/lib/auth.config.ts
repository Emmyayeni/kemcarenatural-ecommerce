import type { NextAuthConfig } from "next-auth";

export const authConfig: NextAuthConfig = {
  trustHost: true,
  pages: {
    signIn: "/login",
    signOut: "/",
    error: "/login",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const userRole = (auth?.user as { role?: string })?.role;
      const pathname = nextUrl.pathname;

      const isAdminPath = pathname.startsWith("/admin");
      const isProfilePath = pathname.startsWith("/profile");
      const isAuthPath = pathname.startsWith("/login") || pathname.startsWith("/register");

      if (isAdminPath) {
        if (!isLoggedIn) return false;
        if (userRole !== "ADMIN") {
          return Response.redirect(new URL("/", nextUrl));
        }
        return true;
      }

      if (isProfilePath) {
        if (!isLoggedIn) return false;
        return true;
      }

      if (isAuthPath && isLoggedIn) {
        if (userRole === "ADMIN") {
          return Response.redirect(new URL("/admin", nextUrl));
        }
        return Response.redirect(new URL("/profile", nextUrl));
      }

      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role || "CUSTOMER";
        token.tokenVersion = (user as { tokenVersion?: number }).tokenVersion ?? 0;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        (session.user as { role?: string }).role = (token.role as string) || "CUSTOMER";
        (session.user as { tokenVersion?: number }).tokenVersion =
          (token.tokenVersion as number) ?? 0;
      }
      return session;
    },
  },
  providers: [], // Configured with full db in src/lib/auth.ts
};
