import { notFound } from 'next/navigation';
import { getAppResource } from '@/config/app-admin';
import AppResourceView from '@/views/dashboard/AppResourceView';

export async function generateMetadata({ params }) {
  return { title: getAppResource((await params).resource)?.label || 'Mobile App' };
}

// App users, purchases, point conversions and feedback
export default async function Page({ params }) {
  const { resource } = await params;
  if (getAppResource(resource)?.group !== 'people') notFound();
  return <AppResourceView key={resource} slug={resource} />;
}
