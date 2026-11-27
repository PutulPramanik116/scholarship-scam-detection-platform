import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import prisma from './prisma';

const JWT_SECRET = process.env.JWT_SECRET || 'scholarship-scam-jwt-secret-token-key-cse-project';
const TOKEN_NAME = 'auth_token';

/**
 * Sign a new JWT token for a user session
 */
export function signToken(user) {
  const payload = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  };
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

/**
 * Verify and decode a JWT token
 */
export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return null;
  }
}

/**
 * Get current session user from cookies in Next.js Server Components / Route Handlers
 */
export async function getSessionUser() {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(TOKEN_NAME)?.value;
    if (!token) return null;

    const decoded = verifyToken(token);
    if (!decoded || !decoded.id) return null;

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        college: true,
        createdAt: true,
      },
    });

    return user;
  } catch (error) {
    return null;
  }
}

/**
 * Require authentication - throws or returns error response if not authenticated
 */
export async function requireAuth(allowedRoles = ['STUDENT', 'ADMIN']) {
  const user = await getSessionUser();
  if (!user) {
    return { error: 'Unauthorized: Authentication required', status: 401 };
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return { error: 'Forbidden: Insufficient privileges', status: 403 };
  }

  return { user };
}
