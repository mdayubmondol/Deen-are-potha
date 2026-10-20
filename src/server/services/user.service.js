// Accounts: sign-in (email or mobile), the admin's user management (Dashboard → Users) and profile updates.
import mongoose from 'mongoose';
import User, { MIN_PASSWORD_LENGTH, ROLES, USER_STATUSES } from '@/models/User';
import DailyProgress from '@/models/DailyProgress';
import TasbihLog from '@/models/TasbihLog';
import { HttpError } from '@/server/http';
import { escapeRegex } from '@/lib/utils';
import { str, toPlain } from '@/server/validate';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// "+880 1712-345678" / "8801712345678" / "01712345678" → "01712345678" ('' when not a BD mobile)
export function normalizeMobile(value) {
  let digits = String(value || '').replace(/\D/g, '');
  if (digits.startsWith('880')) digits = digits.slice(2);
  return /^01[3-9]\d{8}$/.test(digits) ? digits : '';
}

export function toPublicUser(user) {
  const { _id, name, email, mobile, photo, role, status, lastLoginAt, createdAt } = user;
  return toPlain({ _id, name, email, mobile: mobile || '', photo: photo || '', role, status: status || 'active', lastLoginAt, createdAt });
}

// `identifier` is an email address or a mobile number
export async function authenticate(identifier, password) {
  const id = str(identifier, 160).toLowerCase();
  const mobile = id.includes('@') ? '' : normalizeMobile(id);
  const query = mobile ? { mobile } : { email: id };
  const user = await User.findOne(query).select('+password');
  if (!user || !(await user.checkPassword(password))) throw new HttpError(401, 'ইমেইল/মোবাইল নম্বর অথবা পাসওয়ার্ড সঠিক নয়।');
  // Checked after the password, so only the account owner learns the status
  if (user.status === 'suspended') throw new HttpError(403, 'এই অ্যাকাউন্টটি স্থগিত করা হয়েছে।');
  user.lastLoginAt = new Date();
  await user.save();
  return user;
}

export async function getUserById(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) throw new HttpError(400, 'Invalid user id.');
  const user = await User.findById(id).lean();
  if (!user) throw new HttpError(404, 'User not found.');
  return user;
}

export async function changePassword(userId, currentPassword, newPassword) {
  const user = await User.findById(userId).select('+password');
  if (!user) throw new HttpError(404, 'User not found.');
  if (!(await user.checkPassword(currentPassword || ''))) throw new HttpError(400, 'বর্তমান পাসওয়ার্ড সঠিক নয়।');
  if (String(newPassword || '').length < MIN_PASSWORD_LENGTH) {
    throw new HttpError(400, `পাসওয়ার্ড কমপক্ষে ${MIN_PASSWORD_LENGTH} অক্ষরের হতে হবে।`);
  }
  user.password = String(newPassword);
  await user.save();
}

export async function countUsers() {
  return User.countDocuments();
}

// ---------- admin: Dashboard → Users ----------

// Validated fields from a create/update body. `partial` = update (missing fields are left alone).
function readUserInput(body, { partial }) {
  const data = {};
  if (!partial || body.name !== undefined) {
    data.name = str(body.name, 120);
    if (!data.name) throw new HttpError(400, 'পূর্ণ নাম লিখুন।');
  }
  if (!partial || body.email !== undefined) {
    data.email = str(body.email, 160).toLowerCase();
    if (!EMAIL_RE.test(data.email)) throw new HttpError(400, 'সঠিক ইমেইল ঠিকানা লিখুন।');
  }
  if (body.mobile !== undefined) {
    const raw = str(body.mobile, 30);
    data.mobile = raw ? normalizeMobile(raw) : undefined;
    if (raw && !data.mobile) throw new HttpError(400, 'সঠিক মোবাইল নম্বর লিখুন (01XXXXXXXXX)।');
  }
  if (body.photo !== undefined) data.photo = str(body.photo, 1000);
  if (body.role !== undefined) {
    if (!ROLES.includes(body.role)) throw new HttpError(400, 'রোল admin অথবা user হতে হবে।');
    data.role = body.role;
  }
  if (body.status !== undefined) {
    if (!USER_STATUSES.includes(body.status)) throw new HttpError(400, 'Invalid status.');
    data.status = body.status;
  }
  const password = String(body.password || '');
  if (!partial || password) {
    if (password.length < MIN_PASSWORD_LENGTH) throw new HttpError(400, `পাসওয়ার্ড কমপক্ষে ${MIN_PASSWORD_LENGTH} অক্ষরের হতে হবে।`);
    data.password = password;
  }
  return data;
}

async function assertUnique({ email, mobile }, ignoreId) {
  const notMe = ignoreId ? { _id: { $ne: ignoreId } } : {};
  if (email && (await User.exists({ email, ...notMe }))) throw new HttpError(409, 'এই ইমেইলটি অন্য অ্যাকাউন্টে ব্যবহৃত হচ্ছে।');
  if (mobile && (await User.exists({ mobile, ...notMe }))) throw new HttpError(409, 'এই মোবাইল নম্বরটি অন্য অ্যাকাউন্টে ব্যবহৃত হচ্ছে।');
}

export async function listUsers({ page = 1, search = '', role = '' } = {}) {
  const filter = {};
  if (role) filter.role = role;
  if (search) {
    const re = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: re }, { email: re }, { mobile: re }];
  }
  const [items, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * 20).limit(20).lean(),
    User.countDocuments(filter),
  ]);
  return { items: items.map(toPublicUser), total, page, pageCount: Math.max(1, Math.ceil(total / 20)) };
}

export async function createUser(body) {
  const data = readUserInput(body, { partial: false });
  if (!data.mobile) delete data.mobile;
  await assertUnique(data);
  const user = await User.create(data);
  return toPublicUser(user.toObject());
}

// Admins can't demote, suspend or delete themselves, so there is always someone to manage the site
export async function updateUser(id, body, actorId) {
  const user = await User.findById(id);
  if (!user) throw new HttpError(404, 'User not found.');
  const data = readUserInput(body, { partial: true });
  if (String(user._id) === String(actorId) && ((data.role && data.role !== 'admin') || data.status === 'suspended')) {
    throw new HttpError(400, 'You cannot remove your own admin access or suspend yourself.');
  }
  await assertUnique(data, user._id);
  if (body.mobile !== undefined && !data.mobile) {
    user.mobile = undefined;
    delete data.mobile;
  }
  Object.assign(user, data);
  await user.save();
  return toPublicUser(user.toObject());
}

export async function deleteUser(id, actorId) {
  if (String(id) === String(actorId)) throw new HttpError(400, 'You cannot delete your own account.');
  const user = await User.findByIdAndDelete(id).lean();
  if (!user) throw new HttpError(404, 'User not found.');
  // Their daily progress and tasbih counts go with the account
  await Promise.all([DailyProgress.deleteMany({ user: user._id }), TasbihLog.deleteMany({ user: user._id })]);
  return toPublicUser(user);
}

// Signed-in user editing their own profile (name, mobile, photo — not role or email)
export async function updateOwnProfile(userId, body) {
  const user = await User.findById(userId);
  if (!user) throw new HttpError(404, 'User not found.');
  const data = readUserInput({ name: body.name, mobile: body.mobile, photo: body.photo }, { partial: true });
  await assertUnique(data, user._id);
  if (body.mobile !== undefined && !data.mobile) {
    user.mobile = undefined;
    delete data.mobile;
  }
  Object.assign(user, data);
  await user.save();
  return toPublicUser(user.toObject());
}
