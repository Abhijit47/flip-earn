import { adminClient, inferAdditionalFields } from 'better-auth/client/plugins';
import { createAuthClient } from 'better-auth/react';

import { auth } from './auth';
import { ac, admin, user } from './permissions';

export const authClient = createAuthClient({
  /** The base URL of the server (optional if you're using the same domain) */
  baseURL: 'http://localhost:3000',
  plugins: [
    adminClient({
      ac,
      roles: {
        admin,
        user,
        // myCustomRole,
      },
    }),
    inferAdditionalFields<typeof auth>(),
  ],
});

export const { signIn, signUp, useSession, signOut } = createAuthClient({
  baseURL: 'http://localhost:3000',
  plugins: [
    adminClient({
      ac,
      roles: {
        admin,
        user,
        // myCustomRole,
      },
    }),
    inferAdditionalFields<typeof auth>(),
  ],
});

export type Session = (typeof authClient.$Infer)['Session'];
