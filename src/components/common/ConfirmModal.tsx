import * as React from "react";
import { Modal, Pressable, View } from "react-native";

import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { useSwipeLock } from "@/hooks/useSwipeLock";

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Compact destructive or warning confirmation dialog. */
export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const { lockSwipe } = useSwipeLock();

  React.useEffect(() => {
    if (!open) return;
    return lockSwipe();
  }, [open, lockSwipe]);

  if (!open) return null;

  return (
    <Modal
      visible={open}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onCancel}
    >
      <View className="flex-1 items-center justify-center bg-black/50 px-4">
        <Pressable
          accessibilityLabel="Close dialog"
          onPress={onCancel}
          className="absolute inset-0"
        />
        <View className="w-[82%] max-w-xs gap-4 rounded-2xl border border-border bg-card p-5 shadow-lg">
          <View className="items-start gap-1.5">
            <Text className="font-semibold text-left text-base text-foreground">
              {title}
            </Text>
            <Text variant="muted" className="text-left text-sm">
              {description}
            </Text>
          </View>
          <View className="flex-row items-center justify-end gap-2">
            <Button variant="ghost" size="sm" onPress={onCancel}>
              <Text>{cancelLabel}</Text>
            </Button>
            <Button
              variant={destructive ? "destructive" : "default"}
              size="sm"
              onPress={onConfirm}
            >
              <Text>{confirmLabel}</Text>
            </Button>
          </View>
        </View>
      </View>
    </Modal>
  );
}
