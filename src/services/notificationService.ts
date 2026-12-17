import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Notification } from '../types';

export const notificationService = {
  async getUserNotifications(userId: string): Promise<Notification[]> {
    if (!isSupabaseConfigured) return [];

    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return (data as Notification[]) || [];
  },

  async markAsRead(notificationId: string): Promise<void> {
    if (!isSupabaseConfigured) return;

    const { error } = await supabase
      .from('notifications')
      .update({ read_at: new Date().toISOString() })
      .eq('id', notificationId);

    if (error) throw new Error(error.message);
  },

  async markAllAsRead(userId: string): Promise<void> {
    if (!isSupabaseConfigured) return;

    const { error } = await supabase
      .from('notifications')
      .update({ read_at: new Date().toISOString() })
      .eq('user_id', userId)
      .is('read_at', null);

    if (error) throw new Error(error.message);
  },

  async createNotification(params: {
    userId: string;
    title: string;
    message: string;
    type: 'claim_update' | 'item_update' | 'return_confirmation' | 'moderation_action' | 'system_alert';
    relatedItemId?: string;
    relatedClaimId?: string;
  }): Promise<Notification | null> {
    if (!isSupabaseConfigured) return null;

    const { data, error } = await supabase
      .from('notifications')
      .insert([
        {
          user_id: params.userId,
          title: params.title,
          message: params.message,
          notification_type: params.type,
          related_item_id: params.relatedItemId || null,
          related_claim_id: params.relatedClaimId || null,
        },
      ])
      .select()
      .single();

    if (error) {
      console.warn('Notification insert skipped:', error.message);
      return null;
    }
    return data as Notification;
  },
};
