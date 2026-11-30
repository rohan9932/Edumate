import { router } from 'expo-router';
import { BookOpen, Calendar, CheckSquare, Plus, X } from 'lucide-react-native';
import * as React from 'react';
import { BackHandler, Pressable, View } from 'react-native';

import { FloatingAddButton } from '@/components/common/FloatingAddButton';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';

const QUICK_ADD_ITEMS = [
  { label: 'New Task', icon: CheckSquare, route: '/quick-add/task' },
  { label: 'New Topic', icon: BookOpen, route: '/quick-add/topic' },
  { label: 'New Exam', icon: Calendar, route: '/quick-add/exam' },
] as const;

/** Shared Quick-Add FAB and floating menu (PD-11: used on Tasks and Courses screens). */
export function QuickAddMenu() {
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    if (!open) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setOpen(false);
      return true;
    });
    return () => sub.remove();
  }, [open]);

  return (
    <>
      {open ? (
        <Pressable
          onPress={() => setOpen(false)}
          accessibilityLabel="Close quick add menu"
          className="absolute inset-0 bg-black/40"
        />
      ) : null}

      {open ? (
        <View className="absolute bottom-20 right-4 items-end gap-2.5">
          {QUICK_ADD_ITEMS.map((item) => (
            <Pressable
              key={item.route}
              onPress={() => {
                setOpen(false);
                router.push(item.route);
              }}
              accessibilityRole="button"
              accessibilityLabel={item.label}
              className="flex-row items-center gap-2.5 rounded-full border border-border bg-card px-4 py-2.5 shadow-md shadow-black/20 active:bg-accent">
              <Icon as={item.icon} size={16} className="text-foreground" />
              <Text className="font-geist-medium text-sm text-foreground">{item.label}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      <FloatingAddButton
        icon={open ? X : Plus}
        onPress={() => setOpen((prev) => !prev)}
        accessibilityLabel={open ? 'Close quick add' : 'Quick add'}
      />
    </>
  );
}
