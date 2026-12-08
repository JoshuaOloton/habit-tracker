import { Text, View } from 'react-native';
import { getMockHabits } from '@/data/mockHabits';
import { currentStreak, dayStatus, isArchived } from '@/domain';
import { formatDayLabel, getToday } from '@/lib/dates';
import { Card } from '@/ui/Card';
import { Screen } from '@/ui/Screen';

export function TodayScreen() {
  const today = getToday();
  const habits = getMockHabits(today).filter((h) => !isArchived(h.history));

  return (
    <Screen title="Today" subtitle={formatDayLabel(today)}>
      {habits.map((habit) => {
        const done = dayStatus(today, habit.history, today) === 'completed';
        const streak = currentStreak(habit.history, today);
        return (
          <Card key={habit.id} className="flex-row items-center gap-md">
            <Text className="text-title">{habit.emoji}</Text>
            <View className="flex-1">
              <Text className="text-body font-semibold text-text">{habit.name}</Text>
              {streak > 0 ? <Text className="text-caption text-muted">🔥 {streak} day streak</Text> : null}
            </View>
            <Text
              className={`text-caption font-semibold px-sm py-xs rounded-pill overflow-hidden ${
                done ? 'bg-completed text-surface' : 'bg-inactive text-muted'
              }`}
            >
              {done ? 'Done' : 'To do'}
            </Text>
          </Card>
        );
      })}
    </Screen>
  );
}
