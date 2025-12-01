// Custom hook for real-time subscriptions
import { useEffect, useRef } from 'react';
import { subscribeToWaitlistChanges, subscribeToNewSignups, subscribeToAnalytics } from '../utils/realtime';
import { logger } from '../utils/logger';

/**
 * Hook to subscribe to real-time waitlist changes
 */
export function useWaitlistRealtime(
  organizationId: string | null,
  onUpdate: () => void,
  enabled = true
) {
  const unsubscribeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!organizationId || !enabled) return;

    logger.info(`Setting up real-time subscription for org: ${organizationId}`, {
      context: 'useWaitlistRealtime',
    });

    unsubscribeRef.current = subscribeToWaitlistChanges(organizationId, (payload) => {
      logger.debug('Waitlist change detected', payload);
      onUpdate();
    });

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
        unsubscribeRef.current = null;
      }
    };
  }, [organizationId, enabled, onUpdate]);
}

/**
 * Hook to subscribe to new signups only
 */
export function useNewSignupsRealtime(
  organizationId: string | null,
  onNewSignup: (data: any) => void,
  enabled = true
) {
  const unsubscribeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!organizationId || !enabled) return;

    logger.info(`Setting up new signups real-time for org: ${organizationId}`, {
      context: 'useNewSignupsRealtime',
    });

    unsubscribeRef.current = subscribeToNewSignups(organizationId, (payload) => {
      logger.debug('New signup detected', payload);
      onNewSignup(payload.new);
    });

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
        unsubscribeRef.current = null;
      }
    };
  }, [organizationId, enabled, onNewSignup]);
}

/**
 * Hook to subscribe to analytics events
 */
export function useAnalyticsRealtime(
  organizationId: string | null,
  onEvent: () => void,
  enabled = true
) {
  const unsubscribeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!organizationId || !enabled) return;

    logger.info(`Setting up analytics real-time for org: ${organizationId}`, {
      context: 'useAnalyticsRealtime',
    });

    unsubscribeRef.current = subscribeToAnalytics(organizationId, (payload) => {
      logger.debug('Analytics event detected', payload);
      onEvent();
    });

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
        unsubscribeRef.current = null;
      }
    };
  }, [organizationId, enabled, onEvent]);
}
