/**
 * emailService.js — Production Gmail SMTP via Nodemailer
 *
 * Configuration (set in server/.env):
 *   EMAIL_USER=your.gmail@gmail.com        ← Gmail address to send from
 *   EMAIL_PASS=abcdefghijklmnop            ← 16-char Gmail App Password
 *   EMAIL_FROM="MediAssist AI <your.gmail@gmail.com>"
 *
 * How to get Gmail App Password:
 *   Google Account → Security → 2-Step Verification → App Passwords → Generate
 *
 * Note: Regular Gmail password will NOT work — you must use an App Password.
 */

const nodemailer = require("nodemailer");

/* ── Singleton transporter ──────────────────────────────────────── */
let transporter = null;

/**
 * Reset transporter (call after env vars change, e.g. in tests).
 */
function resetTransporter() { transporter = null; }

function getTransporter() {
  if (transporter) return transporter;

  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  // Detect unfilled placeholder values
  if (!user || user.includes("your.gmail") || user.trim() === "") {
    throw new Error(
      "EMAIL_USER is not configured.\n" +
      "Open server/.env and set: EMAIL_USER=youremail@gmail.com"
    );
  }
  if (!pass || pass.includes("your-16-char") || pass.trim() === "") {
    throw new Error(
      "EMAIL_PASS is not configured.\n" +
      "Open server/.env and set: EMAIL_PASS=your16charapppassword\n" +
      "Get one from: Google Account → Security → 2-Step Verification → App Passwords"
    );
  }

  // ⚠️  Do NOT mix `service: 'gmail'` with explicit host/port — they conflict.
  //     Use explicit SMTP settings only.
  transporter = nodemailer.createTransport({
    host:   "smtp.gmail.com",
    port:   587,
    secure: false,          // STARTTLS on port 587 (NOT SSL on 465)
    auth: { user, pass },
    tls: {
      rejectUnauthorized: true,
      minVersion: "TLSv1.2",
    },
    connectionTimeout: 10000,  // 10s connection timeout
    greetingTimeout:   10000,
    socketTimeout:     15000,
  });

  return transporter;
}

