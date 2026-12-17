import { describe, it, expect } from 'vitest';
import { loginSchema, registerSchema, adminLoginSchema } from '../schemas/authSchema';

describe('Authentication & Role Selection Security', () => {
  it('validates student and staff login credentials', () => {
    expect(
      loginSchema.safeParse({
        role: 'student',
        email: 'student@campus.edu',
        password: 'password123',
      }).success
    ).toBe(true);

    expect(
      loginSchema.safeParse({
        role: 'staff',
        email: 'staff@campus.edu',
        password: 'password123',
      }).success
    ).toBe(true);
  });

  it('rejects admin role selection in normal login and registration', () => {
    expect(
      loginSchema.safeParse({
        role: 'admin',
        email: 'admin@campus.edu',
        password: 'password123',
      }).success
    ).toBe(false);

    expect(
      registerSchema.safeParse({
        role: 'admin',
        full_name: 'Admin User',
        email: 'admin@campus.edu',
        password: 'securePassword123',
        confirm_password: 'securePassword123',
      }).success
    ).toBe(false);
  });

  it('validates registration with Student/Staff role, Name, Email, and Password match', () => {
    const validRegister = {
      role: 'staff',
      full_name: 'Alex Rivera',
      email: 'arivera@campus.edu',
      password: 'securePassword123',
      confirm_password: 'securePassword123',
    };
    expect(registerSchema.safeParse(validRegister).success).toBe(true);

    const mismatchedPasswords = {
      ...validRegister,
      confirm_password: 'differentPassword123',
    };
    expect(registerSchema.safeParse(mismatchedPasswords).success).toBe(false);
  });

  it('validates separate admin login schema', () => {
    expect(
      adminLoginSchema.safeParse({
        email: 'admin@campus.edu',
        password: 'adminPassword123',
      }).success
    ).toBe(true);

    expect(
      adminLoginSchema.safeParse({
        email: 'invalid-email',
        password: 'adminPassword123',
      }).success
    ).toBe(false);
  });
});
