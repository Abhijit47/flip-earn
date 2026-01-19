import { requireAuth } from '@/lib/require-auth';

export default async function MyOrdersPage() {
  await requireAuth();

  return <div>MyOrdersPage</div>;
}
