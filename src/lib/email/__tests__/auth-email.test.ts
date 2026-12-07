import assert from "node:assert/strict";
import {
  generateSecureToken,
  hashToken,
  isSafeRedirect,
  TOKEN_TTL_MS,
} from "@/lib/security/tokens";
import {
  renderEmailChangeEmail,
  renderPasswordChangedEmail,
  renderPasswordResetEmail,
  renderSecurityNotificationEmail,
  renderVerificationEmail,
  renderWelcomeEmail,
} from "@/lib/email/templates";
import {
  emailChangeRequestSchema,
  forgotPasswordSchema,
  resendVerificationSchema,
  resetPasswordSchema,
} from "@/lib/validations/auth";

function runTests() {
  // 1. Token generation & hashing
  const t1 = generateSecureToken();
  const t2 = generateSecureToken();
  assert.notEqual(t1, t2, "Generated tokens must be unique");
  assert.ok(t1.length >= 32, "Token must have sufficient length");
  assert.equal(hashToken(t1), hashToken(t1), "Token hash must be deterministic");
  assert.notEqual(hashToken(t1), t1, "Token hash must not equal raw token");

  // 2. Token TTLs (password reset between 15-30 min)
  assert.ok(
    TOKEN_TTL_MS.PASSWORD_RESET >= 15 * 60 * 1000 &&
      TOKEN_TTL_MS.PASSWORD_RESET <= 30 * 60 * 1000,
    "Password reset TTL must be 15-30 minutes"
  );

  // 3. Safe redirect validation
  assert.equal(isSafeRedirect("/profile"), true);
  assert.equal(isSafeRedirect("/admin/products"), true);
  assert.equal(isSafeRedirect("//evil.com"), false);
  assert.equal(isSafeRedirect("https://evil.com"), false);
  assert.equal(isSafeRedirect(""), false);

  // 4. Validation schemas
  assert.equal(forgotPasswordSchema.safeParse({ email: "bad" }).success, false);
  assert.equal(
    forgotPasswordSchema.safeParse({ email: "user@example.com" }).success,
    true
  );
  assert.equal(
    resendVerificationSchema.safeParse({ email: "user@example.com" }).success,
    true
  );
  assert.equal(
    resetPasswordSchema.safeParse({
      token: "valid-token-123456",
      password: "Password1",
      confirmPassword: "Password2",
    }).success,
    false
  );
  assert.equal(
    resetPasswordSchema.safeParse({
      token: "valid-token-123456",
      password: "Password1",
      confirmPassword: "Password1",
    }).success,
    true
  );
  assert.equal(
    emailChangeRequestSchema.safeParse({
      newEmail: "new@example.com",
      currentPassword: "Secret123",
    }).success,
    true
  );

  // 5. Email templates & HTML escaping
  const verify = renderVerificationEmail({
    name: "<script>Amaka</script>",
    verifyUrl: "https://kemcare.test/verify-email?token=abc",
  });
  assert.ok(!verify.html.includes("<script>"), "HTML must escape user input");
  assert.ok(verify.html.includes("Verify Email Address"));
  assert.ok(verify.text.includes("https://kemcare.test/verify-email?token=abc"));

  const welcome = renderWelcomeEmail({ name: "Amaka" });
  assert.ok(welcome.html.includes("Welcome to Kemcare Natural"));

  const reset = renderPasswordResetEmail({
    name: "Amaka",
    resetUrl: "https://kemcare.test/reset-password?token=xyz",
    expiresInMinutes: 20,
  });
  assert.ok(reset.html.includes("20 minutes"));
  assert.ok(reset.html.includes("Reset Password"));

  const changed = renderPasswordChangedEmail({ name: "Amaka" });
  assert.ok(changed.html.includes("Your password has been updated"));

  const emailChange = renderEmailChangeEmail({
    name: "Amaka",
    newEmail: "amaka.new@example.com",
    confirmUrl: "https://kemcare.test/confirm-email-change?token=def",
  });
  assert.ok(emailChange.html.includes("amaka.new@example.com"));

  const sec = renderSecurityNotificationEmail({
    name: "Amaka",
    eventTitle: "Account email address changed",
    eventDetails: "Your email was updated.",
  });
  assert.ok(sec.subject.includes("Security alert:"));

  console.log("All auth-email unit assertions passed.");
}

runTests();
