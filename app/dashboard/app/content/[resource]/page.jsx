import { notFound } from 'next/navigation';
import { getAppResource } from '@/config/app-admin';
import AppResourceView from '@/views/dashboard/AppResourceView';

export async function generateMetadata({ params }) {
  return { title: `App: ${getAppResource((await params).resource)?.label || 'Content'}` };
}

// Quiz, duas, hadith, wallpapers… — everything the app shows
export default async function Page({ params }) {
  const { resource } = await params;
  const config = getAppResource(resource);
  if (!config || config.group === 'people') notFound();
  return <AppResourceView key={resource} slug={resource} />;
}
