import type { ReactNode } from 'react';
import { Platform, ScrollView, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type ScreenProps = { title: string; subtitle?: string; children: ReactNode };

/**
 * A scrolling tab screen with a large title.
 * iOS: `contentInsetAdjustmentBehavior="automatic"` keeps content clear of the status bar
 * and the native tab bar. Android ignores that prop and draws edge-to-edge, so we add the
 * top safe-area inset ourselves.
 */
export function Screen({ title, subtitle, children }: ScreenProps) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerClassName="px-md pb-xl gap-sm"
      contentContainerStyle={{ paddingTop: (Platform.OS === 'android' ? insets.top : 0) + 16 }}
    >
      {subtitle ? <Text className="text-caption text-muted uppercase">{subtitle}</Text> : null}
      <Text className="text-display font-bold text-text mb-sm">{title}</Text>
      {children}
    </ScrollView>
  );
}
