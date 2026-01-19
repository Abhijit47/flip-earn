'use server';

import 'server-only';

import { db } from '@/drizzle/db';
import { user as userTable } from '@/drizzle/schema';
import { User } from 'better-auth';
import { eq } from 'drizzle-orm';
import { StreamChat } from 'stream-chat';

const api_key = process.env.STREAM_API_KEY;
const api_secret = process.env.STREAM_SECRET_KEY;

export async function generateUserToken(
  user: Pick<User, 'id' | 'name' | 'image'>,
) {
  if (!api_key || !api_secret) {
    throw new Error('STREAM_API_KEY and STREAM_API_SECRET must be set');
  }
  // Initialize Stream Chat server client
  const serverClient = StreamChat.getInstance(api_key, api_secret);
  try {
    // Define token expiration and issued at times
    const expireTime = Math.floor(Date.now() / 1000) + 60 * 60 * 24; // 24 hours from now
    const issuedAt = Math.floor(new Date().getTime() / 1000); // current time in seconds

    // Generate a token for the user
    const token = serverClient.createToken(user.id, expireTime, issuedAt);

    const result = await db
      .update(userTable)
      .set({
        streamToken: token,
        expireTime: new Date(expireTime * 1000),
        issuedAt: new Date(issuedAt * 1000),
      })
      .where(eq(userTable.id, user.id))
      .returning({ id: userTable.id });
    console.log('token generated for user:', token);
    console.log('Database update result:', result);

    // Sync user data with Stream Chat
    await serverClient.upsertUser({
      id: user.id,
      name: user.name,
      image: user.image!,
      role: 'user',
    });

    return {
      token,
      expireTime,
      issuedAt,
    };
  } catch (error) {
    console.error('Error generating user token:', error);
    throw error;
  }
}
