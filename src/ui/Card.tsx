import type { ReactNode } from 'react';
import { View } from 'react-native';

type CardProps = { children: ReactNode; className?: string };

export function Card({ children, className = '' }: CardProps) {
  return (
    <View className={`bg-surface border border-border rounded-card p-md ${className}`}>{children}</View>
  );
}
