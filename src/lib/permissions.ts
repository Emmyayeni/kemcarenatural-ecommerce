import { auth } from "./auth";
import { redirect } from "next/navigation";

export interface SessionUser {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role: "ADMIN" | "CUSTOMER";
}

/**
 * Retrieves the currently logged in user from session
 */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const session = await auth();
  if (!session?.user?.id) return null;

  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    image: session.user.image,
    role: ((session.user as { role?: string }).role as "ADMIN" | "CUSTOMER") || "CUSTOMER",
  };
}

/**
 * Requires an authenticated user, otherwise redirects to /login
 */
export async function requireAuth(callbackUrl = "/account"): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }
  return user;
}

/**
 * Requires an authenticated ADMIN user, otherwise redirects to /login or /
 */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?callbackUrl=/admin");
  }
  if (user.role !== "ADMIN") {
    redirect("/");
  }
  return user;
}

/**
 * Checks if current user is an Admin
 */
export async function isAdmin(): Promise<boolean> {
  const user = await getCurrentUser();
  return user?.role === "ADMIN";
}
