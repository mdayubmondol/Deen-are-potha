import LegalPage from '@/components/layout/LegalPage';
import { legalDocs } from '@/data/legal';

export const metadata = { title: legalDocs.appprivacypolicy.title, description: legalDocs.appprivacypolicy.summary };

export default function Page() {
  return <LegalPage docKey="appprivacypolicy" />;
}
