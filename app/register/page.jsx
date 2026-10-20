import { Suspense } from 'react';
import RegisterView from '@/views/RegisterView';
import Spinner from '@/components/ui/Spinner';

export const metadata = { title: 'অ্যাকাউন্ট খুলুন', robots: { index: false, follow: false } };

export default function Page() {
  return (
    <Suspense fallback={<Spinner className="min-h-screen" />}>
      <RegisterView />
    </Suspense>
  );
}
