import { getAppUrl } from "@/lib/security/tokens";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

interface EmailLayoutOptions {
  preheader: string;
  eyebrow: string;
  heading: string;
  bodyHtml: string;
  ctaLabel?: string;
  ctaUrl?: string;
  fallbackUrl?: string;
  securityNotice?: string;
}

function renderEmailLayout(options: EmailLayoutOptions): string {
  const appUrl = getAppUrl();
  const logoUrl = `${appUrl}/images/logo-badge-christmas.jpg`;
  const year = new Date().getFullYear();

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <title>${escapeHtml(options.heading)}</title>
</head>
<body style="margin:0;padding:0;background-color:#F8F7F2;color:#1B201C;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">
    ${escapeHtml(options.preheader)}
  </div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F8F7F2;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:580px;background-color:#FFFFFF;border:1px solid #E5E7DF;border-radius:16px;overflow:hidden;">
          <!-- Header -->
          <tr>
            <td style="background-color:#173D2A;padding:28px 32px;text-align:center;">
              <img src="${escapeHtml(logoUrl)}" alt="Kemcare Natural" width="52" height="52" style="display:block;margin:0 auto 12px auto;border-radius:50%;border:2px solid #B99B70;object-fit:cover;background-color:#FFFFFF;" />
              <p style="margin:0;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#B99B70;font-weight:600;">
                Kemcare Natural
              </p>
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td style="padding:36px 32px 28px 32px;">
              <p style="margin:0 0 8px 0;font-size:11px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:#173D2A;">
                ${escapeHtml(options.eyebrow)}
              </p>
              <h1 style="margin:0 0 20px 0;font-size:24px;line-height:1.3;font-weight:700;color:#1B201C;">
                ${escapeHtml(options.heading)}
              </h1>
              <div style="font-size:15px;line-height:1.65;color:#333A34;">
                ${options.bodyHtml}
              </div>

              ${
                options.ctaLabel && options.ctaUrl
                  ? `<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:28px 0 24px 0;">
                      <tr>
                        <td align="center" style="border-radius:9999px;background-color:#173D2A;">
                          <a href="${escapeHtml(options.ctaUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:14px 28px;font-size:14px;font-weight:600;color:#FFFFFF;text-decoration:none;border-radius:9999px;">
                            ${escapeHtml(options.ctaLabel)}
                          </a>
                        </td>
                      </tr>
                    </table>`
                  : ""
              }

              ${
                options.fallbackUrl
                  ? `<div style="margin:20px 0 0 0;padding:14px 16px;background-color:#F8F7F2;border:1px solid #E5E7DF;border-radius:10px;">
                      <p style="margin:0 0 6px 0;font-size:12px;color:#687067;">
                        If the button does not work, copy and paste this link into your browser:
                      </p>
                      <p style="margin:0;font-size:12px;line-height:1.5;word-break:break-all;color:#173D2A;">
                        <a href="${escapeHtml(options.fallbackUrl)}" style="color:#173D2A;text-decoration:underline;">${escapeHtml(options.fallbackUrl)}</a>
                      </p>
                    </div>`
                  : ""
              }

              ${
                options.securityNotice
                  ? `<div style="margin:24px 0 0 0;padding:14px 16px;background-color:#EDEFE5;border-left:3px solid #173D2A;border-radius:6px;">
                      <p style="margin:0;font-size:12px;line-height:1.55;color:#1B201C;">
                        ${escapeHtml(options.securityNotice)}
                      </p>
                    </div>`
                  : ""
              }
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:20px 32px 28px 32px;border-top:1px solid #E5E7DF;background-color:#F8F7F2;text-align:center;">
              <p style="margin:0 0 6px 0;font-size:12px;color:#687067;">
                Kemcare Natural Apothecary &bull; Pure Botanical Wellness
              </p>
              <p style="margin:0;font-size:11px;color:#687067;">
                &copy; ${year} Kemcare Natural. All rights reserved. &bull;
                <a href="${escapeHtml(appUrl)}" style="color:#173D2A;text-decoration:none;">Visit Store</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function renderVerificationEmail(params: {
  name: string;
  verifyUrl: string;
  expiresInHours?: number;
}) {
  const hours = params.expiresInHours ?? 24;
  const greetingName = params.name.trim() || "there";

  const subject = "Verify your Kemcare Natural email address";
  const html = renderEmailLayout({
    preheader: "Confirm your email address to activate your Kemcare Natural account.",
    eyebrow: "Account Verification",
    heading: "Verify your email address",
    bodyHtml: `
      <p style="margin:0 0 14px 0;">Hello ${escapeHtml(greetingName)},</p>
      <p style="margin:0 0 14px 0;">
        Welcome to <strong>Kemcare Natural</strong>. Before you sign in and explore our botanical apothecary, please confirm your email address by clicking the button below.
      </p>
      <p style="margin:0;">
        This verification link will expire in <strong>${hours} hours</strong>.
      </p>
    `,
    ctaLabel: "Verify Email Address",
    ctaUrl: params.verifyUrl,
    fallbackUrl: params.verifyUrl,
    securityNotice:
      "Security notice: If you did not create a Kemcare Natural account, you can safely ignore this email. Your address will not be activated without confirmation.",
  });

  const text = [
    `Hello ${greetingName},`,
    "",
    "Welcome to Kemcare Natural! Please verify your email address to activate your account.",
    "",
    `Verify your email: ${params.verifyUrl}`,
    "",
    `This link expires in ${hours} hours.`,
    "",
    "If you did not create a Kemcare Natural account, you can safely ignore this email.",
  ].join("\n");

  return { subject, html, text };
}

export function renderWelcomeEmail(params: { name: string; appUrl?: string }) {
  const greetingName = params.name.trim() || "there";
  const destination = params.appUrl || `${getAppUrl()}/shop`;

  const subject = "Welcome to Kemcare Natural — Your account is active";
  const html = renderEmailLayout({
    preheader: "Your email is verified and your Kemcare Natural account is ready.",
    eyebrow: "Account Activated",
    heading: "Welcome to Kemcare Natural",
    bodyHtml: `
      <p style="margin:0 0 14px 0;">Hello ${escapeHtml(greetingName)},</p>
      <p style="margin:0 0 14px 0;">
        Your email address has been verified and your <strong>Kemcare Natural</strong> account is now active.
      </p>
      <p style="margin:0;">
        You can now sign in to track your orders, manage saved delivery addresses, and discover single-origin botanical remedies crafted for daily balance.
      </p>
    `,
    ctaLabel: "Explore Kemcare Natural",
    ctaUrl: destination,
    fallbackUrl: destination,
  });

  const text = [
    `Hello ${greetingName},`,
    "",
    "Your email address has been verified and your Kemcare Natural account is now active.",
    "",
    `Access Kemcare Natural: ${destination}`,
  ].join("\n");

  return { subject, html, text };
}

export function renderPasswordResetEmail(params: {
  name: string;
  resetUrl: string;
  expiresInMinutes?: number;
}) {
  const minutes = params.expiresInMinutes ?? 20;
  const greetingName = params.name.trim() || "there";

  const subject = "Reset your Kemcare Natural password";
  const html = renderEmailLayout({
    preheader: `Use this link within ${minutes} minutes to reset your Kemcare Natural password.`,
    eyebrow: "Password Reset",
    heading: "Reset your password",
    bodyHtml: `
      <p style="margin:0 0 14px 0;">Hello ${escapeHtml(greetingName)},</p>
      <p style="margin:0 0 14px 0;">
        We received a request to reset the password for your Kemcare Natural account. Click the button below to choose a new password.
      </p>
      <p style="margin:0;">
        For your protection, this reset link expires in <strong>${minutes} minutes</strong> and can only be used once.
      </p>
    `,
    ctaLabel: "Reset Password",
    ctaUrl: params.resetUrl,
    fallbackUrl: params.resetUrl,
    securityNotice:
      "Security warning: If you did not request a password reset, please ignore this email. Your current password remains unchanged, and no one can access your account without this link.",
  });

  const text = [
    `Hello ${greetingName},`,
    "",
    "We received a request to reset your Kemcare Natural password.",
    "",
    `Reset password: ${params.resetUrl}`,
    "",
    `This link expires in ${minutes} minutes and can only be used once.`,
    "",
    "If you did not request a password reset, you can safely ignore this email.",
  ].join("\n");

  return { subject, html, text };
}

export function renderPasswordChangedEmail(params: {
  name: string;
  changedAt?: Date;
}) {
  const greetingName = params.name.trim() || "there";
  const timestamp = (params.changedAt ?? new Date()).toUTCString();
  const forgotUrl = `${getAppUrl()}/forgot-password`;

  const subject = "Your Kemcare Natural password was changed";
  const html = renderEmailLayout({
    preheader: "Confirmation that your Kemcare Natural account password was updated.",
    eyebrow: "Security Confirmation",
    heading: "Your password has been updated",
    bodyHtml: `
      <p style="margin:0 0 14px 0;">Hello ${escapeHtml(greetingName)},</p>
      <p style="margin:0 0 14px 0;">
        This is a confirmation that the password for your <strong>Kemcare Natural</strong> account was changed on <strong>${escapeHtml(timestamp)}</strong>.
      </p>
      <p style="margin:0;">
        Any older active sessions have been signed out for your protection.
      </p>
    `,
    ctaLabel: "Secure Account / Reset Password",
    ctaUrl: forgotUrl,
    securityNotice:
      "If you did not make this change, reset your password immediately and contact our support team.",
  });

  const text = [
    `Hello ${greetingName},`,
    "",
    `This is a confirmation that the password for your Kemcare Natural account was changed on ${timestamp}.`,
    "",
    `If you did not make this change, reset your password immediately at: ${forgotUrl}`,
  ].join("\n");

  return { subject, html, text };
}

export function renderEmailChangeEmail(params: {
  name: string;
  newEmail: string;
  confirmUrl: string;
  expiresInMinutes?: number;
}) {
  const minutes = params.expiresInMinutes ?? 30;
  const greetingName = params.name.trim() || "there";

  const subject = "Confirm your new Kemcare Natural email address";
  const html = renderEmailLayout({
    preheader: `Confirm changing your Kemcare Natural email address to ${params.newEmail}.`,
    eyebrow: "Email Change Verification",
    heading: "Confirm your new email address",
    bodyHtml: `
      <p style="margin:0 0 14px 0;">Hello ${escapeHtml(greetingName)},</p>
      <p style="margin:0 0 14px 0;">
        We received a request to update your Kemcare Natural account email address to <strong>${escapeHtml(params.newEmail)}</strong>.
      </p>
      <p style="margin:0;">
        Your current email address will remain active until you confirm this change. This link expires in <strong>${minutes} minutes</strong>.
      </p>
    `,
    ctaLabel: "Confirm New Email",
    ctaUrl: params.confirmUrl,
    fallbackUrl: params.confirmUrl,
    securityNotice:
      "Security notice: If you did not request this email change, ignore this message and consider updating your account password.",
  });

  const text = [
    `Hello ${greetingName},`,
    "",
    `Confirm changing your Kemcare Natural email address to ${params.newEmail}:`,
    params.confirmUrl,
    "",
    `This link expires in ${minutes} minutes.`,
  ].join("\n");

  return { subject, html, text };
}

export function renderSecurityNotificationEmail(params: {
  name: string;
  eventTitle: string;
  eventDetails: string;
  timestamp?: Date;
  actionLabel?: string;
  actionUrl?: string;
}) {
  const greetingName = params.name.trim() || "there";
  const when = (params.timestamp ?? new Date()).toUTCString();
  const actionUrl = params.actionUrl || `${getAppUrl()}/profile/settings`;

  const subject = `Security alert: ${params.eventTitle}`;
  const html = renderEmailLayout({
    preheader: `${params.eventTitle} — Kemcare Natural security notification.`,
    eyebrow: "Security Notification",
    heading: params.eventTitle,
    bodyHtml: `
      <p style="margin:0 0 14px 0;">Hello ${escapeHtml(greetingName)},</p>
      <p style="margin:0 0 14px 0;">
        ${escapeHtml(params.eventDetails)}
      </p>
      <p style="margin:0;font-size:13px;color:#687067;">
        Time: <strong>${escapeHtml(when)}</strong>
      </p>
    `,
    ctaLabel: params.actionLabel || "Review Security Settings",
    ctaUrl: actionUrl,
    securityNotice:
      "If you do not recognize this activity, please reset your password immediately and review your account settings.",
  });

  const text = [
    `Hello ${greetingName},`,
    "",
    params.eventTitle,
    params.eventDetails,
    `Time: ${when}`,
    "",
    `Review your account security: ${actionUrl}`,
  ].join("\n");

  return { subject, html, text };
}
