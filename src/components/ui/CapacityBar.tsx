import { StyleSheet, View } from 'react-native';
import { radii, useTheme } from '@/theme';

interface CapacityBarProps {
  value: number;
  max: number;
}

export function CapacityBar({ value, max }: CapacityBarProps) {
  const { colors } = useTheme();
  const ratio = max > 0 ? value / max : 0;
  const fill = ratio > 1 ? colors.red : ratio >= 0.95 ? colors.amber : colors.lime;
  return (
    <View
      style={[styles.track, { backgroundColor: colors.surfaceRaised }]}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max, now: Math.min(value, max) }}
    >
      <View style={[styles.fill, { width: `${Math.min(ratio, 1) * 100}%`, backgroundColor: fill }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 6, borderRadius: radii.pill, overflow: 'hidden', flex: 1 },
  fill: { height: '100%', borderRadius: radii.pill },
});
