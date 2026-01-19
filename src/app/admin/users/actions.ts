'use server';

import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { StreamChat } from 'stream-chat';

import { auth } from '@/lib/auth';

const api_key = process.env.STREAM_API_KEY;
const api_secret = process.env.STREAM_SECRET_KEY;

export async function createUser({
  name,
  email,
  password,
}: {
  name: string;
  email: string;
  password: string;
}) {
  try {
    const newUser = await auth.api.signUpEmail({
      body: {
        name,
        email,
        password,
      },
    });
    return newUser;
  } catch (error) {
    console.error('Error creating user:', error);
    throw new Error('Failed to create user');
  }
}

export async function cacheTaClearUsers() {
  // revalidateTag('stream-users', { expire: 60 * 60 * 24 });
  // revalidateTag('db-users', { expire: 60 * 60 * 24 });
  revalidatePath('/admin/users');
}

export async function deleteUserById(userId: string) {
  if (!api_key || !api_secret) {
    throw new Error('STREAM_API_KEY and STREAM_API_SECRET must be set');
  }
  // Initialize Stream Chat server client
  const serverClient = StreamChat.getInstance(api_key, api_secret);
  try {
    const deletedUser = await auth.api.removeUser({
      body: { userId: userId },
      headers: await headers(),
    });

    await serverClient.deleteUser(userId, {
      mark_messages_deleted: true,
      delete_conversation_channels: true,
      hard_delete: true,
    });

    if (deletedUser) {
      return deletedUser;
    } else {
      return null;
    }
  } catch (error) {
    console.error(`Error deleting user with ID ${userId}:`, error);
    throw error;
  } finally {
    revalidatePath('/admin/users');
  }
}
