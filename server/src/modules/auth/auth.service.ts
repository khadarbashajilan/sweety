import bcrypt from 'bcryptjs';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { config } from '../../config';
import { pool } from '../../db/pool';
import { AppError } from '../../utils/AppError';
import type { LoginInput, RegisterInput } from './auth.schema';

interface User {
  id: number;
  name: string;
  email: string;
}

function createToken(userId: number): string {
  return jwt.sign({}, config.JWT_SECRET, {
    subject: String(userId),
    expiresIn: config.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  });
}

export async function register({ name, email, password }: RegisterInput) {
  const passwordHash = await bcrypt.hash(password, 10);

  // A duplicate email raises 23505, which the error handler turns into a 409.
  const { rows } = await pool.query<User>(
    'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email',
    [name, email, passwordHash],
  );

  return { user: rows[0], token: createToken(rows[0].id) };
}

export async function login({ email, password }: LoginInput) {
  const { rows } = await pool.query<User & { password_hash: string }>(
    'SELECT id, name, email, password_hash FROM users WHERE email = $1',
    [email],
  );
  const found = rows[0];

  if (!found || !(await bcrypt.compare(password, found.password_hash))) {
    throw new AppError(401, 'Invalid email or password.');
  }

  const user: User = { id: found.id, name: found.name, email: found.email };
  return { user, token: createToken(user.id) };
}

export async function getUser(userId: number): Promise<User> {
  const { rows } = await pool.query<User>('SELECT id, name, email FROM users WHERE id = $1', [
    userId,
  ]);

  if (!rows[0]) throw new AppError(401, 'Please log in again.');
  return rows[0];
}
