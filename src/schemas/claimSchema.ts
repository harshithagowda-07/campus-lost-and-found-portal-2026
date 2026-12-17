import { z } from 'zod';

export const claimSchema = z.object({
  ownership_explanation: z
    .string()
    .min(10, 'Please explain how you came to own or lose this item (minimum 10 characters)')
    .max(1000, 'Explanation cannot exceed 1000 characters'),
  private_verification_details: z
    .string()
    .min(10, 'Please provide distinct identifying features not publicly visible (minimum 10 characters)')
    .max(1500, 'Verification details cannot exceed 1500 characters'),
});

export type ClaimFormData = z.infer<typeof claimSchema>;
