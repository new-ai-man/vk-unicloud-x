'use strict';

const crypto = require('node:crypto');

const ALGORITHM = 'aes-256-gcm';
const VERSION = 'v1';

function keyFrom(secret) {
  const value = String(secret || '');
  if (value.length < 16) {
    throw new Error('未配置 mail.cryptoKey（至少 16 位），请在 uni-config-center 的 mail/config.json 中配置');
  }
  return crypto.createHash('sha256').update(value).digest();
}

/**
 * 加密授权码
 * @param {String} plain 明文
 * @param {String} secret 配置里的 cryptoKey
 * @returns {String} v1:iv:tag:cipher
 */
function encrypt(plain, secret) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGORITHM, keyFrom(secret), iv);
  const encrypted = Buffer.concat([cipher.update(String(plain), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [VERSION, iv.toString('base64'), tag.toString('base64'), encrypted.toString('base64')].join(':');
}

/**
 * 解密授权码
 * @param {String} payload encrypt 的返回值
 * @param {String} secret 配置里的 cryptoKey
 * @returns {String} 明文
 */
function decrypt(payload, secret) {
  const parts = String(payload || '').split(':');
  if (parts.length !== 4 || parts[0] !== VERSION) {
    throw new Error('授权码密文格式不正确，请重新填写授权码');
  }
  const iv = Buffer.from(parts[1], 'base64');
  const tag = Buffer.from(parts[2], 'base64');
  const data = Buffer.from(parts[3], 'base64');
  const decipher = crypto.createDecipheriv(ALGORITHM, keyFrom(secret), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
}

module.exports = {
  encrypt,
  decrypt,
};
