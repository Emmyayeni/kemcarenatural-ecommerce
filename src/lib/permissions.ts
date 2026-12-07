import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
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

  const sessionTokenVersion =
    (session.user as { tokenVersion?: number }).tokenVersion ?? 0;

  try {
    const [dbUser] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        image: users.image,
        role: users.role,
        status: users.status,
        tokenVersion: users.tokenVersion,
      })
      .from(users)
      .where(eq(users.id, session.user.id))
      .limit(1);

    if (
      !dbUser ||
      dbUser.status !== "ACTIVE" ||
      dbUser.tokenVersion !== sessionTokenVersion
    ) {
      return null;
    }

    return {
      id: dbUser.id,
      name: dbUser.name,
      email: dbUser.email,
      image: dbUser.image,
      role: dbUser.role,
    };
  } catch {
    console.error("Failed to revalidate the current user against the database.");
    return null;
  }
}

/**
 * Requires an authenticated user, otherwise redirects to /login
 */
export async function requireAuth(callbackUrl = "/profile"): Promise<SessionUser> {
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
