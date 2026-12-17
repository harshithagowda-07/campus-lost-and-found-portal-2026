import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { AdminStats, Profile, UserRole } from '../types';
import { auditService } from './auditService';

function ensureConfigured() {
  if (!isSupabaseConfigured) {
    throw new Error('Database connection is not configured.');
  }
}

export const adminService = {
  async getStats(): Promise<AdminStats> {
    ensureConfigured();

    const [
      { count: totalReports },
      { count: totalLostReports },
      { count: totalFoundReports },
      { count: pendingReports },
      { count: verifiedReports },
      { count: matchedReports },
      { count: returnedItems },
    ] = await Promise.all([
      supabase.from('items').select('*', { count: 'exact', head: true }),
      supabase.from('items').select('*', { count: 'exact', head: true }).eq('report_type', 'lost'),
      supabase.from('items').select('*', { count: 'exact', head: true }).eq('report_type', 'found'),
      supabase.from('items').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
      supabase.from('items').select('*', { count: 'exact', head: true }).eq('status', 'verified'),
      supabase.from('items').select('*', { count: 'exact', head: true }).eq('status', 'matched'),
      supabase.from('items').select('*', { count: 'exact', head: true }).eq('status', 'returned'),
    ]);

    return {
      totalReports: totalReports || 0,
      totalLostReports: totalLostReports || 0,
      totalFoundReports: totalFoundReports || 0,
      pendingReports: pendingReports || 0,
      verifiedReports: verifiedReports || 0,
      matchedReports: matchedReports || 0,
      returnedItems: returnedItems || 0,
    };
  },

  async getUsers(search = ''): Promise<Profile[]> {
    ensureConfigured();

    let query = supabase.from('profiles').select('*').order('created_at', { ascending: false });

    if (search.trim()) {
      const q = search.trim();
      query = query.or(`full_name.ilike.%${q}%,email.ilike.%${q}%`);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data as Profile[]) || [];
  },

  async updateUserRole(
    targetUserId: string,
    newRole: UserRole,
    adminActorId: string
  ): Promise<Profile> {
    ensureConfigured();

    // Last admin protection check
    if (newRole !== 'admin') {
      const { data: targetProfile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', targetUserId)
        .single();

      if (targetProfile?.role === 'admin') {
        const { count: adminCount } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .eq('role', 'admin');

        if ((adminCount || 0) <= 1) {
          throw new Error('Safety policy: Cannot demote the last remaining administrator.');
        }
      }
    }

    const { data, error } = await supabase
      .from('profiles')
      .update({ role: newRole, updated_at: new Date().toISOString() })
      .eq('id', targetUserId)
      .select()
      .single();

    if (error) throw new Error(error.message);

    await auditService.logAction(
      'USER_ROLE_UPDATED',
      'profiles',
      targetUserId,
      { newRole },
      adminActorId
    );

    return data as Profile;
  },
};
