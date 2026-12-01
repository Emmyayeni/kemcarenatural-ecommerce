"use server";

import { signIn, signOut, auth } from "@/lib/auth";
import { AuthError } from "next-auth";
import {
  registerCustomer,
  changeUserPassword,
  AuthServiceError,
} from "@/services/auth.service";
import { redirect } from "next/navigation";

export async function loginAction(
  _prevState: { error?: string } | null,
  formData: FormData
) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const callbackUrl = (formData.get("callbackUrl") as string) || "";

  try {
    await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return { error: "Invalid email or password." };
        default:
          return { error: "Authentication failed. Please try again." };
      }
    }
    throw error;
  }

  // After signIn succeeds without throwing, redirect
  if (callbackUrl && callbackUrl.startsWith("/")) {
    redirect(callbackUrl);
  }
  redirect("/account");
}

export async function registerAction(
  _prevState: { error?: string } | null,
  formData: FormData
) {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const phone = formData.get("phone") as string;
  const password = formData.get("password") as string;

  try {
    await registerCustomer({
      name,
      email,
      phone,
      password,
    });

    await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
  } catch (error) {
    if (error instanceof AuthServiceError) {
      return { error: error.message };
    }
    if (error instanceof AuthError) {
      return { error: "Account created, please sign in manually." };
    }
    throw error;
  }

  redirect("/account");
}

export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}

export async function changePasswordAction(
  _prevState: { error?: string; success?: string } | null,
  formData: FormData
): Promise<{ error?: string; success?: string }> {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "You must be signed in to change your password." };
  }

  const currentPassword = (formData.get("currentPassword") as string) || "";
  const newPassword = (formData.get("newPassword") as string) || "";
  const confirmPassword = (formData.get("confirmPassword") as string) || "";

  try {
    await changeUserPassword({
      userId: session.user.id,
      currentPassword,
      newPassword,
      confirmPassword,
    });
    return { success: "Your password has been updated successfully." };
  } catch (error) {
    if (error instanceof AuthServiceError) {
      return { error: error.message };
    }
    return { error: "Failed to update password. Please try again." };
  }
}
