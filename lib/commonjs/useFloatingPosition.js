"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useFloatingPosition = useFloatingPosition;
var _react = require("react");
var _reactNative = require("react-native");
const {
  width: SCREEN_WIDTH,
  height: SCREEN_HEIGHT
} = _reactNative.Dimensions.get('window');
const MINI_WIDTH = 200;
const MINI_HEIGHT = 120;
const EDGE_MARGIN = 12;
function useFloatingPosition(initialPosition, minimized, snapToEdge) {
  const pan = (0, _react.useRef)(new _reactNative.Animated.ValueXY(initialPosition)).current;
  const currentPos = (0, _react.useRef)(initialPosition);
  const scale = (0, _react.useRef)(new _reactNative.Animated.Value(1)).current;
  const opacity = (0, _react.useRef)(new _reactNative.Animated.Value(1)).current;

  // Track actual values for math
  pan.addListener(({
    x,
    y
  }) => {
    currentPos.current = {
      x,
      y
    };
  });
  const startDrag = (0, _react.useCallback)(() => {
    _reactNative.Animated.spring(scale, {
      toValue: 1.04,
      useNativeDriver: true,
      tension: 120,
      friction: 7
    }).start();
    _reactNative.Animated.timing(opacity, {
      toValue: 0.88,
      duration: 150,
      useNativeDriver: true
    }).start();
    pan.extractOffset();
  }, [pan, scale, opacity]);
  const moveDrag = (0, _react.useCallback)((dx, dy) => {
    pan.setValue({
      x: dx,
      y: dy
    });
  }, [pan]);
  const endDrag = (0, _react.useCallback)((vx, vy) => {
    pan.flattenOffset();
    _reactNative.Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      tension: 120,
      friction: 7
    }).start();
    _reactNative.Animated.timing(opacity, {
      toValue: 1,
      duration: 150,
      useNativeDriver: true
    }).start();
  }, [pan, scale, opacity]);
  const snapToNearestEdge = (0, _react.useCallback)(() => {
    const {
      x,
      y
    } = currentPos.current;
    const maxX = SCREEN_WIDTH - MINI_WIDTH - EDGE_MARGIN;
    const maxY = SCREEN_HEIGHT - MINI_HEIGHT - EDGE_MARGIN;

    // Snap to nearest left/right edge
    const snapX = x < SCREEN_WIDTH / 2 - MINI_WIDTH / 2 ? EDGE_MARGIN : maxX;
    const clampedY = Math.min(Math.max(y, EDGE_MARGIN), maxY);
    _reactNative.Animated.spring(pan, {
      toValue: {
        x: snapX,
        y: clampedY
      },
      useNativeDriver: false,
      tension: 100,
      friction: 8,
      velocity: {
        x: 0,
        y: 0
      }
    }).start();
  }, [pan]);
  return {
    position: pan,
    scale,
    opacity,
    startDrag,
    moveDrag,
    endDrag,
    snapToNearestEdge
  };
}
//# sourceMappingURL=useFloatingPosition.js.map