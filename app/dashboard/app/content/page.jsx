import { redirect } from 'next/navigation';
import { appContent, appResourceHref } from '@/config/app-admin';

export default function Page() {
  redirect(appResourceHref(appContent[0].slug));
}
