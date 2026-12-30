import { createHmac } from 'crypto';

const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');
const decode = (part: string) => JSON.parse(Buffer.from(part, 'base64url').toString());

/** Changes the payload but keeps the old signature, like an attacker would. */
export function tamperToken(token: string, changes: object): string {
  const [header, payload, signature] = token.split('.');
  return [header, encode({ ...decode(payload), ...changes }), signature].join('.');
}

/** The same token, correctly signed, but issued 9 hours ago and expired 1 hour ago. */
export function expiredToken(token: string, secret: string): string {
  const [header, payload] = token.split('.');
  const now = Math.floor(Date.now() / 1000);
  const content = `${header}.${encode({ ...decode(payload), iat: now - 9 * 3600, exp: now - 3600 })}`;
  return `${content}.${sign(header, content, secret)}`;
}

/** True if the secret is the one the app signs its tokens with. */
export function isSignedWith(token: string, secret: string): boolean {
  const [header, payload, signature] = token.split('.');
  return sign(header, `${header}.${payload}`, secret) === signature;
}

function sign(header: string, content: string, secret: string): string {
  return createHmac(`sha${decode(header).alg.slice(2)}`, secret).update(content).digest('base64url');
}
