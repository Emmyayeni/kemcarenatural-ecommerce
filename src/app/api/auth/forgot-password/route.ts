import { forgotPasswordSchema } from "@/lib/validations/auth";
import { requestPasswordReset } from "@/services/auth.service";
import {
  checkRateLimit,
  getClientIpFromHeaders,
} from "@/lib/security/rate-limit";

const GENERIC_SUCCESS =
  "If an account exists for that email address, we have sent password reset instructions.";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message || "Please enter a valid email address." },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase().trim();
  const ip = getClientIpFromHeaders(request.headers);

  const [ipLimit, emailLimit] = await Promise.all([
    checkRateLimit(`forgot-pw:ip:${ip}`, 10, 15 * 60 * 1000),
    checkRateLimit(`forgot-pw:email:${email}`, 3, 15 * 60 * 1000),
  ]);

  if (!ipLimit.allowed || !emailLimit.allowed) {
    return Response.json(
      {
        error:
          "Too many password reset requests. Please wait a few minutes and try again.",
      },
      { status: 429 }
    );
  }

  await requestPasswordReset(email);
  return Response.json({ ok: true, message: GENERIC_SUCCESS });
}
