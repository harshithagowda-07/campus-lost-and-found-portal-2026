import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { AuditLog } from '../types';

export const auditService = {
  async logAction(
    action: string,
    entityType: string,
    entityId?: string | null,
    metadata: Record<string, any> = {},
    actorId?: string | null
  ): Promise<void> {
    if (!isSupabaseConfigured) return;

    const { error } = await supabase.from('audit_logs').insert([
      {
        actor_id: actorId,
        action,
        entity_type: entityType,
        entity_id: entityId,
        metadata,
      },
    ]);

    if (error) {
      console.warn('Failed to write audit log:', error.message);
    }
  },

  async getAuditLogs(limit = 50, offset = 0): Promise<AuditLog[]> {
    if (!isSupabaseConfigured) {
      throw new Error('Database connection is not configured.');
    }

    const { data, error } = await supabase
      .from('audit_logs')
      .select('*, actor:profiles(id, full_name, email, role)')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw new Error(error.message);
    return (data as AuditLog[]) || [];
  },
};
