import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Claim, ClaimStatus } from '../types';
import { notificationService } from './notificationService';
import { auditService } from './auditService';

function ensureConfigured() {
  if (!isSupabaseConfigured) {
    throw new Error('Database connection is not configured.');
  }
}

export const claimService = {
  async getUserClaims(userId: string): Promise<Claim[]> {
    ensureConfigured();

    const { data, error } = await supabase
      .from('claims')
      .select('*, item:items(*)')
      .eq('claimant_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return (data as Claim[]) || [];
  },

  async getAllClaims(): Promise<Claim[]> {
    ensureConfigured();

    const { data, error } = await supabase
      .from('claims')
      .select('*, item:items(*), claimant:profiles(*), reviewer:profiles!claims_reviewed_by_fkey(*)')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return (data as Claim[]) || [];
  },

  async reviewClaim(params: {
    claimId: string;
    status: ClaimStatus;
    adminNotes: string;
    reviewerId: string;
  }): Promise<Claim> {
    ensureConfigured();
    const { claimId, status, adminNotes, reviewerId } = params;

    const { data: claimData, error: claimFetchError } = await supabase
      .from('claims')
      .select('*, item:items(*)')
      .eq('id', claimId)
      .single();

    if (claimFetchError || !claimData) throw new Error('Claim not found');

    const { data, error } = await supabase
      .from('claims')
      .update({
        status,
        admin_notes: adminNotes,
        reviewed_by: reviewerId,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', claimId)
      .select('*, item:items(*)')
      .single();

    if (error) throw new Error(error.message);

    await notificationService.createNotification({
      userId: claimData.claimant_id,
      title: `Claim Status Update: ${status.replace('_', ' ').toUpperCase()}`,
      message: `Your ownership claim for "${claimData.item?.title || 'item'}" has been updated to "${status}".`,
      type: 'claim_update',
      relatedItemId: claimData.item_id,
      relatedClaimId: claimId,
    });

    await auditService.logAction(
      `CLAIM_${status.toUpperCase()}`,
      'claims',
      claimId,
      { oldStatus: claimData.status, newStatus: status, adminNotes },
      reviewerId
    );

    return data as Claim;
  },
};
