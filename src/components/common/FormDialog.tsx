import { X } from 'lucide-react-native';
import * as React from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Separator } from '@/components/ui/separator';
import { Text } from '@/components/ui/text';
import { useSwipeLock } from '@/hooks/useSwipeLock';
import { cn } from '@/lib/utils';

export interface FormDialogSection {
  key?: string;
  title: string;
  description?: string;
  content: React.ReactNode;
}

interface FormDialogProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  sections?: FormDialogSection[];
  children?: React.ReactNode;
  className?: string;
}

/**
 * Centered overlayed dialog modal for create/edit forms.
 * Adjusts for the on-screen keyboard, locks tab swiping while open,
 * and closes on Android system back before screen navigation.
 */
export function FormDialog({
  open,
  onClose,
  title,
  sections,
  children,
  className,
}: FormDialogProps) {
  const insets = useSafeAreaInsets();
  const { lockSwipe } = useSwipeLock();

  React.useEffect(() => {
    if (!open) return;
    return lockSwipe();
  }, [open, lockSwipe]);

  return (
    <Modal
      visible={open}
      transparent
      animationType="none"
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
            <View
              className={cn(
                'w-full max-w-md shrink overflow-hidden rounded-2xl border border-border/80 bg-popover shadow-none',
                className
              )}>
              {title ? (
                <View className="shrink-0 flex-row items-center justify-between border-b border-border/60 px-4 py-3">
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
              <ScrollView
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                bounces={false}
                className="shrink"
                contentContainerClassName="p-4">
                {sections && sections.length > 0 ? (
                  <View className="gap-4">
                    {sections.map((section, index) => (
                      <React.Fragment key={section.key ?? section.title}>
                        {index > 0 ? <Separator /> : null}
                        <View className="gap-3">
                          <View className="gap-0.5">
                            <Text className="font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                              {section.title}
                            </Text>
                            {section.description ? (
                              <Text variant="muted" className="text-xs">
                                {section.description}
                              </Text>
                            ) : null}
                          </View>
                          {section.content}
                        </View>
                      </React.Fragment>
                    ))}
                    {children}
                  </View>
                ) : (
                  children
                )}
              </ScrollView>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}
