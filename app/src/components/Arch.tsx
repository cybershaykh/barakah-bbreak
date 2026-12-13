import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { ClipPath, Defs, Path, Rect } from 'react-native-svg';

import { colors } from '@/theme';

const AnimatedRect = Animated.createAnimatedComponent(Rect);

// An ogee (mihrab) arch in a 100 x 140 box: straight sides, shoulders, and a pointed crown.
const W = 100;
const H = 140;
export const ARCH_PATH =
  'M 4 140 L 4 52 C 4 30 22 20 38 14 C 45 11 49 6 50 0 C 51 6 55 11 62 14 C 78 20 96 30 96 52 L 96 140 Z';

type Props = {
  width: number;
  /** Fill rises from the bottom over this many ms (the breathing countdown). Omit for a still arch. */
  fillDuration?: number;
  onFilled?: () => void;
  stroke?: string;
  fill?: string;
  rising?: string;
  style?: ViewStyle;
  children?: React.ReactNode;
};

export function Arch({ width, fillDuration, onFilled, stroke = colors.gold, fill = 'transparent', rising = colors.dawn, style, children }: Props) {
  const height = (width * H) / W;
  const level = useRef(new Animated.Value(fillDuration ? 0 : 1)).current;
  const onFilledRef = useRef(onFilled);
  onFilledRef.current = onFilled;

  useEffect(() => {
    if (!fillDuration) return;
    level.setValue(0);
    const anim = Animated.timing(level, {
      toValue: 1,
      duration: fillDuration,
      easing: Easing.inOut(Easing.sin),
      useNativeDriver: false,
    });
    anim.start(({ finished }) => finished && onFilledRef.current?.());
    return () => anim.stop();
  }, [fillDuration, level]);

  const riseHeight = level.interpolate({ inputRange: [0, 1], outputRange: [0, H] });
  const riseY = level.interpolate({ inputRange: [0, 1], outputRange: [H, 0] });

  return (
    <View style={[{ width, height }, style]}>
      <Svg width={width} height={height} viewBox={`-1 -1 ${W + 2} ${H + 2}`} style={StyleSheet.absoluteFill}>
        <Defs>
          <ClipPath id="arch">
            <Path d={ARCH_PATH} />
          </ClipPath>
        </Defs>
        <Path d={ARCH_PATH} fill={fill} />
        {fillDuration ? (
          <AnimatedRect x={0} y={riseY} width={W} height={riseHeight} fill={rising} clipPath="url(#arch)" />
        ) : null}
        <Path d={ARCH_PATH} fill="none" stroke={stroke} strokeWidth={0.8} />
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.inner, { paddingTop: height * 0.2 }]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  inner: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: '9%', paddingBottom: '8%' },
});
