import { z } from 'zod';

// Normal user roles only — Admin can NEVER be selected during normal login or registration
export const normalUserRoleSchema = z.enum(['student', 'staff'], {
  errorMap: () => ({ message: 'Please select either Student or Staff role' }),
});

export const loginSchema = z.object({
  role: normalUserRoleSchema,
  email: z.string().email('Please enter a valid university email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const adminLoginSchema = z.object({
  email: z.string().email('Please enter a valid administrator email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z
  .object({
    role: normalUserRoleSchema,
    full_name: z.string().trim().min(2, 'Full name must be at least 2 characters').max(80),
    email: z.string().trim().email('Please enter a valid university email address'),
    department: z.string().optional(),
    campus_identifier: z.string().optional(), // Student/Staff ID
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirm_password: z.string().min(8, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: 'Passwords do not match',
    path: ['confirm_password'],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().email('Please enter a valid university email address'),
});

export const updateProfileSchema = z.object({
  full_name: z.string().trim().min(2, 'Full name must be at least 2 characters').max(80),
  department: z.string().optional(),
  campus_identifier: z.string().optional(),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type AdminLoginFormData = z.infer<typeof adminLoginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;
export type UpdateProfileFormData = z.infer<typeof updateProfileSchema>;
