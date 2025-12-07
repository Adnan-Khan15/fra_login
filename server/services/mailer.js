// services/mailer.js
const nodemailer = require('nodemailer');

async function createTransporter() {
  if (process.env.EMAIL_HOST && process.env.EMAIL_USER) {
    return nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT || '587'),
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }

  // Ethereal for development/testing
  const testAccount = await nodemailer.createTestAccount();
  return nodemailer.createTransport({
    host: testAccount.smtp.host,
    port: testAccount.smtp.port,
    secure: testAccount.smtp.secure,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass,
    },
  });
}

async function sendMail({ to, subject, html, text }) {
  const transporter = await createTransporter();
  const info = await transporter.sendMail({
    from: process.env.EMAIL_FROM || '"Auth Demo" <no-reply@example.com>',
    to,
    subject,
    text,
    html,
  });

  if (nodemailer.getTestMessageUrl(info)) {
    console.log('Preview email URL:', nodemailer.getTestMessageUrl(info));
  }

  return info;
}

module.exports = { sendMail };
