import * as React from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useSwipeLock } from "@/hooks/useSwipeLock";
import { cn } from "@/lib/utils";
import { Text as RNText } from "react-native";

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

/** Compact destructive or warning confirmation dialog built on AlertDialog. */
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

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => (!next ? onCancel() : undefined)}
    >
      <AlertDialogContent className="w-[82%] max-w-xs gap-4 rounded-2xl bg-card p-5">
        <AlertDialogHeader className="items-start gap-1.5">
          <AlertDialogTitle className="font-geist-semibold text-left text-base">
            {title}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-left text-sm">
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-row justify-end gap-2">
          <AlertDialogCancel
            onPress={onCancel}
            className="h-9 items-center justify-center border-0 px-3 active:bg-accent"
          >
            <RNText
              style={{ fontSize: 14, textAlign: "center", color: "#000000" }}
            >
              {cancelLabel}
            </RNText>
          </AlertDialogCancel>
          <AlertDialogAction
            onPress={onConfirm}
            className={cn(
              "h-9 items-center justify-center px-3",
              destructive && "bg-destructive active:bg-destructive/90",
            )}
          >
            <RNText
              style={{
                fontSize: 14,
                textAlign: "center",
                color: destructive ? "#ffffff" : undefined,
              }}
            >
              {confirmLabel}
            </RNText>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
