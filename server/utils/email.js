import nodemailer from 'nodemailer';

// EMAIL_HOST na ho to email nahi bhejte, terminal mein print karte hain (development ke liye)
export default async function sendEmail({ to, subject, text }) {
  if (!process.env.EMAIL_HOST) {
    console.log(`[DEV EMAIL] To: ${to} | ${subject} | ${text}`);
    return;
  }
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT) || 587,
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });
  await transporter.sendMail({ from: process.env.EMAIL_FROM, to, subject, text });
}
