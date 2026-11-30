import * as React from 'react';
import { Pressable, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

export type ToastVariant = 'default' | 'destructive';

interface ToastState {
  id: number;
  message: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  showToast: (message: string, options?: { variant?: ToastVariant; durationMs?: number }) => void;
  hideToast: () => void;
}

const ToastContext = React.createContext<ToastContextValue | null>(null);

/** Non-blocking monochrome feedback banner provider and host. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = React.useState<ToastState | null>(null);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();

  const hideToast = React.useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = React.useCallback(
    (message: string, options?: { variant?: ToastVariant; durationMs?: number }) => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      const durationMs = options?.durationMs ?? 2600;
      const nextId = Date.now();
      setToast({ id: nextId, message, variant: options?.variant ?? 'default' });
      timerRef.current = setTimeout(() => {
        setToast((current) => (current?.id === nextId ? null : current));
        timerRef.current = null;
      }, durationMs);
    },
    []
  );

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const value = React.useMemo<ToastContextValue>(
    () => ({ showToast, hideToast }),
    [showToast, hideToast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast ? (
        <View
          pointerEvents="box-none"
          style={{ bottom: insets.bottom + 72 }}
          className="absolute left-4 right-4 z-50 items-center">
          <Animated.View
            key={toast.id}
            entering={FadeInDown.duration(180)}
            exiting={FadeOutDown.duration(150)}
            className="w-full max-w-md">
            <Pressable
              onPress={hideToast}
              accessibilityRole="alert"
              className={cn(
                'rounded-lg border px-4 py-3 shadow-md shadow-black/15',
                toast.variant === 'destructive'
                  ? 'border-destructive bg-destructive'
                  : 'border-border bg-primary'
              )}>
              <Text
                className={cn(
                  'text-center text-sm font-medium',
                  toast.variant === 'destructive' ? 'text-white' : 'text-primary-foreground'
                )}>
                {toast.message}
              </Text>
            </Pressable>
          </Animated.View>
        </View>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = React.useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used inside ToastProvider.');
  }
  return ctx;
}
