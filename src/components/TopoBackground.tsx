import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { useTheme } from '@/theme';

export function TopoBackground() {
  const { colors } = useTheme();
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <LinearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.screen} stopOpacity="1" />
            <Stop offset="0.34" stopColor={colors.screen} stopOpacity="0.92" />
            <Stop offset="0.65" stopColor={colors.screen} stopOpacity="0.28" />
            <Stop offset="1" stopColor={colors.screen} stopOpacity="0.55" />
          </LinearGradient>
        </Defs>
        <Rect width="390" height="844" fill={colors.screen} />
        <Path
          d="M-20 420 Q90 380 180 440 T410 410 M-20 470 Q110 430 210 490 T420 465 M-30 530 Q100 500 205 555 T420 530 M-20 595 Q130 560 240 620 T420 590 M-20 660 Q110 630 230 685 T420 655 M-20 730 Q140 700 260 755 T420 725"
          stroke={colors.mapStreet}
          strokeWidth="1.2"
          fill="none"
          opacity="0.7"
        />
        <Path
          d="M55 340 L95 844 M155 320 L125 844 M250 350 L295 844 M345 360 L315 844"
          stroke={colors.mapStreet}
          strokeWidth="1"
          fill="none"
          opacity="0.45"
        />
        <Path
          d="M20 490 L185 455 L265 560 L380 515 M15 640 L165 600 L290 675 L390 625"
          stroke={colors.mapStreetMajor}
          strokeWidth="2.2"
          fill="none"
          opacity="0.55"
        />
        <Path
          d="M70 540 C120 510 155 570 115 615 C80 650 35 585 70 540 Z M260 490 C310 460 355 515 325 565 C295 610 230 535 260 490 Z"
          stroke={colors.mapStreet}
          strokeWidth="1"
          fill="none"
          opacity="0.55"
        />
        <Rect width="390" height="844" fill="url(#fade)" />
      </Svg>
    </View>
  );
}
