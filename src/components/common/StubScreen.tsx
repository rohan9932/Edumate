import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { ScreenShell } from '@/components/layout/ScreenShell';
import { TopBar } from '@/components/layout/TopBar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { useThemePreference } from '@/hooks/useThemePreference';
import type { ThemePreference } from '@/lib/theme';

interface StubScreenProps {
  variant: 'main' | 'secondary';
  title: string;
  chunk: string;
  description: string;
}

const THEME_OPTIONS: ThemePreference[] = ['light', 'dark', 'system'];

/** Placeholder screen stub replaced by real feature screens in later chunks. */
export function StubScreen({ variant, title, chunk, description }: StubScreenProps) {
  const { preference, resolvedTheme, setPreference } = useThemePreference();

  return (
    <ScreenShell edges={variant === 'main' ? [] : ['top', 'bottom']}>
      {variant === 'secondary' ? <TopBar variant="secondary" title={title} /> : null}
      <ScrollView className="flex-1" contentContainerClassName="py-4 gap-4">
        <Card>
          <CardHeader>
            <View className="flex-row items-center justify-between gap-2">
              <CardTitle>{title}</CardTitle>
              <Badge variant="secondary">
                <Text>{chunk}</Text>
              </Badge>
            </View>
            <CardDescription>{description}</CardDescription>
          </CardHeader>
          <CardContent className="gap-3">
            {chunk === 'DSH-01' ? (
              <Button variant="outline" onPress={() => router.push('/routine')}>
                <Text>Open Routine</Text>
              </Button>
            ) : null}
            {chunk === 'SET-01' ? (
              <View className="gap-2">
                <Text variant="small">Theme Preview ({resolvedTheme})</Text>
                <View className="flex-row gap-2">
                  {THEME_OPTIONS.map((option) => (
                    <Button
                      key={option}
                      size="sm"
                      variant={preference === option ? 'default' : 'outline'}
                      onPress={() => setPreference(option)}>
                      <Text className="capitalize">{option}</Text>
                    </Button>
                  ))}
                </View>
                <Button variant="outline" onPress={() => router.push('/backup')}>
                  <Text>Open Backup</Text>
                </Button>
              </View>
            ) : null}
            {chunk === 'CRS-01' ? (
              <Button variant="outline" onPress={() => router.push('/archived-semesters')}>
                <Text>Archived Semesters</Text>
              </Button>
            ) : null}
          </CardContent>
        </Card>
      </ScrollView>
    </ScreenShell>
  );
}
