import { requireAuth } from '@/lib/require-auth';
import ListingForm from './_components/listing-form';

export default async function NewListingPage() {
  await requireAuth();
  return <ListingForm />;
}
