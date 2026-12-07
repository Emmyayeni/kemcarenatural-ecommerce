import { resetPasswordSchema } from "@/lib/validations/auth";
import { resetPasswordWithToken } from "@/services/auth.service";
import {
  checkRateLimit,
  getClientIpFromHeaders,
} from "@/lib/security/rate-limit";

export async function POST(request: Request) {
  const ip = getClientIpFromHeaders(request.headers);
  const ipLimit = await checkRateLimit(`reset-pw:ip:${ip}`, 10, 15 * 60 * 1000);
  if (!ipLimit.allowed) {
    return Response.json(
      { error: "Too many attempts. Please wait a few minutes before trying again." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = resetPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message || "Invalid reset details." },
      { status: 400 }
    );
  }

  const result = await resetPasswordWithToken({
    token: parsed.data.token,
    password: parsed.data.password,
  });

  if (!result.ok) {
    const status = result.reason === "EXPIRED" ? 410 : 400;
    return Response.json(
      { ok: false, reason: result.reason, error: result.message },
      { status }
    );
  }

  return Response.json({ ok: true });
}
