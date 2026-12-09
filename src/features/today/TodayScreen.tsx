import { Link } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { useHabitsStore } from '@/data/useHabitsStore';
import type { Habit } from '@/data/mockHabits';
import { currentStreak, dayStatus, isArchived, type LocalDate } from '@/domain';
import { formatDayLabel } from '@/lib/dates';
import { Card } from '@/ui/Card';
import { CheckButton } from '@/ui/CheckButton';
import { Screen } from '@/ui/Screen';

export function TodayScreen() {
  // Select stable references only; filtering in the selector would return a new array every render.
  const allHabits = useHabitsStore((s) => s.habits);
  const today = useHabitsStore((s) => s.today);
  const toggle = useHabitsStore((s) => s.toggle);

  const habits = allHabits.filter((h) => !isArchived(h.history));
  const doneCount = habits.filter((h) => dayStatus(today, h.history, today) === 'completed').length;

  return (
    <Screen title="Today" subtitle={formatDayLabel(today)}>
      {habits.length === 0 ? (
        <Card>
          <Text className="text-body text-muted">No active habits yet.</Text>
        </Card>
      ) : (
        <ProgressSummary done={doneCount} total={habits.length} />
      )}

      {habits.map((habit) => (
        <TodayRow key={habit.id} habit={habit} today={today} onToggle={() => toggle(habit.id, today)} />
      ))}
    </Screen>
  );
}

function ProgressSummary({ done, total }: { done: number; total: number }) {
  const allDone = done === total;
  return (
    <Card className="gap-sm">
      <Text className="text-body font-semibold text-text">
        {allDone ? 'All done for today 🎉' : `${done} of ${total} done`}
      </Text>
      <View className="h-2 bg-inactive rounded-pill overflow-hidden">
        <View className="h-2 bg-completed rounded-pill" style={{ width: `${(done / total) * 100}%` }} />
      </View>
    </Card>
  );
}

type TodayRowProps = { habit: Habit; today: LocalDate; onToggle: () => void };

function TodayRow({ habit, today, onToggle }: TodayRowProps) {
  const done = dayStatus(today, habit.history, today) === 'completed';
  const streak = currentStreak(habit.history, today);

  return (
    <Link href={`/habit/${habit.id}`} asChild>
      <Pressable accessibilityRole="button" accessibilityHint="Opens the habit's calendar">
        {({ pressed }) => (
          <Card className={`flex-row items-center gap-md py-sm ${pressed ? 'opacity-80' : ''}`}>
            <Text className="text-title">{habit.emoji}</Text>
            <View className="flex-1">
              <Text className={`text-body font-semibold ${done ? 'text-muted' : 'text-text'}`}>{habit.name}</Text>
              <Text className="text-caption text-muted">
                {streak > 0 ? `🔥 ${streak} day streak` : 'Start a streak today'}
              </Text>
            </View>
            <CheckButton checked={done} onPress={onToggle} label={habit.name} />
          </Card>
        )}
      </Pressable>
    </Link>
  );
}
