import { X } from 'lucide-react-native';
import * as React from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { useSwipeLock } from '@/hooks/useSwipeLock';
import { cn } from '@/lib/utils';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  scrollable?: boolean;
  className?: string;
}

/**
 * Accessible bottom sheet modal that locks tab swiping while open and
 * closes on Android system back before screen navigation.
 */
export function BottomSheet({
  open,
  onClose,
  title,
  children,
  scrollable = false,
  className,
}: BottomSheetProps) {
  const insets = useSafeAreaInsets();
  const { lockSwipe } = useSwipeLock();

  React.useEffect(() => {
    if (!open) return;
    return lockSwipe();
  }, [open, lockSwipe]);

  const body = scrollable ? (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      className="max-h-[75vh]">
      {children}
    </ScrollView>
  ) : (
    children
  );

  return (
    <Modal
      visible={open}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 justify-end">
        <Pressable
          accessibilityLabel="Close sheet"
          onPress={onClose}
          className="flex-1 bg-black/50"
        />
        <View
          style={{ paddingBottom: Math.max(insets.bottom, 16) }}
          className={cn(
            'rounded-t-2xl border-t border-border bg-card px-4 pt-3',
            className
          )}>
          <View className="mb-2 items-center">
            <View className="h-1 w-10 rounded-full bg-muted" />
          </View>
          {title ? (
            <View className="mb-3 flex-row items-center justify-between border-b border-border pb-2">
              <Text className="font-semibold text-base text-foreground">{title}</Text>
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9"
                accessibilityLabel="Close"
                onPress={onClose}>
                <Icon as={X} size={18} className="text-muted-foreground" />
              </Button>
            </View>
          ) : null}
          {body}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
