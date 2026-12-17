import { describe, it, expect } from 'vitest';
import { claimSchema } from '../schemas/claimSchema';
import { itemService } from '../services/itemService';

describe('Admin Verification & Handover Guards', () => {
  it('validates claim schema evidence rules', () => {
    const valid = {
      ownership_explanation: 'This is my black backpack left after Tuesday lecture in Classroom Block A.',
      private_verification_details: 'The front zipper pocket holds a student ID STU-4412 and a green notebook.',
    };
    expect(claimSchema.safeParse(valid).success).toBe(true);

    const invalid = {
      ownership_explanation: 'It belongs to me because I lost it yesterday.',
      private_verification_details: 'mine',
    };
    expect(claimSchema.safeParse(invalid).success).toBe(false);
  });

  it('requires Supabase configuration and owner verification before completing handover', async () => {
    await expect(
      itemService.completeHandoverByAdmin({
        itemId: 'item-1',
        adminId: 'admin-1',
        ownerVerified: false,
        verificationNotes: 'Attempt without verifying owner',
        recipientName: 'Jordan Chen',
        recipientEmail: 'jchen@campus.edu',
      })
    ).rejects.toThrow();
  });
});
