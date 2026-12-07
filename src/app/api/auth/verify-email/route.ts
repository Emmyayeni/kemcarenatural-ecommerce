import { z } from "zod";
import { verifyEmailByToken } from "@/services/auth.service";

const verifySchema = z.object({
  token: z.string().min(10, "Missing or invalid verification token."),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = verifySchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message || "Invalid verification token." },
      { status: 400 }
    );
  }

  const result = await verifyEmailByToken(parsed.data.token);
  if (!result.ok) {
    const status = result.reason === "EXPIRED" ? 410 : 400;
    return Response.json(
      { ok: false, reason: result.reason, error: result.message },
      { status }
    );
  }

  return Response.json({ ok: true, email: result.email });
}
