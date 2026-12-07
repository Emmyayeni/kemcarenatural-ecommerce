import { resendVerificationSchema } from "@/lib/validations/auth";
import { resendVerificationEmail } from "@/services/auth.service";
import {
  checkRateLimit,
  getClientIpFromHeaders,
} from "@/lib/security/rate-limit";

const GENERIC_SUCCESS =
  "If an unverified account exists for that email address, a new verification link has been sent.";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = resendVerificationSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message || "Please enter a valid email address." },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase().trim();
  const ip = getClientIpFromHeaders(request.headers);

  const [ipLimit, emailLimit] = await Promise.all([
    checkRateLimit(`resend-verify:ip:${ip}`, 10, 15 * 60 * 1000),
    checkRateLimit(`resend-verify:email:${email}`, 3, 15 * 60 * 1000),
  ]);

  if (!ipLimit.allowed || !emailLimit.allowed) {
    return Response.json(
      {
        error:
          "Too many verification requests. Please wait a few minutes before trying again.",
      },
      { status: 429 }
    );
  }

  const result = await resendVerificationEmail(email);
  if (!result.emailAccepted) {
    return Response.json(
      {
        error:
          "We could not dispatch the verification email right now. Please try again shortly.",
      },
      { status: 503 }
    );
  }

  return Response.json({ ok: true, message: GENERIC_SUCCESS });
}
