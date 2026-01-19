'use server';

import { cache } from 'react';
import { auth } from './auth';

export const checkAdminPermissions = cache(async (userId: string) => {
  const result = await auth.api.userHasPermission({
    body: {
      userId: userId,
      permissions: {
        user: [
          'create',
          'list',
          'set-role',
          'ban',
          'impersonate',
          'delete',
          'set-password',
          'get',
          'update',
        ],
        listings: [
          'create',
          'share',
          'update',
          'delete',
          'list',
          'publish',
          'unpublish',
        ],
      },
    },
  });
  return result;
});

export const checkUserPermissions = cache(async (userId: string) => {
  const result = await auth.api.userHasPermission({
    body: {
      userId: userId,
      permissions: {
        listings: ['create', 'share', 'update', 'delete'],
      },
    },
  });
  return result;
});

export const checkPermissions = cache(
  async (userId: string, permissions: Record<string, string[]>) => {
    const result = await auth.api.userHasPermission({
      body: {
        userId: userId,
        permissions: permissions,
      },
    });
    return result;
  },
);

export const checkListingPermissions = cache(async (userId: string) => {
  const result = await auth.api.userHasPermission({
    body: {
      userId: userId,
      permissions: {
        listings: [
          'create',
          'share',
          'update',
          'delete',
          'list',
          'publish',
          'unpublish',
        ],
      },
    },
  });
  return result;
});
