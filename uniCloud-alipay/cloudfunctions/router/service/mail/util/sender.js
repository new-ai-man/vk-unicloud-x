'use strict';

const nodemailer = require('nodemailer');

function createTransport(account) {
  return nodemailer.createTransport({
    host: account.smtp.host,
    port: account.smtp.port,
    secure: account.smtp.secure !== false,
    auth: {
      user: account.auth_user,
      pass: account.password,
    },
    connectionTimeout: 20000,
    greetingTimeout: 20000,
    socketTimeout: 60000,
  });
}

/**
 * 测试 SMTP 登录
 */
async function testSmtp(account) {
  const started = Date.now();
  const transport = createTransport(account);
  try {
    await transport.verify();
    return { ok: true, ms: Date.now() - started };
  } catch (err) {
    return {
      ok: false,
      ms: Date.now() - started,
      error: err && err.message ? err.message : String(err),
    };
  } finally {
    transport.close();
  }
}

function formatFrom(account) {
  if (!account.name) return account.email;
  const name = String(account.name).replace(/"/g, '').replace(/[\r\n]+/g, ' ').trim();
  return name ? `"${name}" <${account.email}>` : account.email;
}

/**
 * 发送回复
 */
async function sendReply({ account, original, to, cc, subject, text, html }) {
  const transport = createTransport(account);
  const references = [...(original.references || [])];
  if (original.message_id && !references.includes(original.message_id)) {
    references.push(original.message_id);
  }
  try {
    const info = await transport.sendMail({
      from: formatFrom(account),
      to,
      cc: cc && cc.length ? cc : undefined,
      subject,
      text,
      html: html || undefined,
      inReplyTo: original.message_id || undefined,
      references: references.length ? references : undefined,
    });
    return {
      ok: true,
      messageId: info.messageId,
      accepted: info.accepted || [],
      rejected: info.rejected || [],
      response: info.response || '',
    };
  } finally {
    transport.close();
  }
}

module.exports = {
  testSmtp,
  sendReply,
};
