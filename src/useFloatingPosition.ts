import { useRef, useCallback } from 'react';
import { Animated, Dimensions } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const MINI_WIDTH = 200;
const MINI_HEIGHT = 120;
const EDGE_MARGIN = 12;

export function useFloatingPosition(
  initialPosition: { x: number; y: number },
  minimized: boolean,
  snapToEdge: boolean
) {
  const pan = useRef(new Animated.ValueXY(initialPosition)).current;
  const currentPos = useRef(initialPosition);
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  // Track actual values for math
  pan.addListener(({ x, y }) => {
    currentPos.current = { x, y };
  });

  const startDrag = useCallback(() => {
    Animated.spring(scale, {
      toValue: 1.04,
      useNativeDriver: true,
      tension: 120,
      friction: 7,
    }).start();
    Animated.timing(opacity, {
      toValue: 0.88,
      duration: 150,
      useNativeDriver: true,
    }).start();

    pan.extractOffset();
  }, [pan, scale, opacity]);

  const moveDrag = useCallback(
    (dx: number, dy: number) => {
      pan.setValue({ x: dx, y: dy });
    },
    [pan]
  );

  const endDrag = useCallback(
    (vx: number, vy: number) => {
      pan.flattenOffset();

      Animated.spring(scale, {
        toValue: 1,
        useNativeDriver: true,
        tension: 120,
        friction: 7,
      }).start();
      Animated.timing(opacity, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }).start();
    },
    [pan, scale, opacity]
  );

  const snapToNearestEdge = useCallback(() => {
    const { x, y } = currentPos.current;

    const maxX = SCREEN_WIDTH - MINI_WIDTH - EDGE_MARGIN;
    const maxY = SCREEN_HEIGHT - MINI_HEIGHT - EDGE_MARGIN;

    // Snap to nearest left/right edge
    const snapX = x < SCREEN_WIDTH / 2 - MINI_WIDTH / 2 ? EDGE_MARGIN : maxX;
    const clampedY = Math.min(Math.max(y, EDGE_MARGIN), maxY);

    Animated.spring(pan, {
      toValue: { x: snapX, y: clampedY },
      useNativeDriver: false,
      tension: 100,
      friction: 8,
      velocity: { x: 0, y: 0 },
    }).start();
  }, [pan]);

  return {
    position: pan,
    scale,
    opacity,
    startDrag,
    moveDrag,
    endDrag,
    snapToNearestEdge,
  };
}
