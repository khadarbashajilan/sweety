/**
 * @file Input rules for register and login.
 */

import bcrypt from 'bcryptjs';
import { z } from 'zod';

const emailMessage = 'Please enter a valid email.';
const nameMessage = 'Please enter your name.';
const passwordMessage = 'Password must be at least 8 characters.';
const loginPasswordMessage = 'Please enter your password.';

const email = z
  .string({ error: emailMessage })
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: emailMessage }).max(255, emailMessage));

/** Body of POST /api/auth/register. */
export const registerSchema = z.object({
  name: z.string({ error: nameMessage }).trim().min(1, nameMessage).max(100, 'Name is too long.'),
  email,
  password: z
    .string({ error: passwordMessage })
    .min(8, passwordMessage)
    // bcrypt ignores everything after 72 bytes
    .refine((value) => !bcrypt.truncates(value), 'Password is too long.'),
});

/** Body of POST /api/auth/login. */
export const loginSchema = z.object({
  email,
  password: z.string({ error: loginPasswordMessage }).min(1, loginPasswordMessage),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
