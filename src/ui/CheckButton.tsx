import { Pressable, Text, View } from 'react-native';

type CheckButtonProps = {
  checked: boolean;
  onPress: () => void;
  /** Read by screen readers, e.g. "Read 10 pages". */
  label: string;
  disabled?: boolean;
};

/** A round check target. The pressable area is 48×48 even though the circle is smaller. */
export function CheckButton({ checked, onPress, label, disabled = false }: CheckButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={8}
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled }}
      accessibilityLabel={label}
      className="w-12 h-12 items-center justify-center"
    >
      {({ pressed }) => (
        <View
          className={`w-9 h-9 rounded-pill items-center justify-center border-2 ${
            checked ? 'bg-completed border-completed' : 'border-missed'
          } ${pressed ? 'opacity-60' : ''}`}
        >
          {checked ? <Text className="text-surface text-body font-bold">✓</Text> : null}
        </View>
      )}
    </Pressable>
  );
}
