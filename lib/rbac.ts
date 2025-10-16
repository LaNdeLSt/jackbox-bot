import { UserRole } from '@prisma/client';

type Permission =
  | 'view:public'
  | 'view:unlisted'
  | 'view:jury'
  | 'upload:video'
  | 'edit:own-video'
  | 'delete:own-video'
  | 'submit:competition'
  | 'create:competition'
  | 'edit:competition'
  | 'judge:submissions'
  | 'moderate:content'
  | 'manage:users'
  | 'manage:roles'
  | 'view:analytics';

const rolePermissions: Record<UserRole, Permission[]> = {
  guest: ['view:public'],
  participant: [
    'view:public',
    'view:unlisted',
    'upload:video',
    'edit:own-video',
    'delete:own-video',
    'submit:competition',
  ],
  organizer: [
    'view:public',
    'view:unlisted',
    'view:jury',
    'upload:video',
    'edit:own-video',
    'delete:own-video',
    'create:competition',
    'edit:competition',
    'view:analytics',
  ],
  judge: [
    'view:public',
    'view:unlisted',
    'view:jury',
    'judge:submissions',
  ],
  moderator: [
    'view:public',
    'view:unlisted',
    'view:jury',
    'moderate:content',
    'view:analytics',
  ],
  admin: [
    'view:public',
    'view:unlisted',
    'view:jury',
    'upload:video',
    'edit:own-video',
    'delete:own-video',
    'submit:competition',
    'create:competition',
    'edit:competition',
    'judge:submissions',
    'moderate:content',
    'manage:users',
    'manage:roles',
    'view:analytics',
  ],
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return rolePermissions[role]?.includes(permission) ?? false;
}

export function requirePermission(role: UserRole, permission: Permission): void {
  if (!hasPermission(role, permission)) {
    throw new Error(`Permission denied: ${permission}`);
  }
}

export function canAccessVideo(
  userRole: UserRole,
  videoPrivacy: 'public' | 'unlisted' | 'jury',
  isOwner: boolean = false
): boolean {
  if (isOwner) return true;
  
  switch (videoPrivacy) {
    case 'public':
      return hasPermission(userRole, 'view:public');
    case 'unlisted':
      return hasPermission(userRole, 'view:unlisted');
    case 'jury':
      return hasPermission(userRole, 'view:jury');
    default:
      return false;
  }
}

export { UserRole, type Permission };
