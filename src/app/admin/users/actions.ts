'use server';

import { auth } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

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

// export async function deleteUserById(userId: string) {
//   try {
//     await auth.api.deleteUser({
//       body: { id: userId },
//     });
//   } catch (error) {
//     console.error(`Error deleting user with ID ${userId}:`, error);
//     throw error;
//   }
// }
