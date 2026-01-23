import React, { useEffect } from "react";
import Svg, { Path } from "react-native-svg";
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  withRepeat,
  Easing,
} from "react-native-reanimated";

const AnimatedPath = Animated.createAnimatedComponent(Path);

type Props = {
  color?: string;
  strokeWidth?: number;
  duration?: number;
};

export default function InfinityLoader({
  color = "#D8A1A5",
  strokeWidth = 14,
  duration = 2000,
}: Props) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withRepeat(
      withTiming(1, {
        duration,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      false
    );
  }, []);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: 300 - progress.value * 300,
  }));

  return (
    <Svg
      width={120}
      height={40}
      viewBox="10 0 240 100"
    >
      <AnimatedPath
        d="M12 50 C 12 20, 48 20, 60 50 C 72 80, 108 80, 120 50 C 132 20, 168 20, 180 50 C 192 80, 228 80, 240 50"
        stroke={color}
        strokeWidth={strokeWidth}
        fill="none"
        strokeLinecap="round"
        strokeDasharray="300"
        animatedProps={animatedProps}
      />
    </Svg>
  );
}
