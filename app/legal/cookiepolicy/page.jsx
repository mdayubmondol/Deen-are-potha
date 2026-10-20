import LegalPage from '@/components/layout/LegalPage';
import { legalDocs } from '@/data/legal';

export const metadata = { title: legalDocs.cookiepolicy.title, description: legalDocs.cookiepolicy.summary };

export default function Page() {
  return <LegalPage docKey="cookiepolicy" />;
}
