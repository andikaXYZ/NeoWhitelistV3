// Real-time utilities using Supabase Realtime
import { RealtimeChannel, RealtimePostgresChangesPayload } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { logger } from './logger';

export type RealtimeEvent = 'INSERT' | 'UPDATE' | 'DELETE' | '*';

interface SubscriptionConfig {
  table: string;
  event: RealtimeEvent;
  filter?: string;
  callback: (payload: RealtimePostgresChangesPayload<any>) => void;
}

class RealtimeManager {
  private channels: Map<string, RealtimeChannel> = new Map();

  /**
   * Subscribe to real-time updates on a table
   */
  subscribe(config: SubscriptionConfig): () => void {
    const { table, event, filter, callback } = config;
    const channelName = `${table}_${event}_${filter || 'all'}`;

    // Check if already subscribed
    if (this.channels.has(channelName)) {
      logger.warn(`Already subscribed to ${channelName}`, { context: 'RealtimeManager' });
      return () => this.unsubscribe(channelName);
    }

    // Create channel
    const channel = supabase.channel(channelName);

    // Setup postgres changes listener
    channel.on(
      'postgres_changes',
      {
        event,
        schema: 'public',
        table,
        filter,
      } as any, // Type assertion needed due to Supabase type limitations
      (payload: RealtimePostgresChangesPayload<any>) => {
        try {
          callback(payload);
        } catch (error) {
          logger.error(`Error in realtime callback for ${channelName}`, error, {
            context: 'RealtimeManager',
          });
        }
      }
    );

    // Subscribe
    channel.subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        logger.info(`Subscribed to ${channelName}`, { context: 'RealtimeManager' });
      } else if (status === 'CHANNEL_ERROR') {
        logger.error(`Channel error for ${channelName}`, null, { context: 'RealtimeManager' });
      }
    });

    this.channels.set(channelName, channel);

    // Return unsubscribe function
    return () => this.unsubscribe(channelName);
  }

  /**
   * Unsubscribe from a channel
   */
  async unsubscribe(channelName: string): Promise<void> {
    const channel = this.channels.get(channelName);
    if (channel) {
      await supabase.removeChannel(channel);
      this.channels.delete(channelName);
      logger.info(`Unsubscribed from ${channelName}`, { context: 'RealtimeManager' });
    }
  }

  /**
   * Unsubscribe from all channels
   */
  async unsubscribeAll(): Promise<void> {
    for (const channelName of this.channels.keys()) {
      await this.unsubscribe(channelName);
    }
  }

  /**
   * Get active subscriptions count
   */
  getActiveSubscriptionsCount(): number {
    return this.channels.size;
  }
}

// Export singleton instance
export const realtimeManager = new RealtimeManager();

/**
 * Hook-friendly utility functions
 */

/**
 * Subscribe to waitlist entry changes for an organization
 */
export function subscribeToWaitlistChanges(
  organizationId: string,
  callback: (payload: any) => void
): () => void {
  return realtimeManager.subscribe({
    table: 'waitlist_entries',
    event: '*',
    filter: `organization_id=eq.${organizationId}`,
    callback,
  });
}

/**
 * Subscribe to new waitlist signups
 */
export function subscribeToNewSignups(
  organizationId: string,
  callback: (payload: any) => void
): () => void {
  return realtimeManager.subscribe({
    table: 'waitlist_entries',
    event: 'INSERT',
    filter: `organization_id=eq.${organizationId}`,
    callback,
  });
}

/**
 * Subscribe to analytics events
 */
export function subscribeToAnalytics(
  organizationId: string,
  callback: (payload: any) => void
): () => void {
  return realtimeManager.subscribe({
    table: 'analytics_events',
    event: 'INSERT',
    filter: `organization_id=eq.${organizationId}`,
    callback,
  });
}

/**
 * Subscribe to email campaign updates
 */
export function subscribeToEmailCampaigns(
  organizationId: string,
  callback: (payload: any) => void
): () => void {
  return realtimeManager.subscribe({
    table: 'email_campaigns',
    event: '*',
    filter: `organization_id=eq.${organizationId}`,
    callback,
  });
}
