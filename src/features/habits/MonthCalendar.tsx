import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import type { MarkStyle } from '@/data/useSettingsStore';
import {
  canToggle,
  dayOfWeek,
  monthGrid,
  shiftMonth,
  type DayStatus,
  type GridDay,
  type HabitHistory,
  type LocalDate,
} from '@/domain';
import { WEEK_STARTS_ON } from '@/lib/config';
import { formatDayLabel, formatMonthLabel, yearMonthOf } from '@/lib/dates';

type MonthCalendarProps = {
  history: HabitHistory;
  today: LocalDate;
  markStyle: MarkStyle;
  /** Called when an editable day (today or yesterday, active) is tapped. */
  onToggleDay?: (date: LocalDate) => void;
};

const WEEKDAY_INITIALS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const STATUS_LABEL: Record<DayStatus, string> = {
  completed: 'done',
  missed: 'missed',
  pending: 'today, not done yet',
  future: 'upcoming',
  inactive: 'not tracked',
};

/** Months are compared as a single number so "is this month in range" is one comparison. */
const monthIndex = ({ year, month }: { year: number; month: number }) => year * 12 + month;

export function MonthCalendar({ history, today, markStyle, onToggleDay }: MonthCalendarProps) {
  const [visible, setVisible] = useState(() => yearMonthOf(today));

  // Navigation runs from the habit's first active month up to the current month.
  const firstStart = history.activePeriods.reduce<LocalDate>((min, p) => (p.start < min ? p.start : min), today);
  const canGoBack = monthIndex(visible) > monthIndex(yearMonthOf(firstStart));
  const canGoForward = monthIndex(visible) < monthIndex(yearMonthOf(today));

  const grid = monthGrid(history, visible.year, visible.month, today);
  const rows = toWeekRows(grid);
  const weekdays = WEEKDAY_INITIALS.map((_, i) => WEEKDAY_INITIALS[(i + WEEK_STARTS_ON) % 7]);

  return (
    <View className="gap-sm">
      <View className="flex-row items-center justify-between">
        <MonthArrow
          label="Previous month"
          glyph="‹"
          disabled={!canGoBack}
          onPress={() => setVisible((v) => shiftMonth(v.year, v.month, -1))}
        />
        <Text className="text-body font-semibold text-text" accessibilityRole="header">
          {formatMonthLabel(visible.year, visible.month)}
        </Text>
        <MonthArrow
          label="Next month"
          glyph="›"
          disabled={!canGoForward}
          onPress={() => setVisible((v) => shiftMonth(v.year, v.month, 1))}
        />
      </View>

      <View className="flex-row">
        {weekdays.map((initial, i) => (
          <Text key={i} className="flex-1 text-center text-caption text-muted" importantForAccessibility="no">
            {initial}
          </Text>
        ))}
      </View>

      {rows.map((row, r) => (
        <View key={r} className="flex-row">
          {row.map((day, c) =>
            day ? (
              <DayCell
                key={day.date}
                day={day}
                markStyle={markStyle}
                onPress={
                  onToggleDay && canToggle(day.date, history, today) ? () => onToggleDay(day.date) : undefined
                }
              />
            ) : (
              <View key={`blank-${c}`} className="flex-1 aspect-square" />
            ),
          )}
        </View>
      ))}
    </View>
  );
}

/**
 * Splits a month into week rows. Leading blanks line day 1 up under its weekday
 * (respecting WEEK_STARTS_ON); trailing blanks fill the last row to 7 cells.
 */
function toWeekRows(grid: GridDay[]): (GridDay | null)[][] {
  const first = grid[0];
  const leading = first ? (dayOfWeek(first.date) - WEEK_STARTS_ON + 7) % 7 : 0;
  const cells: (GridDay | null)[] = [...Array<null>(leading).fill(null), ...grid];
  while (cells.length % 7 !== 0) cells.push(null);

  const rows: (GridDay | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
  return rows;
}

type DayCellProps = { day: GridDay; markStyle: MarkStyle; onPress?: () => void };

function DayCell({ day, markStyle, onPress }: DayCellProps) {
  const dayNumber = Number(day.date.slice(8, 10));
  const { circle, text } = cellClasses(day.status, markStyle);
  const showCheck = day.status === 'completed' && markStyle === 'check';

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${formatDayLabel(day.date)}, ${STATUS_LABEL[day.status]}`}
      accessibilityHint={onPress ? 'Double tap to mark or unmark' : undefined}
      className="flex-1 aspect-square items-center justify-center"
    >
      {({ pressed }) => (
        <View className={`w-9 h-9 rounded-pill items-center justify-center ${circle} ${pressed ? 'opacity-60' : ''}`}>
          <Text className={`text-caption ${text}`}>{showCheck ? '✓' : dayNumber}</Text>
        </View>
      )}
    </Pressable>
  );
}

/**
 * How each status looks. Completed is a filled circle or a checkmark (user setting);
 * missed is a soft ring — never an X. Today is ringed in the accent colour.
 */
function cellClasses(status: DayStatus, markStyle: MarkStyle): { circle: string; text: string } {
  switch (status) {
    case 'completed':
      return markStyle === 'circle'
        ? { circle: 'bg-completed', text: 'text-surface font-semibold' }
        : { circle: '', text: 'text-completed text-body font-bold' };
    case 'pending':
      return { circle: 'border-2 border-accent', text: 'text-accent font-semibold' };
    case 'missed':
      return { circle: 'border border-missed', text: 'text-muted' };
    case 'future':
      return { circle: '', text: 'text-missed' };
    case 'inactive':
      return { circle: '', text: 'text-border' };
  }
}

type MonthArrowProps = { label: string; glyph: string; disabled: boolean; onPress: () => void };

function MonthArrow({ label, glyph, disabled, onPress }: MonthArrowProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      className="w-10 h-10 items-center justify-center"
    >
      <Text className={`text-title ${disabled ? 'text-border' : 'text-accent'}`}>{glyph}</Text>
    </Pressable>
  );
}
