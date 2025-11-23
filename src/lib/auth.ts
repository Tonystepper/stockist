import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query, queryOne, insert, update, deleteFrom } from './mysql';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

export interface User {
  id: number;
  email: string;
  password_hash: string;
  full_name: string | null;
  phone: string | null;
  role: string;
  is_active: boolean;
  email_confirmed: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Session {
  id: number;
  user_id: number;
  token: string;
  expires_at: Date;
  created_at: Date;
}

export interface AuthUser {
  id: number;
  email: string;
  full_name: string | null;
  role: string;
}

export interface AuthResult {
  success: boolean;
  user?: AuthUser;
  token?: string;
  expiresAt?: Date;
  error?: string;
}

/**
 * Hash a password using bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 10;
  return await bcrypt.hash(password, saltRounds);
}

/**
 * Verify a password against a hash
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(password, hash);
}

/**
 * Generate a JWT token
 */
export function generateToken(userId: number, email: string, role: string): string {
  return jwt.sign(
    { userId, email, role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

/**
 * Verify and decode a JWT token
 */
export function verifyToken(token: string): { userId: number; email: string; role: string } | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    return {
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role
    };
  } catch (error) {
    return null;
  }
}

/**
 * Register a new user
 */
export async function registerUser(
  email: string,
  password: string,
  fullName: string,
  phone?: string,
  role: string = 'distributor'
): Promise<AuthResult> {
  try {
    // Check if user already exists
    const existingUser = await queryOne<User>(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );

    if (existingUser) {
      return {
        success: false,
        error: 'User with this email already exists'
      };
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Insert user
    const userId = await insert('users', {
      email,
      password_hash: passwordHash,
      full_name: fullName,
      phone: phone || null,
      role,
      is_active: true,
      email_confirmed: false
    });

    // Generate token
    const token = generateToken(userId, email, role);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

    // Create session
    await insert('sessions', {
      user_id: userId,
      token,
      expires_at: expiresAt
    });

    return {
      success: true,
      user: {
        id: userId,
        email,
        full_name: fullName,
        role
      },
      token,
      expiresAt
    };
  } catch (error) {
    console.error('Registration error in auth.ts:', error);
    return {
      success: false,
      error: 'An error occurred during registration'
    };
  }
}

/**
 * Login user with email and password
 */
export async function loginUser(email: string, password: string): Promise<AuthResult> {
  try {
    // Find user
    const user = await queryOne<User>(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );

    if (!user) {
      return {
        success: false,
        error: 'Invalid email or password'
      };
    }

    if (!user.is_active) {
      return {
        success: false,
        error: 'Account is deactivated'
      };
    }

    // Verify password
    const isValidPassword = await verifyPassword(password, user.password_hash);
    if (!isValidPassword) {
      return {
        success: false,
        error: 'Invalid email or password'
      };
    }

    // Generate token
    const token = generateToken(user.id, user.email, user.role);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    // Create session
    await insert('sessions', {
      user_id: user.id,
      token,
      expires_at: expiresAt
    });

    // Update last login
    await update('users', { last_login: new Date() }, 'id = ?', [user.id]);

    return {
      success: true,
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role
      },
      token,
      expiresAt
    };
  } catch (error) {
    console.error('Login error in auth.ts:', error);
    return {
      success: false,
      error: 'An error occurred during authentication'
    };
  }
}

/**
 * Get user from token
 */
export async function getUserFromToken(token: string): Promise<AuthUser | null> {
  // Verify JWT
  const decoded = verifyToken(token);
  if (!decoded) {
    return null;
  }

  // Check session
  const session = await queryOne<Session>(
    'SELECT * FROM sessions WHERE token = ? AND expires_at > NOW()',
    [token]
  );

  if (!session) {
    return null;
  }

  // Get user
  const user = await queryOne<User>(
    'SELECT id, email, full_name, role FROM users WHERE id = ? AND is_active = TRUE',
    [session.user_id]
  );

  if (!user) {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
    full_name: user.full_name,
    role: user.role
  };
}

/**
 * Logout user (invalidate session)
 */
export async function logoutUser(token: string): Promise<void> {
  await deleteFrom('sessions', 'token = ?', [token]);
}

/**
 * Change user password
 */
export async function changePassword(
  userId: number,
  currentPassword: string,
  newPassword: string
): Promise<void> {
  // Get user
  const user = await queryOne<User>(
    'SELECT * FROM users WHERE id = ?',
    [userId]
  );

  if (!user) {
    throw new Error('User not found');
  }

  // Verify current password
  const isValidPassword = await verifyPassword(currentPassword, user.password_hash);
  if (!isValidPassword) {
    throw new Error('Current password is incorrect');
  }

  // Hash new password
  const newPasswordHash = await hashPassword(newPassword);

  // Update password
  await update('users', { password_hash: newPasswordHash }, 'id = ?', [userId]);
}

/**
 * Request password reset
 */
export async function requestPasswordReset(email: string): Promise<string> {
  const user = await queryOne<User>(
    'SELECT * FROM users WHERE email = ?',
    [email]
  );

  if (!user) {
    throw new Error('User not found');
  }

  // Generate reset token
  const resetToken = jwt.sign(
    { userId: user.id, email: user.email, purpose: 'reset' },
    JWT_SECRET,
    { expiresIn: '1h' }
  );

  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + 1);

  // Store reset token
  await update(
    'users',
    {
      password_reset_token: resetToken,
      password_reset_expires: expiresAt
    },
    'id = ?',
    [user.id]
  );

  return resetToken;
}

/**
 * Reset password with token
 */
export async function resetPassword(token: string, newPassword: string): Promise<void> {
  // Verify token
  let decoded;
  try {
    decoded = jwt.verify(token, JWT_SECRET) as any;
    if (decoded.purpose !== 'reset') {
      throw new Error('Invalid token');
    }
  } catch (error) {
    throw new Error('Invalid or expired reset token');
  }

  // Find user with valid token
  const user = await queryOne<User>(
    'SELECT * FROM users WHERE id = ? AND password_reset_token = ? AND password_reset_expires > NOW()',
    [decoded.userId, token]
  );

  if (!user) {
    throw new Error('Invalid or expired reset token');
  }

  // Hash new password
  const newPasswordHash = await hashPassword(newPassword);

  // Update password and clear reset token
  await update(
    'users',
    {
      password_hash: newPasswordHash,
      password_reset_token: null,
      password_reset_expires: null
    },
    'id = ?',
    [user.id]
  );

  // Invalidate all sessions for this user
  await deleteFrom('sessions', 'user_id = ?', [user.id]);
}

/**
 * Confirm email with token
 */
export async function confirmEmail(token: string): Promise<void> {
  // Verify token
  let decoded;
  try {
    decoded = jwt.verify(token, JWT_SECRET) as any;
  } catch (error) {
    throw new Error('Invalid or expired confirmation token');
  }

  // Update user
  await update(
    'users',
    {
      email_confirmed: true,
      email_confirmation_token: null
    },
    'id = ?',
    [decoded.userId]
  );
}

/**
 * Clean up expired sessions
 */
export async function cleanupExpiredSessions(): Promise<number> {
  const result = await deleteFrom('sessions', 'expires_at < NOW()', []);
  return result;
}
