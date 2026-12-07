import { Canvas, Circle, Group, Image as SkiaImage, type SkImage } from '@shopify/react-native-skia';
import * as React from 'react';
import { StyleSheet } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';

export interface ThemeRevealState {
  image: SkImage;
  cx: number;
  cy: number;
  maxRadius: number;
  width: number;
  height: number;
}

interface ThemeRevealOverlayProps {
  reveal: ThemeRevealState | null;
  radius: SharedValue<number>;
  haloRadius: SharedValue<number>;
  haloOpacity: SharedValue<number>;
}

/** Full-window Skia overlay with button fade-out ripple and snappy circular reveal. */
export const ThemeRevealOverlay = React.memo(function ThemeRevealOverlay({
  reveal,
  radius,
  haloRadius,
  haloOpacity,
}: ThemeRevealOverlayProps) {
  if (!reveal) return null;
  return (
    <Canvas pointerEvents="none" style={styles.overlay}>
      <Group layer>
        <SkiaImage
          image={reveal.image}
          x={0}
          y={0}
          width={reveal.width}
          height={reveal.height}
          fit="fill"
        />
        <Circle cx={reveal.cx} cy={reveal.cy} r={radius} blendMode="clear" />
      </Group>
      <Circle
        cx={reveal.cx}
        cy={reveal.cy}
        r={haloRadius}
        color="rgba(161, 161, 170, 0.2)"
        opacity={haloOpacity}
      />
      <Circle
        cx={reveal.cx}
        cy={reveal.cy}
        r={haloRadius}
        style="stroke"
        strokeWidth={2.5}
        color="rgba(161, 161, 170, 0.45)"
        opacity={haloOpacity}
      />
    </Canvas>
  );
});

const styles = StyleSheet.create({
  overlay: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, zIndex: 99999, elevation: 99999 },
});
