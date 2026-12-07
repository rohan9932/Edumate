import * as React from 'react';

import { updateSettings } from '@/db/repositories/settings';
import { isGoogleOAuthConfigured, signInWithGoogle } from '@/services/googleAuth';
import {
  disconnectAndCleanupGoogleCalendar,
  syncGoogleCalendarNow,
} from '@/services/googleCalendar';
import { triggerLightHaptic } from '@/services/haptics';

export function useGoogleCalendar() {
  const [isConnecting, setIsConnecting] = React.useState(false);
  const [isSyncing, setIsSyncing] = React.useState(false);
  const [isDisconnecting, setIsDisconnecting] = React.useState(false);
  const [actionError, setActionError] = React.useState<string | null>(null);

  const isConfigured = isGoogleOAuthConfigured();

  const connect = React.useCallback(async () => {
    if (isConnecting || isSyncing) return;
    setActionError(null);
    setIsConnecting(true);
    try {
      const result = await signInWithGoogle();
      if (result.status === 'cancelled') {
        return;
      }
      updateSettings({
        googleCalendarConnected: true,
        googleAccountEmail: result.email,
        googleLastSyncError: null,
      });
      void triggerLightHaptic();
      setIsSyncing(true);
      const syncResult = await syncGoogleCalendarNow();
      if (syncResult.error) {
        setActionError(syncResult.error);
      }
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to connect Google Calendar.');
    } finally {
      setIsConnecting(false);
      setIsSyncing(false);
    }
  }, [isConnecting, isSyncing]);

  const syncNow = React.useCallback(async () => {
    if (isSyncing || isConnecting) return;
    setActionError(null);
    setIsSyncing(true);
    try {
      const result = await syncGoogleCalendarNow();
      if (result.error) {
        setActionError(result.error);
      } else {
        void triggerLightHaptic();
      }
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Sync failed.');
    } finally {
      setIsSyncing(false);
    }
  }, [isConnecting, isSyncing]);

  const disconnect = React.useCallback(
    async (removeRemoteEvents: boolean) => {
      if (isDisconnecting) return;
      setActionError(null);
      setIsDisconnecting(true);
      try {
        await disconnectAndCleanupGoogleCalendar(removeRemoteEvents);
        void triggerLightHaptic();
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Disconnect failed.');
      } finally {
        setIsDisconnecting(false);
      }
    },
    [isDisconnecting]
  );

  return {
    isConfigured,
    isConnecting,
    isSyncing,
    isDisconnecting,
    actionError,
    connect,
    syncNow,
    disconnect,
  };
}
