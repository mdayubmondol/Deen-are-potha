// Encrypts secrets (AI API keys) before they are stored in MongoDB — AES-256-GCM.
// The key comes from SETTINGS_SECRET, or JWT_SECRET when that isn't set.
// Changing that value makes previously saved keys unreadable (just save them again).
import crypto from 'node:crypto';

function key() {
  const secret = process.env.SETTINGS_SECRET || process.env.JWT_SECRET;
  if (!secret) throw new Error('Set SETTINGS_SECRET (or JWT_SECRET) in .env to store API keys.');
  return crypto.createHash('sha256').update(secret).digest();
}

// "iv.tag.ciphertext" (base64url)
export function encrypt(text) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key(), iv);
  const data = Buffer.concat([cipher.update(String(text), 'utf8'), cipher.final()]);
  return [iv, cipher.getAuthTag(), data].map((b) => b.toString('base64url')).join('.');
}

// null when the value can't be decrypted (wrong secret / corrupted)
export function decrypt(payload) {
  try {
    const [iv, tag, data] = String(payload).split('.').map((p) => Buffer.from(p, 'base64url'));
    const decipher = crypto.createDecipheriv('aes-256-gcm', key(), iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
  } catch {
    return null;
  }
}
