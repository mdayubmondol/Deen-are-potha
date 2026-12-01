import { HttpError, ok, readJson } from '@/server/http';
import * as users from '@/server/services/user.service';
import { createSessionToken, clearSessionCookie, setSessionCookie } from '@/lib/session';
import { homeForRole } from '@/lib/auth-guard';
import { getClientIp } from '@/lib/visitor';
import { isRateLimited } from '@/lib/rate-limit';
import { NextResponse, after } from 'next/server';
import { recordLogin } from '@/server/services/audit.service';
import { createCaptcha, verifyCaptcha } from '@/lib/captcha';
import { sendWelcomeEmail } from '@/server/services/email.service';

function sessionResponse(user, status = 200, message) {
  const body = { success: true, ...(message && { message }), data: { user: users.toPublicUser(user), redirectTo: homeForRole(user.role) } };
  const response = NextResponse.json(body, { status });
  setSessionCookie(response, createSessionToken(user));
  return response;
}

export async function signIn({ req }) {
  if (!process.env.JWT_SECRET) throw new HttpError(500, 'Server misconfiguration: JWT_SECRET missing.');
  const { email, password, captchaToken, captchaAnswer } = await readJson(req);
  if (isRateLimited(`login:${getClientIp(req)}`)) {
    await recordLogin(req, { email, success: false, reason: 'Too many attempts (rate limited)' });
    throw new HttpError(429, 'অনেকবার চেষ্টা করা হয়েছে। ১৫ মিনিট পর আবার চেষ্টা করুন।');
  }
  if (!email || !password) throw new HttpError(400, 'ইমেইল/মোবাইল নম্বর ও পাসওয়ার্ড লিখুন।');
  if (!verifyCaptcha(captchaToken, captchaAnswer)) {
    await recordLogin(req, { email, success: false, reason: 'Wrong captcha answer' });
    throw new HttpError(400, 'অঙ্কের উত্তর সঠিক হয়নি — নতুন প্রশ্নটির উত্তর দিন।');
  }
  let user;
  try {
    user = await users.authenticate(email, password);
  } catch (error) {
    await recordLogin(req, { email, success: false, reason: error.status === 403 ? 'Account suspended' : 'Wrong email or password' });
    throw error;
  }
  await recordLogin(req, { email, success: true, user });
  return sessionResponse(user);
}

// Public sign-up → a 'user' account, signed in right away
export async function register({ req }) {
  if (!process.env.JWT_SECRET) throw new HttpError(500, 'Server misconfiguration: JWT_SECRET missing.');
  const body = await readJson(req);
  if (isRateLimited(`register:${getClientIp(req)}`, { limit: 5, windowMs: 60 * 60 * 1000 })) {
    throw new HttpError(429, 'অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।');
  }
  if (!verifyCaptcha(body.captchaToken, body.captchaAnswer)) {
    throw new HttpError(400, 'অঙ্কের উত্তর সঠিক হয়নি — নতুন প্রশ্নটির উত্তর দিন।');
  }
  const user = await users.createUser({
    name: body.name,
    mobile: body.mobile,
    email: body.email,
    password: body.password,
    photo: '',
    role: 'user',
    status: 'active',
  });
  await recordLogin(req, { email: user.email, success: true, reason: 'Registered', user });
  // Welcome email goes out after the response, so a slow or failing mail server never delays sign-up
  after(() => sendWelcomeEmail(user));
  return sessionResponse(user, 201, 'অ্যাকাউন্ট তৈরি হয়েছে।');
}

// GET /api/auth/captcha → { question: '7 + 5', token } for the /login form
export async function captcha() {
  const response = ok(createCaptcha());
  response.headers.set('Cache-Control', 'no-store');
  return response;
}

export async function me({ session }) {
  const user = await users.getUserById(session._id).catch(() => null);
  if (!user || user.status !== 'active') {
    const response = NextResponse.json({ success: false, message: 'Session expired.' }, { status: 401 });
    clearSessionCookie(response);
    return response;
  }
  return ok({ user: users.toPublicUser(user) });
}

// Public: { user } for the signed-in visitor, or { user: null } — never 401, so signed-out
// visitors don't get a failed request in the browser console (used by the site header)
export async function session({ session }) {
  if (!session) return ok({ user: null });
  const user = await users.getUserById(session._id).catch(() => null);
  return ok({ user: user && user.status === 'active' ? users.toPublicUser(user) : null });
}

export async function logout() {
  const response = NextResponse.json({ success: true, message: 'Logged out' });
  clearSessionCookie(response);
  return response;
}

export async function changePassword({ req, session }) {
  const { currentPassword, newPassword } = await readJson(req);
  await users.changePassword(session._id, currentPassword, newPassword);
  return ok(undefined, 'Password updated.');
}
