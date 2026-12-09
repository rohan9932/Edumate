import { router } from 'expo-router';
import { Bell, ChevronLeft, Settings } from 'lucide-react-native';
import * as React from 'react';
import { BackHandler, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

interface TopBarMainProps {
  variant: 'main';
  title: string;
  className?: string;
}

interface TopBarSecondaryProps {
  variant: 'secondary';
  title: string;
  onBack?: () => void;
  rightSlot?: React.ReactNode;
  className?: string;
}

export type TopBarProps = TopBarMainProps | TopBarSecondaryProps;

function handleSecondaryBack(onBack?: () => void) {
  if (onBack) {
    onBack();
    return;
  }
  if (router.canGoBack()) {
    router.back();
    return;
  }
  router.replace('/');
}

/** Shared top header bar: fixed above main tabs or rendered with back button on secondary screens. */
export function TopBar(props: TopBarProps) {
  const isSecondary = props.variant === 'secondary';
  const onBack = isSecondary ? props.onBack : undefined;

  React.useEffect(() => {
    if (!isSecondary) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (onBack || !router.canGoBack()) {
        handleSecondaryBack(onBack);
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [isSecondary, onBack]);

  if (props.variant === 'main') {
    return (
      <View
        className={cn(
          'h-14 flex-row items-center justify-between border-b border-border/60 bg-background',
          props.className
        )}>
        <Text className="font-bold tracking-tight text-2xl text-foreground" numberOfLines={1}>
          {props.title}
        </Text>
        <View className="flex-row items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10"
            accessibilityLabel="Notifications"
            onPress={() => router.push('/notifications')}>
            <Icon as={Bell} size={20} className="text-foreground" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10"
            accessibilityLabel="Settings"
            onPress={() => router.push('/settings')}>
            <Icon as={Settings} size={20} className="text-foreground" />
          </Button>
        </View>
      </View>
    );
  }

  return (
    <View
      className={cn(
        'h-14 flex-row items-center justify-between border-b border-border bg-background',
        props.className
      )}>
      <View className="flex-1 flex-row items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="-ml-2 h-10 w-10"
          accessibilityLabel="Back"
          onPress={() => handleSecondaryBack(props.onBack)}>
          <Icon as={ChevronLeft} size={22} strokeWidth={1.75} className="text-foreground" />
        </Button>
        <Text className="flex-1 font-bold text-lg text-foreground" numberOfLines={1}>
          {props.title}
        </Text>
      </View>
      {props.rightSlot ? <View className="flex-row items-center">{props.rightSlot}</View> : null}
    </View>
  );
}
