"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = void 0;
var _react = _interopRequireWildcard(require("react"));
var _reactNative = require("react-native");
var _reactNativeVideo = _interopRequireDefault(require("react-native-video"));
var _Controls = require("./Controls");
var _useVideoState = require("./useVideoState");
var _useFloatingPosition = require("./useFloatingPosition");
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
function _interopRequireWildcard(e, t) { if ("function" == typeof WeakMap) var r = new WeakMap(), n = new WeakMap(); return (_interopRequireWildcard = function (e, t) { if (!t && e && e.__esModule) return e; var o, i, f = { __proto__: null, default: e }; if (null === e || "object" != typeof e && "function" != typeof e) return f; if (o = t ? n : r) { if (o.has(e)) return o.get(e); o.set(e, f); } for (const t in e) "default" !== t && {}.hasOwnProperty.call(e, t) && ((i = (o = Object.defineProperty) && Object.getOwnPropertyDescriptor(e, t)) && (i.get || i.set) ? o(f, t, i) : f[t] = e[t]); return f; })(e, t); }
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const {
  width: SCREEN_WIDTH,
  height: SCREEN_HEIGHT
} = _reactNative.Dimensions.get('window');
const MINI_WIDTH = 200;
const MINI_HEIGHT = 120;
const EDGE_MARGIN = 12;
const FloatingVideoPlayer = /*#__PURE__*/(0, _react.forwardRef)((props, ref) => {
  const {
    source,
    style,
    initialPosition = {
      x: SCREEN_WIDTH - MINI_WIDTH - EDGE_MARGIN,
      y: 100
    },
    onMinimize,
    onMaximize,
    onClose,
    onProgress,
    onEnd,
    onError,
    theme = 'dark',
    accentColor = '#6C63FF',
    autoPlay = false,
    showCloseButton = true,
    snapToEdge = true
  } = props;
  const videoRef = (0, _react.useRef)(null);
  const {
    paused,
    muted,
    volume,
    currentTime,
    duration,
    buffering,
    error,
    setPaused,
    setMuted,
    setVolume,
    setCurrentTime,
    setDuration,
    setBuffering,
    setError
  } = (0, _useVideoState.useVideoState)(autoPlay);
  const [minimized, setMinimized] = (0, _react.useState)(false);
  const [controlsVisible, setControlsVisible] = (0, _react.useState)(true);
  const [fullscreen, setFullscreen] = (0, _react.useState)(false);
  const controlsTimer = (0, _react.useRef)(null);
  const {
    position,
    scale,
    opacity,
    startDrag,
    endDrag,
    moveDrag,
    snapToNearestEdge
  } = (0, _useFloatingPosition.useFloatingPosition)(initialPosition, minimized, snapToEdge);

  // Expose imperative methods
  (0, _react.useImperativeHandle)(ref, () => ({
    play: () => setPaused(false),
    pause: () => setPaused(true),
    seekTo: time => videoRef.current?.seek(time),
    minimize: () => handleMinimize(),
    maximize: () => handleMaximize(),
    close: () => onClose?.()
  }));
  const handleMinimize = (0, _react.useCallback)(() => {
    setMinimized(true);
    onMinimize?.();
  }, [onMinimize]);
  const handleMaximize = (0, _react.useCallback)(() => {
    setMinimized(false);
    onMaximize?.();
  }, [onMaximize]);
  const showControls = (0, _react.useCallback)(() => {
    setControlsVisible(true);
    if (controlsTimer.current) clearTimeout(controlsTimer.current);
    controlsTimer.current = setTimeout(() => {
      setControlsVisible(false);
    }, 3000);
  }, []);
  (0, _react.useEffect)(() => {
    showControls();
    return () => {
      if (controlsTimer.current) clearTimeout(controlsTimer.current);
    };
  }, []);
  const panResponder = _reactNative.PanResponder.create({
    onStartShouldSetPanResponder: (_, gestureState) => {
      return minimized || gestureState.numberActiveTouches === 1;
    },
    onMoveShouldSetPanResponder: (_, gestureState) => {
      return Math.abs(gestureState.dx) > 5 || Math.abs(gestureState.dy) > 5;
    },
    onPanResponderGrant: evt => {
      startDrag();
    },
    onPanResponderMove: (_, gestureState) => {
      moveDrag(gestureState.dx, gestureState.dy);
    },
    onPanResponderRelease: (_, gestureState) => {
      endDrag(gestureState.vx, gestureState.vy);
      if (snapToEdge && minimized) {
        snapToNearestEdge();
      }
    }
  });
  const handleSeek = (0, _react.useCallback)(time => {
    videoRef.current?.seek(time);
    setCurrentTime(time);
  }, [setCurrentTime]);
  const handleVolumeChange = (0, _react.useCallback)(val => {
    setVolume(val);
    if (val === 0) setMuted(true);else setMuted(false);
  }, [setVolume, setMuted]);
  const containerStyle = minimized ? [styles.miniContainer, {
    width: MINI_WIDTH,
    height: MINI_HEIGHT,
    transform: [{
      translateX: position.x
    }, {
      translateY: position.y
    }]
  }] : [styles.fullContainer, style];
  const colors = theme === 'dark' ? {
    bg: '#0D0D0D',
    controls: '#1A1A1A',
    text: '#FFFFFF'
  } : {
    bg: '#F5F5F5',
    controls: '#EBEBEB',
    text: '#000000'
  };
  if (minimized) {
    return /*#__PURE__*/_react.default.createElement(_reactNative.Animated.View, _extends({
      style: [styles.miniWrapper, {
        transform: [{
          translateX: position.x
        }, {
          translateY: position.y
        }, {
          scale: scale
        }],
        opacity
      }]
    }, panResponder.panHandlers), /*#__PURE__*/_react.default.createElement(_reactNative.TouchableOpacity, {
      activeOpacity: 1,
      onPress: handleMaximize,
      style: [styles.miniInner, {
        backgroundColor: colors.bg
      }]
    }, /*#__PURE__*/_react.default.createElement(_reactNativeVideo.default, {
      ref: videoRef,
      source: source,
      style: styles.miniVideo,
      paused: paused,
      muted: muted,
      volume: volume,
      resizeMode: "cover",
      onProgress: ({
        currentTime: ct
      }) => {
        setCurrentTime(ct);
        onProgress?.(ct, duration);
      },
      onLoad: ({
        duration: d
      }) => setDuration(d),
      onBuffer: ({
        isBuffering
      }) => setBuffering(isBuffering),
      onError: e => {
        setError(e.error?.errorString || 'Video error');
        onError?.(e);
      },
      onEnd: () => {
        setPaused(true);
        onEnd?.();
      }
    }), /*#__PURE__*/_react.default.createElement(_reactNative.View, {
      style: styles.miniOverlay
    }, /*#__PURE__*/_react.default.createElement(_reactNative.View, {
      style: styles.miniControls
    }, /*#__PURE__*/_react.default.createElement(_reactNative.TouchableOpacity, {
      onPress: () => setPaused(!paused),
      hitSlop: {
        top: 8,
        bottom: 8,
        left: 8,
        right: 8
      }
    }, /*#__PURE__*/_react.default.createElement(_reactNative.Text, {
      style: styles.miniIcon
    }, paused ? '▶' : '⏸')), /*#__PURE__*/_react.default.createElement(_reactNative.View, {
      style: styles.miniProgress
    }, /*#__PURE__*/_react.default.createElement(_reactNative.View, {
      style: [styles.miniProgressFill, {
        width: `${duration > 0 ? currentTime / duration * 100 : 0}%`,
        backgroundColor: accentColor
      }]
    })), showCloseButton && /*#__PURE__*/_react.default.createElement(_reactNative.TouchableOpacity, {
      onPress: onClose,
      hitSlop: {
        top: 8,
        bottom: 8,
        left: 8,
        right: 8
      }
    }, /*#__PURE__*/_react.default.createElement(_reactNative.Text, {
      style: styles.miniIcon
    }, "\u2715"))))));
  }
  return /*#__PURE__*/_react.default.createElement(_reactNative.View, {
    style: [styles.fullWrapper, {
      backgroundColor: colors.bg
    }]
  }, /*#__PURE__*/_react.default.createElement(_reactNative.TouchableOpacity, _extends({
    activeOpacity: 1,
    onPress: showControls,
    style: styles.videoWrapper
  }, minimized ? panResponder.panHandlers : {}), /*#__PURE__*/_react.default.createElement(_reactNativeVideo.default, {
    ref: videoRef,
    source: source,
    style: styles.fullVideo,
    paused: paused,
    muted: muted,
    volume: volume,
    resizeMode: "contain",
    fullscreen: fullscreen,
    onProgress: ({
      currentTime: ct
    }) => {
      setCurrentTime(ct);
      onProgress?.(ct, duration);
    },
    onLoad: ({
      duration: d
    }) => setDuration(d),
    onBuffer: ({
      isBuffering
    }) => setBuffering(isBuffering),
    onError: e => {
      setError(e.error?.errorString || 'Video error');
      onError?.(e);
    },
    onEnd: () => {
      setPaused(true);
      onEnd?.();
    },
    onFullscreenPlayerDidPresent: () => setFullscreen(true),
    onFullscreenPlayerDidDismiss: () => setFullscreen(false)
  }), buffering && /*#__PURE__*/_react.default.createElement(_reactNative.View, {
    style: styles.bufferingOverlay
  }, /*#__PURE__*/_react.default.createElement(_reactNative.Text, {
    style: styles.bufferingText
  }, "\u23F3")), error && /*#__PURE__*/_react.default.createElement(_reactNative.View, {
    style: styles.errorOverlay
  }, /*#__PURE__*/_react.default.createElement(_reactNative.Text, {
    style: styles.errorText
  }, "\u26A0 ", error))), /*#__PURE__*/_react.default.createElement(_Controls.Controls, {
    paused: paused,
    muted: muted,
    volume: volume,
    currentTime: currentTime,
    duration: duration,
    visible: controlsVisible,
    accentColor: accentColor,
    colors: colors,
    onPlayPause: () => setPaused(!paused),
    onMute: () => setMuted(!muted),
    onSeek: handleSeek,
    onVolumeChange: handleVolumeChange,
    onMinimize: handleMinimize,
    onFullscreen: () => videoRef.current?.presentFullscreenPlayer(),
    onClose: showCloseButton ? onClose : undefined,
    onSkipForward: () => handleSeek(Math.min(currentTime + 10, duration)),
    onSkipBackward: () => handleSeek(Math.max(currentTime - 10, 0))
  }));
});
FloatingVideoPlayer.displayName = 'FloatingVideoPlayer';
const styles = _reactNative.StyleSheet.create({
  fullWrapper: {
    flex: 1,
    backgroundColor: '#000',
    position: 'relative'
  },
  videoWrapper: {
    flex: 1
  },
  fullVideo: {
    flex: 1,
    backgroundColor: '#000'
  },
  fullContainer: {
    flex: 1
  },
  miniWrapper: {
    position: 'absolute',
    zIndex: 9999,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4
    },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    borderRadius: 12,
    overflow: 'hidden'
  },
  miniContainer: {
    position: 'absolute'
  },
  miniInner: {
    width: MINI_WIDTH,
    height: MINI_HEIGHT,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#0D0D0D'
  },
  miniVideo: {
    ..._reactNative.StyleSheet.absoluteFillObject
  },
  miniOverlay: {
    ..._reactNative.StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.3)'
  },
  miniControls: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingBottom: 8,
    gap: 8
  },
  miniIcon: {
    color: '#FFF',
    fontSize: 12
  },
  miniProgress: {
    flex: 1,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 1,
    overflow: 'hidden'
  },
  miniProgressFill: {
    height: '100%',
    borderRadius: 1
  },
  bufferingOverlay: {
    ..._reactNative.StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)'
  },
  bufferingText: {
    fontSize: 32
  },
  errorOverlay: {
    ..._reactNative.StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 16
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 14,
    textAlign: 'center'
  }
});
var _default = exports.default = FloatingVideoPlayer;
//# sourceMappingURL=FloatingVideoPlayer.js.map