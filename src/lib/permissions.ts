import { createAccessControl } from 'better-auth/plugins/access';
import { adminAc, defaultStatements } from 'better-auth/plugins/admin/access';

/**
 * make sure to use `as const` so typescript can infer the type correctly
 */
export const statement = {
  ...defaultStatements,
  listings: [
    'create',
    'share',
    'update',
    'delete',
    'list',
    'publish',
    'unpublish',
  ],
} as const;

export const ac = createAccessControl(statement);

export const user = ac.newRole({
  listings: ['create', 'share', 'update', 'delete'],
});
export const admin = ac.newRole({
  listings: [
    'create',
    'share',
    'update',
    'delete',
    'list',
    'publish',
    'unpublish',
  ],
  ...adminAc.statements,
});
