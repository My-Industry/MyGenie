import nodemailer from "nodemailer";

/** Without SMTP settings, development prints the mail to the server log instead of sending it. */
export const canSendMail = () =>
  Boolean(process.env.SMTP_USER && process.env.SMTP_PASS) || process.env.NODE_ENV !== "production";

export async function sendMail(to: string, subject: string, text: string): Promise<void> {
  const { SMTP_USER: user, SMTP_PASS: pass, SMTP_HOST, SMTP_PORT, MAIL_FROM } = process.env;
  if (!user || !pass) {
    console.log(`[mail not sent: SMTP is not set up]\nTo: ${to}\nSubject: ${subject}\n\n${text}`);
    return;
  }
  const port = Number(SMTP_PORT || 465);
  const transport = nodemailer.createTransport({
    host: SMTP_HOST || "smtp.gmail.com",
    port,
    secure: port === 465,
    auth: { user, pass },
  });
  await transport.sendMail({ from: MAIL_FROM || `MyGenie <${user}>`, to, subject, text });
}
