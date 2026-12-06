import { X } from 'lucide-react-native';
import * as React from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { useSwipeLock } from '@/hooks/useSwipeLock';
import { cn } from '@/lib/utils';

interface FormDialogProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * Centered overlayed dialog modal for create/edit forms.
 * Adjusts for the on-screen keyboard, locks tab swiping while open,
 * and closes on Android system back before screen navigation.
 */
export function FormDialog({ open, onClose, title, children, className }: FormDialogProps) {
  const insets = useSafeAreaInsets();
  const { lockSwipe } = useSwipeLock();
  const popScale = useSharedValue(0.94);
  const popOpacity = useSharedValue(0);

  React.useEffect(() => {
    if (!open) {
      popScale.value = 0.94;
      popOpacity.value = 0;
      return;
    }
    popScale.value = withSpring(1, { damping: 18, stiffness: 280 });
    popOpacity.value = withTiming(1, { duration: 150 });
    return lockSwipe();
  }, [open, lockSwipe, popScale, popOpacity]);

  const cardAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: popScale.value }],
    opacity: popOpacity.value,
  }));

  return (
    <Modal
      visible={open}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}>
      <View className="flex-1 bg-black/60">
        <KeyboardAvoidingView behavior="padding" className="flex-1">
          <View
            style={{
              paddingTop: insets.top + 16,
              paddingBottom: Math.max(insets.bottom, 16),
            }}
            className="flex-1 items-center justify-center px-4">
            <Pressable
              accessibilityLabel="Close dialog"
              onPress={onClose}
              className="absolute inset-0"
            />
            <Animated.View
              style={cardAnimatedStyle}
              className={cn(
                'w-full max-w-md shrink overflow-hidden rounded-2xl border border-border bg-popover shadow-xl shadow-black/25',
                className
              )}>
              {title ? (
                <View className="shrink-0 flex-row items-center justify-between border-b border-border px-4 py-3">
                  <Text className="font-geist-semibold text-base text-foreground">{title}</Text>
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
              <ScrollView
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                bounces={false}
                className="shrink"
                contentContainerClassName="p-4">
                {children}
              </ScrollView>
            </Animated.View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}
