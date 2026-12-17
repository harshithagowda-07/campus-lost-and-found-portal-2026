import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Item, ItemFilterParams, ItemStatus, PaginatedResult } from '../types';
import { auditService } from './auditService';
import { notificationService } from './notificationService';

function ensureConfigured() {
  if (!isSupabaseConfigured) {
    throw new Error('Database connection is not configured. Please add your Supabase credentials.');
  }
}

export const itemService = {
  /**
   * Fetch items belonging strictly to the logged-in user (never other users' reports).
   */
  async getUserItems(userId: string): Promise<Item[]> {
    ensureConfigured();

    const { data, error } = await supabase
      .from('items')
      .select('*')
      .eq('reporter_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return (data as Item[]) || [];
  },

  /**
   * Fetch a single report by ID. RLS ensures non-admins can only read their own reports.
   */
  async getItemById(id: string): Promise<Item | null> {
    ensureConfigured();

    const { data, error } = await supabase
      .from('items')
      .select('*, reporter:profiles!items_reporter_id_fkey(id, full_name, email, role, department, campus_identifier)')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw new Error(error.message);
    }

    return data as Item;
  },

  /**
   * Admin-only: fetch all Lost & Found reports with submitter name, email, and details.
   */
  async getAllReportsForAdmin(params: ItemFilterParams = {}): Promise<PaginatedResult<Item>> {
    ensureConfigured();

    const {
      search = '',
      report_type = 'all',
      category = '',
      location = '',
      status = 'all',
      sortBy = 'newest',
      page = 1,
      pageSize = 50,
    } = params;

    let query = supabase
      .from('items')
      .select(
        '*, reporter:profiles!items_reporter_id_fkey(id, full_name, email, role, department, campus_identifier)',
        { count: 'exact' }
      );

    if (report_type && report_type !== 'all') {
      query = query.eq('report_type', report_type);
    }

    if (category) {
      query = query.eq('category', category);
    }

    if (location) {
      query = query.eq('location', location);
    }

    if (status && status !== 'all') {
      query = query.eq('status', status);
    }

    if (search.trim()) {
      const q = search.trim();
      query = query.or(`title.ilike.%${q}%,description.ilike.%${q}%,location.ilike.%${q}%`);
    }

    query = query.order('created_at', { ascending: sortBy === 'oldest' });

    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;
    query = query.range(from, to);

    const { data, count, error } = await query;

    if (error) throw new Error(error.message);

    const total = count || 0;
    return {
      data: (data as Item[]) || [],
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize) || 1,
    };
  },

  /**
   * Submit a new Lost or Found report. Item photo is strictly mandatory.
   */
  async createItem(
    item: Pick<
      Item,
      | 'reporter_id'
      | 'report_type'
      | 'title'
      | 'category'
      | 'description'
      | 'location'
      | 'incident_date'
      | 'approximate_time'
      | 'image_path'
      | 'private_handover_notes'
    >
  ): Promise<Item> {
    ensureConfigured();

    if (!item.image_path || !item.image_path.trim()) {
      throw new Error('Item photo is mandatory. Please upload a photo before submitting.');
    }

    const payload = {
      ...item,
      status: 'pending' as ItemStatus,
      visibility: 'restricted' as const,
    };

    const { data, error } = await supabase
      .from('items')
      .insert([payload])
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data as Item;
  },

  async deleteItem(id: string): Promise<void> {
    ensureConfigured();

    const { error } = await supabase.from('items').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },

  /**
   * Admin-only: Update report status (pending, verified, matched).
   * Note: 'returned' must go through completeHandoverByAdmin so owner verification is enforced.
   */
  async updateReportStatusByAdmin(params: {
    itemId: string;
    status: Exclude<ItemStatus, 'returned'>;
    adminId: string;
    notes?: string;
  }): Promise<Item> {
    ensureConfigured();
    const { itemId, status, adminId, notes } = params;

    const { data: existing, error: fetchErr } = await supabase
      .from('items')
      .select('*')
      .eq('id', itemId)
      .single();

    if (fetchErr || !existing) throw new Error('Report not found');

    const updatePayload: Record<string, any> = {
      status,
    };

    if (status === 'verified') {
      updatePayload.verified_by = adminId;
      updatePayload.verified_at = new Date().toISOString();
    } else if (status === 'matched') {
      updatePayload.matched_by = adminId;
      updatePayload.matched_at = new Date().toISOString();
    }

    if (notes !== undefined) {
      updatePayload.owner_verification_notes = notes;
    }

    const { data, error } = await supabase
      .from('items')
      .update(updatePayload)
      .eq('id', itemId)
      .select('*, reporter:profiles!items_reporter_id_fkey(id, full_name, email, role, department, campus_identifier)')
      .single();

    if (error) throw new Error(error.message);

    if (existing.reporter_id) {
      await notificationService.createNotification({
        userId: existing.reporter_id,
        title: `Report Status Updated: ${status.toUpperCase()}`,
        message: `Your ${existing.report_type} item report "${existing.title}" has been marked as ${status.toUpperCase()} by Campus Administration.`,
        type: 'item_update',
        relatedItemId: itemId,
      });
    }

    await auditService.logAction(
      `REPORT_STATUS_${status.toUpperCase()}`,
      'items',
      itemId,
      { oldStatus: existing.status, newStatus: status, notes },
      adminId
    );

    return data as Item;
  },

  /**
   * Admin-only: Compare & link a Lost item report with a Found item report as Matched.
   */
  async matchReportsByAdmin(params: {
    lostItemId: string;
    foundItemId: string;
    adminId: string;
    notes?: string;
  }): Promise<{ lostItem: Item; foundItem: Item }> {
    ensureConfigured();
    const { lostItemId, foundItemId, adminId, notes } = params;

    const [{ data: lost }, { data: found }] = await Promise.all([
      supabase.from('items').select('*').eq('id', lostItemId).single(),
      supabase.from('items').select('*').eq('id', foundItemId).single(),
    ]);

    if (!lost || !found) throw new Error('Both Lost and Found reports must exist.');
    if (lost.report_type !== 'lost' || found.report_type !== 'found') {
      throw new Error('Matching requires one Lost report and one Found report.');
    }

    const now = new Date().toISOString();

    const [{ data: updatedLost, error: lostErr }, { data: updatedFound, error: foundErr }] =
      await Promise.all([
        supabase
          .from('items')
          .update({
            status: 'matched',
            matched_item_id: foundItemId,
            matched_by: adminId,
            matched_at: now,
            owner_verification_notes: notes || lost.owner_verification_notes,
          })
          .eq('id', lostItemId)
          .select('*, reporter:profiles!items_reporter_id_fkey(id, full_name, email, role, department, campus_identifier)')
          .single(),
        supabase
          .from('items')
          .update({
            status: 'matched',
            matched_item_id: lostItemId,
            matched_by: adminId,
            matched_at: now,
            owner_verification_notes: notes || found.owner_verification_notes,
          })
          .eq('id', foundItemId)
          .select('*, reporter:profiles!items_reporter_id_fkey(id, full_name, email, role, department, campus_identifier)')
          .single(),
      ]);

    if (lostErr) throw new Error(lostErr.message);
    if (foundErr) throw new Error(foundErr.message);

    // Notify both submitters without exposing each other's personal data
    if (lost.reporter_id) {
      await notificationService.createNotification({
        userId: lost.reporter_id,
        title: 'Potential Match Found for Your Lost Item',
        message: `Campus Administration matched your lost item report "${lost.title}" with a found item. Please visit the Campus Security Desk with ID to verify ownership.`,
        type: 'item_update',
        relatedItemId: lostItemId,
      });
    }

    if (found.reporter_id && found.reporter_id !== lost.reporter_id) {
      await notificationService.createNotification({
        userId: found.reporter_id,
        title: 'Found Item Matched by Administration',
        message: `Your found item report "${found.title}" has been matched to a lost report. Administration is verifying the owner before handover.`,
        type: 'item_update',
        relatedItemId: foundItemId,
      });
    }

    await auditService.logAction(
      'REPORTS_MATCHED',
      'items',
      lostItemId,
      { lostItemId, foundItemId, notes },
      adminId
    );

    return {
      lostItem: updatedLost as Item,
      foundItem: updatedFound as Item,
    };
  },

  /**
   * Admin-only: Verify actual owner and complete the item handover process, marking item as Returned.
   */
  async completeHandoverByAdmin(params: {
    itemId: string;
    adminId: string;
    ownerVerified: boolean;
    verificationNotes: string;
    recipientName: string;
    recipientEmail: string;
  }): Promise<Item> {
    ensureConfigured();
    const { itemId, adminId, ownerVerified, verificationNotes, recipientName, recipientEmail } = params;

    if (!ownerVerified) {
      throw new Error('You must verify the actual owner identity before completing handover.');
    }
    if (!recipientName.trim() || !recipientEmail.trim()) {
      throw new Error('Verified owner name and email are required to complete handover.');
    }
    if (!verificationNotes.trim()) {
      throw new Error('Verification and handover notes are required.');
    }

    const { data: existing, error: fetchErr } = await supabase
      .from('items')
      .select('*')
      .eq('id', itemId)
      .single();

    if (fetchErr || !existing) throw new Error('Report not found');

    const now = new Date().toISOString();
    const handoverPayload = {
      status: 'returned' as ItemStatus,
      owner_verified: true,
      owner_verification_notes: verificationNotes.trim(),
      handover_recipient_name: recipientName.trim(),
      handover_recipient_email: recipientEmail.trim(),
      returned_by: adminId,
      resolved_at: now,
    };

    const { data: updated, error } = await supabase
      .from('items')
      .update(handoverPayload)
      .eq('id', itemId)
      .select('*, reporter:profiles!items_reporter_id_fkey(id, full_name, email, role, department, campus_identifier)')
      .single();

    if (error) throw new Error(error.message);

    // If paired with a matched report, mark the paired report returned as well
    if (existing.matched_item_id) {
      const { data: paired } = await supabase
        .from('items')
        .update(handoverPayload)
        .eq('id', existing.matched_item_id)
        .select('id, reporter_id, title')
        .single();

      if (paired?.reporter_id && paired.reporter_id !== existing.reporter_id) {
        await notificationService.createNotification({
          userId: paired.reporter_id,
          title: 'Item Handover & Return Completed',
          message: `The matched item "${paired.title}" has been verified and officially returned to its owner.`,
          type: 'return_confirmation',
          relatedItemId: paired.id,
        });
      }
    }

    if (existing.reporter_id) {
      await notificationService.createNotification({
        userId: existing.reporter_id,
        title: 'Item Officially Returned',
        message: `Ownership verification and handover for "${existing.title}" are complete. Status is now RETURNED.`,
        type: 'return_confirmation',
        relatedItemId: itemId,
      });
    }

    await auditService.logAction(
      'ITEM_HANDOVER_RETURNED',
      'items',
      itemId,
      {
        recipientName: recipientName.trim(),
        recipientEmail: recipientEmail.trim(),
        verificationNotes: verificationNotes.trim(),
        matchedItemId: existing.matched_item_id || null,
      },
      adminId
    );

    return updated as Item;
  },

  /**
   * Pure rule-based comparison helper for Admin to rank potential Lost <-> Found matches.
   */
  getPossibleMatches(targetItem: Item, pool: Item[]): Item[] {
    const oppositeType = targetItem.report_type === 'lost' ? 'found' : 'lost';
    const targetWords = targetItem.title
      .toLowerCase()
      .replace(/[^a-z0-9 ]/g, '')
      .split(/\s+/)
      .filter((w) => w.length > 2);

    return pool
      .filter((i) => i.id !== targetItem.id && i.report_type === oppositeType && i.status !== 'returned')
      .map((item) => {
        let score = 0;
        if (item.category === targetItem.category) score += 3;
        if (item.location === targetItem.location) score += 2;
        const itemText = `${item.title} ${item.description}`.toLowerCase();
        for (const word of targetWords) {
          if (itemText.includes(word)) score += 1.5;
        }
        return { item, score };
      })
      .filter((entry) => entry.score >= 2)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map((entry) => entry.item);
  },
};
