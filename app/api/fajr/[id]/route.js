import { after } from 'next/server';
import { route, ok, readJson, HttpError } from '@/server/http';
import { isEmail, sendFajrCertificateEmail } from '@/server/services/email.service';
import { issueCertificate, revokeCertificate, deleteParticipant } from '@/server/services/fajr.service';

export const dynamic = 'force-dynamic';

// Admin: { action: 'issue', name?, mosque?, note?, notify? } or { action: 'revoke' }
export const PUT = route(
  async ({ req, params, session }) => {
    const body = await readJson(req);
    if (body.action === 'issue') {
      const item = await issueCertificate(params.id, body, session);
      // Guardian gave an email address: send them the certificate link (logged in Dashboard → Emails)
      if (body.notify !== false && isEmail(item.contact)) {
        after(() => sendFajrCertificateEmail(item));
        return ok(item, `Certificate issued. Emailing the link to ${item.contact}.`);
      }
      return ok(item, 'Certificate issued.');
    }
    if (body.action === 'revoke') return ok(await revokeCertificate(params.id), 'Certificate revoked.');
    throw new HttpError(400, 'Unknown action.');
  },
  { roles: ['admin'] }
);

export const DELETE = route(async ({ params }) => ok(await deleteParticipant(params.id), 'Deleted.'), { roles: ['admin'] });
