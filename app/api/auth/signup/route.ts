import { NextRequest, NextResponse } from 'next/server';
import { hash } from 'bcryptjs';
import { db } from '@/lib/db';
import { signUpSchema } from '@/lib/validation';
import { sendVerificationEmail } from '@/lib/email';
import logger from '@/lib/logger';
import { randomBytes } from 'crypto';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = signUpSchema.parse(body);

    // Check if user already exists
    const existingUser = await db.user.findUnique({
      where: { email: data.email.toLowerCase() },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 400 }
      );
    }

    // Hash password
    const passwordHash = await hash(data.password, 12);

    // Generate verification token
    const verificationToken = randomBytes(32).toString('hex');

    // Create user
    const user = await db.user.create({
      data: {
        name: data.name,
        email: data.email.toLowerCase(),
        passwordHash,
        minor: data.minor || false,
        role: 'participant',
      },
    });

    // Send verification email
    if (process.env.ENABLE_EMAIL_VERIFICATION === 'true') {
      await sendVerificationEmail(user.email, verificationToken);
    }

    logger.info({ userId: user.id, email: user.email }, 'User registered');

    return NextResponse.json({
      message: 'Registration successful. Please check your email for verification.',
      userId: user.id,
    });
  } catch (error: any) {
    logger.error({ error }, 'Registration error');
    
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
