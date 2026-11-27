import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { useTheme, type ColorToken } from '@/theme';

type MciName = ComponentProps<typeof MaterialCommunityIcons>['name'];
type IonName = ComponentProps<typeof Ionicons>['name'];

/**
 * Single source of icons used in the app, so screens reference semantic names
 * instead of icon-font glyphs.
 */
const ICONS = {
  back: { set: 'ion', name: 'arrow-back' },
  forward: { set: 'ion', name: 'arrow-forward' },
  chevronRight: { set: 'ion', name: 'chevron-forward' },
  close: { set: 'ion', name: 'close' },
  eye: { set: 'ion', name: 'eye-outline' },
  eyeOff: { set: 'ion', name: 'eye-off-outline' },
  clear: { set: 'ion', name: 'close-circle' },
  wrench: { set: 'mci', name: 'wrench' },
  alert: { set: 'mci', name: 'alert-circle' },
  warning: { set: 'mci', name: 'alert' },
  check: { set: 'ion', name: 'checkmark' },
  checkCircle: { set: 'mci', name: 'check-circle' },
  live: { set: 'mci', name: 'access-point' },
  bus: { set: 'mci', name: 'bus' },
  busSide: { set: 'mci', name: 'bus-side' },
  people: { set: 'mci', name: 'account-group' },
  map: { set: 'mci', name: 'map-outline' },
  navigate: { set: 'mci', name: 'navigation-variant' },
  phone: { set: 'mci', name: 'phone' },
  turnRight: { set: 'mci', name: 'arrow-top-right-thick' },
  note: { set: 'mci', name: 'note-text-outline' },
  undo: { set: 'mci', name: 'undo-variant' },
  settings: { set: 'ion', name: 'settings-outline' },
  car: { set: 'mci', name: 'car' },
  tool: { set: 'mci', name: 'wrench-outline' },
  detour: { set: 'mci', name: 'directions-fork' },
  flag: { set: 'mci', name: 'flag-variant' },
  chevronsRight: { set: 'mci', name: 'chevron-double-right' },
  logout: { set: 'mci', name: 'logout' },
  calendar: { set: 'mci', name: 'calendar-blank-outline' },
  moon: { set: 'mci', name: 'weather-night' },
  plus: { set: 'mci', name: 'plus-circle-outline' },
  cancel: { set: 'mci', name: 'cancel' },
  swap: { set: 'mci', name: 'swap-horizontal' },
  clock: { set: 'mci', name: 'clock-outline' },
  reset: { set: 'mci', name: 'restore' },
  expand: { set: 'mci', name: 'arrow-expand' },
  collapse: { set: 'mci', name: 'arrow-collapse' },
  compass: { set: 'mci', name: 'compass-outline' },
  googleMaps: { set: 'mci', name: 'google-maps' },
  apple: { set: 'mci', name: 'apple' },
  waze: { set: 'mci', name: 'waze' },
  bell: { set: 'mci', name: 'bell-ring-outline' },
  sun: { set: 'mci', name: 'weather-sunny' },
} as const satisfies Record<string, { set: 'ion'; name: IonName } | { set: 'mci'; name: MciName }>;

export type IconName = keyof typeof ICONS;

interface IconProps {
  name: IconName;
  size?: number;
  color?: ColorToken;
}

export function Icon({ name, size = 20, color = 'textPrimary' }: IconProps) {
  const { colors } = useTheme();
  const spec = ICONS[name];
  const tint = colors[color];
  return spec.set === 'ion' ? (
    <Ionicons name={spec.name} size={size} color={tint} />
  ) : (
    <MaterialCommunityIcons name={spec.name} size={size} color={tint} />
  );
}
