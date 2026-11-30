import mongoose from 'mongoose';

export const DONATION_STATUSES = ['pending', 'paid', 'failed', 'cancelled'];

// Online donations through SSLCommerz or PayStation (Dashboard → Donations). `tranId` is our own transaction id
// (sent to PayStation as invoice_number). For PayStation, bankTranId = PayStation trx_id, cardType = payment_method.
const DonationSchema = new mongoose.Schema(
  {
    tranId: { type: String, required: true, unique: true },
    // Set when the donor was signed in (shown on their /profile)
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    amount: { type: Number, required: true, min: 1 },
    currency: { type: String, default: 'BDT' },
    name: { type: String, trim: true, default: '' },
    email: { type: String, trim: true, lowercase: true, default: '' },
    phone: { type: String, trim: true, default: '' },
    message: { type: String, trim: true, default: '', maxlength: 500 },
    // Fund (তহবিল) id from src/data/donation-funds.js
    fund: { type: String, default: 'general', index: true },
    status: { type: String, enum: DONATION_STATUSES, default: 'pending', index: true },
    gateway: { type: String, default: 'sslcommerz' },
    sandbox: { type: Boolean, default: true },
    // From SSLCommerz after validation
    valId: { type: String, default: '' },
    bankTranId: { type: String, default: '' },
    cardType: { type: String, default: '' },
    paidAt: { type: Date },
  },
  { timestamps: true }
);

// Hot reload in development re-runs this file: drop the cached model so schema changes apply
if (process.env.NODE_ENV !== 'production' && mongoose.models.Donation) mongoose.deleteModel('Donation');

export default mongoose.models.Donation || mongoose.model('Donation', DonationSchema);
