import { db } from '@/drizzle/db';
import { user as usersTable } from '@/drizzle/schema';
// import { unstable_cache as cache } from 'next/cache';
import { StreamChat } from 'stream-chat';
// import { DataTable } from '../_components/data-table';
import { cache } from 'react';
import { UsersDataTable } from './_components/users-data-table';

const api_key = process.env.STREAM_API_KEY;
const api_secret = process.env.STREAM_SECRET_KEY;

const getStreamUsers = cache(async () => {
  if (!api_key || !api_secret) {
    throw new Error('STREAM_API_KEY and STREAM_API_SECRET must be set');
  }
  // Initialize Stream Chat server client
  const serverClient = StreamChat.getInstance(api_key, api_secret);

  try {
    // Fetch users from Stream Chat
    const response = await serverClient.queryUsers(
      { role: 'user' },
      { last_active: -1 },
      { limit: 100 },
    );
    return response.users;
  } catch (error) {
    console.error('Error fetching Stream users:', error);
    throw error;
  }
});

const dbUsers = cache(async () => {
  const users = await db.select().from(usersTable);
  return users;
});

export default async function UsersPage() {
  const streamUsers = await getStreamUsers();
  const databaseUsers = await dbUsers();

  // combined data for display
  const userData = databaseUsers.map((dbUser) => {
    const streamUser = streamUsers.find((su) => su.id === dbUser.id);
    return {
      id: dbUser.id,
      name: dbUser.name,
      email: dbUser.email,
      image: dbUser.image,
      streamId: streamUser ? streamUser.id : 'N/A',
      streamToken: dbUser.streamToken,
      expiryAt: dbUser.expireTime,
      issuedAt: dbUser.issuedAt,
      role: streamUser ? streamUser.role : 'N/A',
      lastActive: streamUser ? streamUser.last_active : 'N/A',
    };
  });

  return (
    <div className='flex flex-col gap-4 py-4 md:gap-6 md:py-6'>
      <UsersDataTable data={userData} />
    </div>
  );
}
