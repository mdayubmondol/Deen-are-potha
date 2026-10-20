import LegalPage from '@/components/layout/LegalPage';
import { legalDocs } from '@/data/legal';

export const metadata = { title: legalDocs.refundpolicy.title, description: legalDocs.refundpolicy.summary };

export default function Page() {
  return <LegalPage docKey="refundpolicy" />;
}
