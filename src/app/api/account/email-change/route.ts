import { getCurrentUser } from "@/lib/permissions";
import { emailChangeRequestSchema } from "@/lib/validations/auth";
import { AuthServiceError, requestEmailChange } from "@/services/auth.service";
import { checkRateLimit } from "@/lib/security/rate-limit";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Authentication required." }, { status: 401 });
  }

  const limit = await checkRateLimit(
    `email-change:user:${user.id}`,
    3,
    30 * 60 * 1000
  );
  if (!limit.allowed) {
    return Response.json(
      { error: "Too many email change requests. Please try again later." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = emailChangeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message || "Invalid email change details." },
      { status: 400 }
    );
  }

  try {
    const result = await requestEmailChange({
      userId: user.id,
      currentPassword: parsed.data.currentPassword,
      newEmail: parsed.data.newEmail,
    });

    if (!result.emailAccepted) {
      return Response.json(
        {
          error:
            "We could not send the confirmation email right now. Please try again shortly.",
        },
        { status: 503 }
      );
    }

    return Response.json({
      ok: true,
      message: `A confirmation link has been sent to ${result.targetEmail}. Your current email remains active until confirmed.`,
    });
  } catch (err) {
    if (err instanceof AuthServiceError) {
      return Response.json({ error: err.message }, { status: 400 });
    }
    return Response.json(
      { error: "Unable to process email change right now." },
      { status: 500 }
    );
  }
}
