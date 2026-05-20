const nodemailer = require('nodemailer');

let transporter = null;
if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
}

async function sendEmail({ to, subject, html, text }) {
  if (!transporter) {
    console.log(`[email:skipped] to=${to} subject="${subject}" (no SMTP configured)`);
    return { skipped: true };
  }
  return transporter.sendMail({
    from: process.env.SMTP_FROM || 'ReWear <no-reply@rewear.io>',
    to,
    subject,
    text,
    html,
  });
}

module.exports = sendEmail;
