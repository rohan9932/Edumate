import * as React from 'react';
import { View } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { cn } from '@/lib/utils';

interface ScreenShellProps {
  children: React.ReactNode;
  edges?: Edge[];
  padded?: boolean;
  className?: string;
}

/** Shared safe-area screen container with monochrome background token. */
export function ScreenShell({
  children,
  edges = ['top'],
  padded = true,
  className,
}: ScreenShellProps) {
  return (
    <SafeAreaView edges={edges} className="flex-1 bg-background">
      <View className={cn('flex-1 bg-background', padded && 'px-6', className)}>{children}</View>
    </SafeAreaView>
  );
}
