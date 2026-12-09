import { Stack } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { useHabitsStore } from '@/data/useHabitsStore';
import { useSettingsStore, type MarkStyle } from '@/data/useSettingsStore';
import { comebacks, completionRate, currentStreak, isArchived, longestStreak } from '@/domain';
import { Card } from '@/ui/Card';
import { SegmentedControl } from '@/ui/SegmentedControl';
import { MonthCalendar } from './MonthCalendar';

const MARK_STYLE_OPTIONS: { value: MarkStyle; label: string }[] = [
  { value: 'circle', label: '● Filled circle' },
  { value: 'check', label: '✓ Checkmark' },
];

export function HabitDetailScreen({ habitId }: { habitId: string }) {
  const habit = useHabitsStore((s) => s.habits.find((h) => h.id === habitId));
  const today = useHabitsStore((s) => s.today);
  const toggle = useHabitsStore((s) => s.toggle);
  const markStyle = useSettingsStore((s) => s.markStyle);
  const setMarkStyle = useSettingsStore((s) => s.setMarkStyle);

  if (!habit) {
    return (
      <View className="flex-1 bg-background items-center justify-center p-lg">
        <Stack.Screen options={{ title: 'Not found' }} />
        <Text className="text-body text-muted">This habit doesn't exist.</Text>
      </View>
    );
  }

  const { history } = habit;
  const archived = isArchived(history);
  const streak = currentStreak(history, today);
  const rate = completionRate(history, { start: `${today.slice(0, 8)}01`, end: today }, today).rate;

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerClassName="p-md gap-md"
    >
      <Stack.Screen options={{ title: `${habit.emoji} ${habit.name}` }} />

      {archived ? (
        <Text className="text-caption text-muted text-center">
          Archived — your streak is paused, not lost.
        </Text>
      ) : null}

      <View className="flex-row gap-sm">
        <Stat label={archived ? 'Paused at' : 'Streak'} value={`${streak}`} />
        <Stat label="Best" value={`${longestStreak(history, today)}`} />
        <Stat label="This month" value={rate === null ? '—' : `${Math.round(rate * 100)}%`} />
        <Stat label="Comebacks" value={`${comebacks(history, today).count}`} />
      </View>

      <Card>
        <MonthCalendar
          history={history}
          today={today}
          markStyle={markStyle}
          onToggleDay={(date) => toggle(habit.id, date)}
        />
        <Text className="text-caption text-muted text-center mt-sm">
          You can mark today and yesterday.
        </Text>
      </Card>

      <View className="gap-xs">
        <Text className="text-caption text-muted">Calendar marks (temporary — moves to Settings in M4)</Text>
        <SegmentedControl options={MARK_STYLE_OPTIONS} value={markStyle} onChange={setMarkStyle} />
      </View>
    </ScrollView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card className="flex-1 items-center px-xs">
      <Text className="text-title font-bold text-text">{value}</Text>
      <Text className="text-caption text-muted" numberOfLines={1}>
        {label}
      </Text>
    </Card>
  );
}
