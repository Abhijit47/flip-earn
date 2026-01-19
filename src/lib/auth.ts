import { betterAuth, User } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { createAuthMiddleware } from 'better-auth/api';
import { nextCookies } from 'better-auth/next-js';
import { admin as adminPlugin } from 'better-auth/plugins';

import { db } from '@/drizzle/db';
import * as schema from '@/drizzle/schema';
import { ac, admin, user } from './permissions';
import { generateUserToken } from './services/stream';

export const auth = betterAuth({
  advanced: {
    database: {
      generateId: 'uuid',
    },
  },
  database: drizzleAdapter(db, {
    provider: 'pg', // or "mysql", "sqlite"
    schema,
    transaction: true,
  }),

  emailAndPassword: {
    enabled: true,
    autoSignIn: false, //defaults to true
  },
  experimental: {
    joins: true,
  },

  hooks: {
    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path.startsWith('/sign-up')) {
        const newUser = ctx.context.returned as { token: null; user: User };
        // console.log('New user in hook:', newUser.user);
        await generateUserToken(
          newUser.user as Pick<User, 'id' | 'name' | 'image'>,
        );
      }
    }),
  },

  socialProviders: {
    github: {
      clientId: process.env.GITHUB_CLIENT_ID as string,
      clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
    },
  },

  session: {
    storeSessionInDatabase: true,
    preserveSessionInDatabase: true,
    cookieCache: {
      maxAge: 60 * 60 * 24, // 1 day
      enabled: true,
      refreshCache: true,
    },
  },

  user: {
    additionalFields: {
      earned: {
        fieldName: 'earned',
        type: 'number',
        required: false,
        defaultValue: 0,
      },
      withdrawn: {
        fieldName: 'withdrawn',
        type: 'number',
        required: false,
        defaultValue: 0,
      },
      streamToken: {
        fieldName: 'streamToken',
        type: 'string',
        required: false,
        // defaultValue: '',
      },
      expireTime: {
        fieldName: 'expireTime',
        type: 'date',
        required: false,
        // defaultValue() {
        //   return new Date().toDateString();
        // },
      },
      issuedAt: {
        fieldName: 'issuedAt',
        type: 'date',
        required: false,
        // defaultValue() {
        //   return new Date().toDateString();
        // },
      },
    },
  },
  plugins: [
    adminPlugin({
      ac,
      roles: {
        admin,
        user,
      },
    }),
    nextCookies(),
  ], // make sure this is the last plugin in the array
});

export type Session = (typeof auth.$Infer)['Session'];
