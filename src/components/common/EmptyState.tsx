import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

/** Centered monochrome empty state with optional action CTA. */
export function EmptyState({
  icon,
  title,
  subtitle,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <View className={cn('items-center justify-center px-6 py-10', className)}>
      <View className="mb-3 h-12 w-12 items-center justify-center rounded-full border border-border bg-muted">
        <Icon as={icon} size={22} className="text-muted-foreground" />
      </View>
      <Text className="font-geist-medium text-center text-sm text-foreground">{title}</Text>
      {subtitle ? (
        <Text variant="muted" className="mt-1 text-center text-xs">
          {subtitle}
        </Text>
      ) : null}
      {actionLabel && onAction ? (
        <Button variant="outline" size="sm" className="mt-4" onPress={onAction}>
          <Text>{actionLabel}</Text>
        </Button>
      ) : null}
    </View>
  );
}
