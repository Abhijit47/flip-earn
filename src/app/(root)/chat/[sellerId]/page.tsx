import { requireAuth } from '@/lib/require-auth';

import 'stream-chat-react/dist/css/v2/index.css';
import { LazyStreamChatInterface } from './_components';
import './chat-layout.css';

type PageProps = {
  params: Promise<{ sellerId: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function ChatWithSellerPage({ params }: PageProps) {
  const { user } = await requireAuth();
  const sellerId = (await params).sellerId;

  return (
    <main className={'h-dvh'}>
      <LazyStreamChatInterface user={user} sellerId={sellerId} />
    </main>
  );
}
