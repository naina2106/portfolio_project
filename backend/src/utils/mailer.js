const nodemailer = require('nodemailer');
const config = require('../config/env');

let transporter = null;

function getTransporter() {
  if (!config.smtp.host || !config.smtp.user || !config.smtp.pass) {
    return null;
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.secure,
      auth: {
        user: config.smtp.user,
        pass: config.smtp.pass,
      },
    });
  }
  return transporter;
}

async function sendContactEmail({ name, email, subject, message }) {
  const client = getTransporter();
  if (!client) {
    return { sent: false, reason: 'SMTP not configured; message saved to database.' };
  }

  try {
    await client.sendMail({
      from: `"Portfolio CMS" <${config.smtp.user}>`,
      to: config.smtp.notifyEmail,
      replyTo: email,
      subject: `[Portfolio Contact] ${subject || 'New inquiry'} — ${name}`,
      text: `From: ${name} <${email}>\nSubject: ${subject || 'N/A'}\n\n${message}`,
      html: `
        <div style="font-family: sans-serif; line-height: 1.6; color: #111827;">
          <h2 style="margin-bottom: 8px;">New Portfolio Contact Message</h2>
          <p><strong>Name:</strong> ${escapeHtml(name)}</p>
          <p><strong>Email:</strong> ${escapeHtml(email)}</p>
          <p><strong>Subject:</strong> ${escapeHtml(subject || 'N/A')}</p>
          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 16px 0;" />
          <p style="white-space: pre-wrap;">${escapeHtml(message)}</p>
        </div>
      `,
    });
    return { sent: true };
  } catch (err) {
    console.warn('Email dispatch failed:', err.message);
    return { sent: false, reason: err.message };
  }
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

module.exports = { sendContactEmail };
