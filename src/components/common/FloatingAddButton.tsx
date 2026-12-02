import { Plus, type LucideIcon } from 'lucide-react-native';
import * as React from 'react';
import { Pressable } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { cn } from '@/lib/utils';

interface FloatingAddButtonProps {
  onPress: () => void;
  icon?: LucideIcon;
  accessibilityLabel?: string;
  className?: string;
  children?: React.ReactNode;
}

/** Monochrome floating action button (h-12 w-12) using primary tokens. */
export function FloatingAddButton({
  onPress,
  icon = Plus,
  accessibilityLabel = 'Quick add',
  className,
  children,
}: FloatingAddButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      className={cn(
        'absolute bottom-4 right-4 h-12 w-12 items-center justify-center rounded-full bg-primary shadow-md shadow-black/20 active:bg-primary/90',
        className
      )}>
      {children ?? <Icon as={icon} size={22} className="text-primary-foreground" />}
    </Pressable>
  );
}
