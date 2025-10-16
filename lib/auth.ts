import { NextAuthOptions, Session, User as NextAuthUser } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { PrismaAdapter } from '@auth/prisma-adapter';
import { compare } from 'bcryptjs';
import { db } from './db';
import { signInSchema } from './validation';
import logger from './logger';
import { UserRole } from '@prisma/client';

export interface ExtendedUser extends NextAuthUser {
  id: string;
  role: UserRole;
  minor: boolean;
  emailVerified: Date | null;
}

export interface ExtendedSession extends Session {
  user: ExtendedUser;
}

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(db) as any,
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
        twoFACode: { label: '2FA Code', type: 'text', optional: true },
      },
      async authorize(credentials) {
        try {
          const { email, password, twoFACode } = signInSchema.parse(credentials);

          const user = await db.user.findUnique({
            where: { email: email.toLowerCase() },
          });

          if (!user || !user.passwordHash) {
            logger.warn({ email }, 'Invalid credentials - user not found');
            return null;
          }

          const isPasswordValid = await compare(password, user.passwordHash);
          if (!isPasswordValid) {
            logger.warn({ email }, 'Invalid credentials - wrong password');
            return null;
          }

          // Check 2FA if enabled
          if (user.twoFAEnabled && user.twoFASecret) {
            if (!twoFACode) {
              throw new Error('2FA code required');
            }
            // TODO: Verify TOTP code with otplib
            // For now, skip 2FA verification
          }

          logger.info({ userId: user.id, email }, 'User authenticated successfully');

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            minor: user.minor,
            emailVerified: user.emailVerified,
          };
        } catch (error) {
          logger.error({ error }, 'Authentication error');
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as ExtendedUser).role;
        token.minor = (user as ExtendedUser).minor;
        token.emailVerified = (user as ExtendedUser).emailVerified;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session as ExtendedSession).user.id = token.id as string;
        (session as ExtendedSession).user.role = token.role as UserRole;
        (session as ExtendedSession).user.minor = token.minor as boolean;
        (session as ExtendedSession).user.emailVerified = token.emailVerified as Date | null;
      }
      return session;
    },
  },
  events: {
    async signIn({ user }) {
      logger.info({ userId: user.id }, 'User signed in');
    },
    async signOut({ token }) {
      logger.info({ userId: token.id }, 'User signed out');
    },
  },
};
