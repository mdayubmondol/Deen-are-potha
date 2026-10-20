// Dashboard → Users (admins only) and the signed-in user's own profile
import mongoose from 'mongoose';
import { ok, created, HttpError, readJson } from '@/server/http';
import * as users from '@/server/services/user.service';

const validId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, 'Invalid id.');
  return id;
};

export async function list({ query }) {
  const page = Math.max(1, Number(query.get('page')) || 1);
  return ok(await users.listUsers({ page, search: query.get('search') || '', role: query.get('role') || '' }));
}

export async function create({ req }) {
  return created(await users.createUser(await readJson(req)), 'User created.');
}

export async function read({ params }) {
  return ok(users.toPublicUser(await users.getUserById(validId(params.id))));
}

export async function update({ req, params, session }) {
  return ok(await users.updateUser(validId(params.id), await readJson(req), session._id), 'User saved.');
}

export async function remove({ params, session }) {
  return ok(await users.deleteUser(validId(params.id), session._id), 'User deleted.');
}

export async function updateProfile({ req, session }) {
  return ok(await users.updateOwnProfile(session._id, await readJson(req)), 'প্রোফাইল সংরক্ষণ করা হয়েছে।');
}
