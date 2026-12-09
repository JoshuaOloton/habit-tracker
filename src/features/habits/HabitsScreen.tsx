import { Link } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { useHabitsStore } from '@/data/useHabitsStore';
import { currentStreak, isArchived, longestStreak } from '@/domain';
import { Card } from '@/ui/Card';
import { Screen } from '@/ui/Screen';

export function HabitsScreen() {
  const habits = useHabitsStore((s) => s.habits);
  const today = useHabitsStore((s) => s.today);

  return (
    <Screen title="Habits">
      {habits.map((habit) => {
        const archived = isArchived(habit.history);
        const streak = currentStreak(habit.history, today);
        const best = longestStreak(habit.history, today);
        return (
          <Link key={habit.id} href={`/habit/${habit.id}`} asChild>
            <Pressable accessibilityRole="button">
              {({ pressed }) => (
                <Card
                  className={`flex-row items-center gap-md ${archived ? 'opacity-60' : ''} ${
                    pressed ? 'opacity-80' : ''
                  }`}
                >
                  <Text className="text-title">{habit.emoji}</Text>
                  <View className="flex-1">
                    <Text className="text-body font-semibold text-text">{habit.name}</Text>
                    <Text className="text-caption text-muted">
                      {/* Archived habits keep their streak, shown as paused (product decision 9). */}
                      {archived ? `Archived · paused at ${streak}` : `🔥 ${streak} · best ${best}`}
                    </Text>
                  </View>
                  <Text className="text-title text-muted">›</Text>
                </Card>
              )}
            </Pressable>
          </Link>
        );
      })}
    </Screen>
  );
}
