import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// Accounts. Admins manage the dashboard; users can sign in and see their profile.
// The first admin is created with `npm run create-admin`; the rest from Dashboard → Users.
export const ROLES = ['admin', 'user'];
export const USER_STATUSES = ['active', 'suspended'];
export const MIN_PASSWORD_LENGTH = 8;

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 120 },
    email: { type: String, required: [true, 'Email is required'], unique: true, lowercase: true, trim: true, maxlength: 160 },
    // Bangladeshi mobile in 01XXXXXXXXX form (can also be used to sign in)
    mobile: { type: String, trim: true, unique: true, sparse: true, maxlength: 20 },
    photo: { type: String, trim: true, default: '', maxlength: 1000 },
    // bcrypt hash — set the plain password and the pre-save hook hashes it. Excluded from queries unless asked for.
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, default: 'user', index: true },
    status: { type: String, enum: USER_STATUSES, default: 'active' },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

UserSchema.pre('save', async function hashPassword() {
  if (this.isModified('password')) this.password = await bcrypt.hash(this.password, 12);
});

UserSchema.methods.checkPassword = function checkPassword(plain) {
  return bcrypt.compare(String(plain), this.password);
};

UserSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.password;
    return ret;
  },
});

// Hot reload in development re-runs this file: drop the cached model so schema changes apply
if (process.env.NODE_ENV !== 'production' && mongoose.models.User) mongoose.deleteModel('User');

export default mongoose.models.User || mongoose.model('User', UserSchema);
