import AiQuestionsView from '@/views/dashboard/AiQuestionsView';

export const metadata = { title: 'Deen AI Q&A' };

// ?review=pending|approved|rejected &source=brain|ai &channel=web|app|test — links from Own AI and AI API
export default async function Page({ searchParams }) {
  const { review, source, channel } = await searchParams;
  return (
    <AiQuestionsView
      key={`${review}-${source}-${channel}`}
      initialReview={['pending', 'approved', 'rejected'].includes(review) ? review : ''}
      initialSource={['brain', 'ai'].includes(source) ? source : ''}
      initialChannel={['web', 'app', 'test'].includes(channel) ? channel : ''}
    />
  );
}
