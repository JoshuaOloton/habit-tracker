import { Text, View } from 'react-native';
import { useHabitsStore } from '@/data/useHabitsStore';
import { comebacks, completionRate, isArchived } from '@/domain';
import { Card } from '@/ui/Card';
import { Screen } from '@/ui/Screen';

export function InsightsScreen() {
  const allHabits = useHabitsStore((s) => s.habits);
  const today = useHabitsStore((s) => s.today);
  const habits = allHabits.filter((h) => !isArchived(h.history));
  const thisMonth = { start: `${today.slice(0, 8)}01`, end: today };

  return (
    <Screen title="Insights">
      <Card>
        <Text className="text-body font-semibold text-text">More insights are coming</Text>
        <Text className="text-caption text-muted mt-xs">
          Heatmaps and weekly reviews arrive in a later milestone. For now: this month at a glance.
        </Text>
      </Card>

      {habits.map((habit) => {
        const { completed, total, rate } = completionRate(habit.history, thisMonth, today);
        const comebackCount = comebacks(habit.history, today).count;
        return (
          <Card key={habit.id} className="flex-row items-center gap-md">
            <Text className="text-title">{habit.emoji}</Text>
            <View className="flex-1">
              <Text className="text-body font-semibold text-text">{habit.name}</Text>
              {comebackCount > 0 ? (
                <Text className="text-caption text-muted">
                  {comebackCount} comeback{comebackCount > 1 ? 's' : ''} 💪
                </Text>
              ) : null}
            </View>
            <Text className="text-body font-semibold text-text">
              {rate === null ? '—' : `${Math.round(rate * 100)}%`}
              <Text className="text-caption text-muted"> {completed}/{total}</Text>
            </Text>
          </Card>
        );
      })}
    </Screen>
  );
}
