"use server";

import { signIn, signOut } from "@/lib/auth";
import { AuthError } from "next-auth";
import {
  registerCustomer,
  changeUserPassword,
  updateEmailPreferences,
  AuthServiceError,
} from "@/services/auth.service";
import { getCurrentUser } from "@/lib/permissions";
import { isSafeRedirect } from "@/lib/security/tokens";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function loginAction(
  _prevState: { error?: string; needsVerification?: boolean; email?: string } | null,
  formData: FormData
) {
  const email = ((formData.get("email") as string) || "").trim();
  const password = (formData.get("password") as string) || "";
  const callbackUrl = (formData.get("callbackUrl") as string) || "";

  try {
    await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      const errorCode = (error as AuthError & { code?: string }).code;
      if (errorCode === "EMAIL_NOT_VERIFIED") {
        return {
          error:
            "Please verify your email address before signing in. Check your inbox or request a new verification link.",
          needsVerification: true,
          email,
        };
      }
      switch (error.type) {
        case "CredentialsSignin":
          return { error: "Invalid email or password." };
        default:
          return { error: "Authentication failed. Please try again." };
      }
    }
    throw error;
  }

  if (isSafeRedirect(callbackUrl)) {
    redirect(callbackUrl);
  }
  redirect("/profile");
}

export async function registerAction(
  _prevState: { error?: string } | null,
  formData: FormData
) {
  const name = (formData.get("name") as string) || "";
  const email = ((formData.get("email") as string) || "").trim().toLowerCase();
  const phone = (formData.get("phone") as string) || "";
  const password = (formData.get("password") as string) || "";

  let emailAccepted = false;
  try {
    const created = await registerCustomer({
      name,
      email,
      phone,
      password,
    });
    emailAccepted = created.emailAccepted;
  } catch (error) {
    if (error instanceof AuthServiceError) {
      return { error: error.message };
    }
    throw error;
  }

  redirect(
    `/verify-email/pending?email=${encodeURIComponent(email)}&sent=${emailAccepted ? "1" : "0"}`
  );
}

export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}

export async function changePasswordAction(
  _prevState: { error?: string; success?: string } | null,
  formData: FormData
): Promise<{ error?: string; success?: string }> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "You must be signed in to change your password." };
  }

  const currentPassword = (formData.get("currentPassword") as string) || "";
  const newPassword = (formData.get("newPassword") as string) || "";
  const confirmPassword = (formData.get("confirmPassword") as string) || "";

  try {
    await changeUserPassword({
      userId: user.id,
      currentPassword,
      newPassword,
      confirmPassword,
    });
    return {
      success:
        "Your password has been updated and a confirmation email has been sent.",
    };
  } catch (error) {
    if (error instanceof AuthServiceError) {
      return { error: error.message };
    }
    return { error: "Failed to update password. Please try again." };
  }
}

export async function updateEmailPreferencesAction(
  _prevState: { error?: string; success?: string } | null,
  formData: FormData
): Promise<{ error?: string; success?: string }> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "You must be signed in to update preferences." };
  }

  try {
    await updateEmailPreferences(user.id, {
      securityAlerts: formData.get("securityAlerts") === "on",
      accountUpdates: formData.get("accountUpdates") === "on",
      marketingEmails: formData.get("marketingEmails") === "on",
    });
    revalidatePath("/profile/settings");
    return { success: "Email notification preferences saved." };
  } catch {
    return { error: "Unable to save preferences right now. Please try again." };
  }
}