/* ── Professional branded HTML email template ───────────────────── */
function buildOtpEmailHtml(name, otp, expiryMinutes = 10) {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Verify Your MediAssist AI Account</title>
</head>
<body style="margin:0;padding:0;background-color:#030711;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
    style="background-color:#030711;padding:40px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
          style="max-width:560px;">

          <!-- Logo -->
          <tr>
            <td align="center" style="padding-bottom:32px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="background:linear-gradient(135deg,#06b6d4,#3b82f6);border-radius:16px;width:48px;height:48px;text-align:center;vertical-align:middle;padding:12px;">
                    <span style="font-size:24px;">💊</span>
                  </td>
                  <td style="padding-left:14px;vertical-align:middle;">
                    <p style="margin:0;font-size:20px;font-weight:900;color:#f1f5f9;letter-spacing:-0.3px;">MediAssist AI</p>
                    <p style="margin:0;font-size:12px;font-weight:600;color:#06b6d4;">Smart Healthcare Platform</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Card -->
          <tr>
            <td style="background:#090e1e;border:1px solid rgba(6,182,212,0.18);border-radius:24px;padding:40px 36px;box-shadow:0 32px 80px rgba(0,0,0,0.5);">

              <p style="margin:0 0 8px;font-size:24px;font-weight:900;color:#f1f5f9;text-align:center;">
                Verify Your Email
              </p>
              <p style="margin:0 0 28px;font-size:15px;color:#94a3b8;text-align:center;line-height:1.6;">
                Hi <strong style="color:#e2e8f0;">${name}</strong>, welcome to MediAssist AI!<br/>
                Use the code below to verify your email address.
              </p>

              <!-- OTP Box -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:28px;">
                <tr>
                  <td align="center">
                    <div style="background:linear-gradient(135deg,rgba(6,182,212,0.1),rgba(59,130,246,0.08));border:2px solid rgba(6,182,212,0.35);border-radius:16px;padding:28px 24px;display:inline-block;">
                      <p style="margin:0 0 6px;font-size:12px;font-weight:600;color:#64748b;letter-spacing:1.5px;text-transform:uppercase;">
                        Your Verification Code
                      </p>
                      <p style="margin:0;font-size:44px;font-weight:900;letter-spacing:12px;color:#06b6d4;font-family:'Courier New',monospace;">
                        ${otp}
                      </p>
                      <p style="margin:10px 0 0;font-size:12px;color:#475569;">
                        Expires in <strong style="color:#f97316;">${expiryMinutes} minutes</strong>
                      </p>
                    </div>
                  </td>
                </tr>
              </table>

              <!-- Divider -->
              <div style="height:1px;background:rgba(255,255,255,0.06);margin:0 0 24px;"></div>

              <!-- Steps -->
              <p style="margin:0 0 14px;font-size:14px;font-weight:700;color:#cbd5e1;">How to verify:</p>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:24px;">
                <tr><td style="padding:6px 0;">
                  <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
                    <td style="background:linear-gradient(135deg,#06b6d4,#3b82f6);color:white;font-weight:900;font-size:11px;width:22px;height:22px;border-radius:50%;text-align:center;vertical-align:middle;">1</td>
                    <td style="padding-left:10px;font-size:14px;color:#94a3b8;vertical-align:middle;">Go back to the MediAssist AI app</td>
                  </tr></table>
                </td></tr>
                <tr><td style="padding:6px 0;">
                  <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
                    <td style="background:linear-gradient(135deg,#06b6d4,#3b82f6);color:white;font-weight:900;font-size:11px;width:22px;height:22px;border-radius:50%;text-align:center;vertical-align:middle;">2</td>
                    <td style="padding-left:10px;font-size:14px;color:#94a3b8;vertical-align:middle;">Enter the 6-digit code above</td>
                  </tr></table>
                </td></tr>
                <tr><td style="padding:6px 0;">
                  <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
                    <td style="background:linear-gradient(135deg,#06b6d4,#3b82f6);color:white;font-weight:900;font-size:11px;width:22px;height:22px;border-radius:50%;text-align:center;vertical-align:middle;">3</td>
                    <td style="padding-left:10px;font-size:14px;color:#94a3b8;vertical-align:middle;">Your account will be activated instantly</td>
                  </tr></table>
                </td></tr>
              </table>

              <!-- Security Notice -->
              <div style="background:rgba(239,68,68,0.06);border:1px solid rgba(239,68,68,0.18);border-radius:12px;padding:14px 16px;margin-bottom:24px;">
                <p style="margin:0;font-size:12px;color:#fca5a5;line-height:1.6;">
                  🔒 <strong>Security notice:</strong> MediAssist AI will never ask for your OTP via phone, chat, or email.
                  Do not share this code with anyone. This code is valid for <strong>${expiryMinutes} minutes only</strong> and can only be used once.
                </p>
              </div>

              <p style="margin:0;font-size:12px;color:#475569;text-align:center;line-height:1.6;">
                Didn't create a MediAssist AI account? Simply ignore this email.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding-top:28px;text-align:center;">
              <p style="margin:0 0 6px;font-size:12px;color:#334155;">
                &copy; ${new Date().getFullYear()} MediAssist AI &bull; AI-Powered Healthcare Platform
              </p>
              <p style="margin:0;font-size:11px;color:#1e293b;">
                This is an automated message. Please do not reply to this email.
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

/* ── Public API ─────────────────────────────────────────────────── */

/**
 * Send OTP verification email via Gmail SMTP.
 * @param {string} email  Recipient email
 * @param {string} name   Recipient name
 * @param {string} otp    6-digit OTP (plaintext — used here only, NEVER stored)
 * @returns {Promise<{ success: boolean, error?: string }>}
 */
async function sendOtpEmail(email, name, otp) {
  try {
    const transport = getTransporter();

    const fromAddress = process.env.EMAIL_FROM ||
      `"MediAssist AI" <${process.env.EMAIL_USER}>`;

    const info = await transport.sendMail({
      from:    fromAddress,
      to:      email,
      subject: "🔐 Your MediAssist AI Verification Code",
      text:    [
        `Hi ${name},`,
        ``,
        `Your MediAssist AI verification code is: ${otp}`,
        ``,
        `This code expires in 10 minutes. Do not share it with anyone.`,
        ``,
        `If you didn't create this account, please ignore this email.`,
        ``,
        `— MediAssist AI Team`,
      ].join("\n"),
      html: buildOtpEmailHtml(name, otp, 10),
    });

    console.log(`✅ OTP email sent to ${email} — Message ID: ${info.messageId}`);
    return { success: true };

  } catch (err) {
    console.error("❌ Email send error:", err.message);

    // Friendly error hints for common Gmail SMTP failures
    if (err.message.includes("Invalid login") || err.message.includes("Username and Password")) {
      console.error(
        "💡 Gmail auth failed. Make sure:\n" +
        "   1. EMAIL_USER is your full Gmail address\n" +
        "   2. EMAIL_PASS is a 16-char App Password (NOT your regular password)\n" +
        "   3. 2-Step Verification is enabled on your Google Account\n" +
        "   Get App Password: Google Account → Security → 2-Step Verification → App Passwords"
      );
    }

    return { success: false, error: err.message };
  }
}

/**
 * Verify SMTP connectivity on server startup.
 * Logs a clear success/fail message but does NOT crash the server.
 */
async function verifyEmailConfig() {
  try {
    const transport = getTransporter();
    await transport.verify();
    console.log(`✅ Gmail SMTP ready — sending as ${process.env.EMAIL_USER}`);
  } catch (err) {
    console.error("⚠️  Gmail SMTP verification failed:", err.message);
    console.error(
      "   OTP emails will NOT be delivered until this is fixed.\n" +
      "   Set EMAIL_USER and EMAIL_PASS in server/.env\n" +
      "   App Password guide: https://support.google.com/accounts/answer/185833"
    );
  }
}

/**
 * Send password reset OTP email via Gmail SMTP.
 * @param {string} email  Recipient email
 * @param {string} name   Recipient's name
 * @param {string} otp    6-digit OTP plaintext (hashed version stored in DB)
 */
async function sendPasswordResetEmail(email, name, otp) {
  try {
    const transport = getTransporter();
    const fromAddress = process.env.EMAIL_FROM ||
      `"MediAssist AI" <${process.env.EMAIL_USER}>`;

    const html = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/>
<title>Reset Your MediAssist AI Password</title></head>
<body style="margin:0;padding:0;background-color:#030711;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
    style="background-color:#030711;padding:40px 16px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
        style="max-width:560px;">

        <!-- Logo -->
        <tr><td align="center" style="padding-bottom:32px;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
            <td style="background:linear-gradient(135deg,#ef4444,#f97316);border-radius:16px;width:48px;height:48px;text-align:center;vertical-align:middle;padding:12px;">
              <span style="font-size:24px;">&#128273;</span>
            </td>
            <td style="padding-left:14px;vertical-align:middle;">
              <p style="margin:0;font-size:20px;font-weight:900;color:#f1f5f9;letter-spacing:-0.3px;">MediAssist AI</p>
              <p style="margin:0;font-size:12px;font-weight:600;color:#ef4444;">Password Reset</p>
            </td>
          </tr></table>
        </td></tr>

        <!-- Card -->
        <tr><td style="background:#090e1e;border:1px solid rgba(239,68,68,0.2);border-radius:24px;padding:40px 36px;box-shadow:0 32px 80px rgba(0,0,0,0.5);">

          <p style="margin:0 0 8px;font-size:24px;font-weight:900;color:#f1f5f9;text-align:center;">Reset Your Password</p>
          <p style="margin:0 0 28px;font-size:15px;color:#94a3b8;text-align:center;line-height:1.6;">
            Hi <strong style="color:#e2e8f0;">${name}</strong>,<br/>
            Use the code below to reset your MediAssist AI password.
          </p>

          <!-- OTP Box -->
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:28px;">
            <tr><td align="center">
              <div style="background:linear-gradient(135deg,rgba(239,68,68,0.1),rgba(249,115,22,0.08));border:2px solid rgba(239,68,68,0.35);border-radius:16px;padding:28px 24px;display:inline-block;">
                <p style="margin:0 0 6px;font-size:12px;font-weight:600;color:#64748b;letter-spacing:1.5px;text-transform:uppercase;">Password Reset Code</p>
                <p style="margin:0;font-size:44px;font-weight:900;letter-spacing:12px;color:#ef4444;font-family:'Courier New',monospace;">${otp}</p>
                <p style="margin:10px 0 0;font-size:12px;color:#475569;">Expires in <strong style="color:#f97316;">10 minutes</strong></p>
              </div>
            </td></tr>
          </table>

          <div style="height:1px;background:rgba(255,255,255,0.06);margin:0 0 24px;"></div>

          <!-- Security Notice -->
          <div style="background:rgba(239,68,68,0.06);border:1px solid rgba(239,68,68,0.18);border-radius:12px;padding:14px 16px;margin-bottom:24px;">
            <p style="margin:0;font-size:12px;color:#fca5a5;line-height:1.6;">
              &#128274; <strong>Security notice:</strong> If you did not request a password reset, please ignore this email.
              Your account is safe. Do <strong>not</strong> share this code with anyone.
              This code expires in <strong>10 minutes</strong> and can only be used once.
            </p>
          </div>

          <p style="margin:0;font-size:12px;color:#475569;text-align:center;line-height:1.6;">
            Do not share this code with anyone, including MediAssist AI support.
          </p>
        </td></tr>

        <!-- Footer -->
        <tr><td style="padding-top:28px;text-align:center;">
          <p style="margin:0 0 6px;font-size:12px;color:#334155;">
            &copy; ${new Date().getFullYear()} MediAssist AI &bull; AI-Powered Healthcare Platform
          </p>
          <p style="margin:0;font-size:11px;color:#1e293b;">This is an automated message. Please do not reply.</p>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;

    const info = await transport.sendMail({
      from:    fromAddress,
      to:      email,
      subject: "\uD83D\uDD11 MediAssist AI \u2014 Password Reset Code",
      text: [
        `Hi ${name},`,
        ``,
        `Your MediAssist AI password reset code is: ${otp}`,
        ``,
        `This code expires in 10 minutes. Do not share it with anyone.`,
        ``,
        `If you did not request a password reset, please ignore this email.`,
        ``,
        `\u2014 MediAssist AI Team`,
      ].join("\n"),
      html,
    });

    console.log(`\u2705 Password reset email sent to ${email} \u2014 Message ID: ${info.messageId}`);
    return { success: true };

  } catch (err) {
    console.error("\u274C Password reset email error:", err.message);
    return { success: false, error: err.message };
  }
}

module.exports = { sendOtpEmail, sendPasswordResetEmail, verifyEmailConfig };
