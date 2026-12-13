
import nodemailer from 'nodemailer';

export default async function sendEmail({ to, subject, text }) {
  // 1. HTTPS API (Brevo): works on the free Render plan too
  if (process.env.BREVO_API_KEY) {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': process.env.BREVO_API_KEY,
        'Content-Type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({
        sender: {
          name: 'Mohalla Services',
          email: process.env.EMAIL_FROM_ADDRESS,
        },
        to: [{ email: to }],
        subject,
        textContent: text,
      }),
    });

    if (!res.ok) throw new Error(`Brevo error ${res.status}`);
    return;
  }

  // 2. No email settings: print the link in the logs instead
  if (!process.env.EMAIL_HOST) {
    console.log(`[DEV EMAIL] To: ${to} | ${subject} | ${text}`);
    return;
  }

  // 3. SMTP (local), 10 second ke timeout ke saath
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT) || 587,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 10000,
  });

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject,
    text,
  });
}
