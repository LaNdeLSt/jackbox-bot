import { getServerSession } from 'next-auth';
import { authOptions, ExtendedSession } from './auth';
import { UserRole } from '@prisma/client';
import { redirect } from 'next/navigation';

/**
 * Get current session
 */
export async function getSession(): Promise<ExtendedSession | null> {
  return (await getServerSession(authOptions)) as ExtendedSession | null;
}

/**
 * Get current user or throw
 */
export async function getCurrentUser() {
  const session = await getSession();
  if (!session?.user) {
    return null;
  }
  return session.user;
}

/**
 * Require authentication
 */
export async function requireAuth(): Promise<ExtendedSession['user']> {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/auth/signin');
  }
  return user;
}

/**
 * Require specific role
 */
export async function requireRole(allowedRoles: UserRole[]): Promise<ExtendedSession['user']> {
  const user = await requireAuth();
  if (!allowedRoles.includes(user.role)) {
    throw new Error('Insufficient permissions');
  }
  return user;
}

/**
 * Check if user has role
 */
export function hasRole(user: ExtendedSession['user'] | null, roles: UserRole[]): boolean {
  return !!user && roles.includes(user.role);
}

/**
 * Check if user is admin
 */
export function isAdmin(user: ExtendedSession['user'] | null): boolean {
  return hasRole(user, ['admin']);
}

/**
 * Check if user is moderator or admin
 */
export function isModerator(user: ExtendedSession['user'] | null): boolean {
  return hasRole(user, ['moderator', 'admin']);
}

/**
 * Check if user is judge
 */
export function isJudge(user: ExtendedSession['user'] | null): boolean {
  return hasRole(user, ['judge', 'admin']);
}

/**
 * Check if user is organizer
 */
export function isOrganizer(user: ExtendedSession['user'] | null): boolean {
  return hasRole(user, ['organizer', 'admin']);
}
