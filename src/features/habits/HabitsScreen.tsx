import { Text, View } from 'react-native';
import { getMockHabits } from '@/data/mockHabits';
import { currentStreak, isArchived, longestStreak } from '@/domain';
import { getToday } from '@/lib/dates';
import { Card } from '@/ui/Card';
import { Screen } from '@/ui/Screen';

export function HabitsScreen() {
  const today = getToday();
  const habits = getMockHabits(today);

  return (
    <Screen title="Habits">
      {habits.map((habit) => {
        const archived = isArchived(habit.history);
        const streak = currentStreak(habit.history, today);
        const best = longestStreak(habit.history, today);
        return (
          <Card key={habit.id} className={`flex-row items-center gap-md ${archived ? 'opacity-60' : ''}`}>
            <Text className="text-title">{habit.emoji}</Text>
            <View className="flex-1">
              <Text className="text-body font-semibold text-text">{habit.name}</Text>
              <Text className="text-caption text-muted">
                {/* Archived habits keep their streak, shown as paused (product decision 9). */}
                {archived ? `Archived · paused at ${streak}` : `🔥 ${streak} · best ${best}`}
              </Text>
            </View>
          </Card>
        );
      })}
    </Screen>
  );
}
