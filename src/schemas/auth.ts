
import { z } from 'zod';

export const PASSWORD_MIN_LENGTH = 8;
export const NICKNAME_MIN_LENGTH = 4;

export const PASSWORD_NUMBER_REGEX = /\d/;
export const PASSWORD_SYMBOL_REGEX = /[^A-Za-z0-9]/;

export const signInSchema = z.object({
  email: z.string().trim(),
  password: z.string(),
});

export const signUpSchema = z.object({
  email: z.string().trim().email('Invalid email address'),
  password: z
    .string()
    .min(
      PASSWORD_MIN_LENGTH,
      `Password must be at least ${PASSWORD_MIN_LENGTH} characters`,
    )
    .regex(
      PASSWORD_NUMBER_REGEX,
      'Password must contain at least one number',
    )
    .regex(
      PASSWORD_SYMBOL_REGEX,
      'Password must contain at least one symbol',

    ),
  nickname: z
    .string()
    .trim()
    .min(
      NICKNAME_MIN_LENGTH,
      `Nickname must be at least ${NICKNAME_MIN_LENGTH} characters`,
    ),
  referralCode: z.string().trim().optional(),
});

export const profileSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  avatarUrl: z.string().url('Invalid URL').optional(),
});

export type SignInFormData = z.infer<typeof signInSchema>;
export type SignUpFormData = z.infer<typeof signUpSchema>;
export type ProfileFormData = z.infer<typeof profileSchema>;
