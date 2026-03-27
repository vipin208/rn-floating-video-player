"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.Controls = void 0;
var _react = _interopRequireWildcard(require("react"));
var _reactNative = require("react-native");
function _interopRequireWildcard(e, t) { if ("function" == typeof WeakMap) var r = new WeakMap(), n = new WeakMap(); return (_interopRequireWildcard = function (e, t) { if (!t && e && e.__esModule) return e; var o, i, f = { __proto__: null, default: e }; if (null === e || "object" != typeof e && "function" != typeof e) return f; if (o = t ? n : r) { if (o.has(e)) return o.get(e); o.set(e, f); } for (const t in e) "default" !== t && {}.hasOwnProperty.call(e, t) && ((i = (o = Object.defineProperty) && Object.getOwnPropertyDescriptor(e, t)) && (i.get || i.set) ? o(f, t, i) : f[t] = e[t]); return f; })(e, t); }
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const {
  width: SCREEN_WIDTH
} = _reactNative.Dimensions.get('window');
const Controls = ({
  paused,
  muted,
  volume,
  currentTime,
  duration,
  visible,
  accentColor,
  colors,
  onPlayPause,
  onMute,
  onSeek,
  onVolumeChange,
  onMinimize,
  onFullscreen,
  onClose,
  onSkipForward,
  onSkipBackward
}) => {
  const fadeAnim = (0, _react.useRef)(new _reactNative.Animated.Value(1)).current;
  const progressBarRef = (0, _react.useRef)(null);
  const progressBarX = (0, _react.useRef)(0);
  const progressBarWidth = (0, _react.useRef)(SCREEN_WIDTH);
  _react.default.useEffect(() => {
    _reactNative.Animated.timing(fadeAnim, {
      toValue: visible ? 1 : 0,
      duration: 250,
      useNativeDriver: true
    }).start();
  }, [visible, fadeAnim]);
  const formatTime = secs => {
    const s = Math.floor(secs);
    const m = Math.floor(s / 60);
    const h = Math.floor(m / 60);
    const ss = String(s % 60).padStart(2, '0');
    const mm = String(m % 60).padStart(2, '0');
    if (h > 0) return `${h}:${mm}:${ss}`;
    return `${mm}:${ss}`;
  };
  const progressPercent = duration > 0 ? currentTime / duration * 100 : 0;

  // Progress bar pan handler
  const progressPanResponder = _reactNative.PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderGrant: evt => {
      const relX = evt.nativeEvent.locationX;
      const ratio = Math.min(Math.max(relX / progressBarWidth.current, 0), 1);
      onSeek(ratio * duration);
    },
    onPanResponderMove: (evt, _) => {
      const relX = evt.nativeEvent.locationX;
      const ratio = Math.min(Math.max(relX / progressBarWidth.current, 0), 1);
      onSeek(ratio * duration);
    }
  });

  // Volume pan handler
  const volumePanResponder = _reactNative.PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderGrant: evt => {
      const relX = evt.nativeEvent.locationX;
      const ratio = Math.min(Math.max(relX / 80, 0), 1);
      onVolumeChange(ratio);
    },
    onPanResponderMove: evt => {
      const relX = evt.nativeEvent.locationX;
      const ratio = Math.min(Math.max(relX / 80, 0), 1);
      onVolumeChange(ratio);
    }
  });
  return /*#__PURE__*/_react.default.createElement(_reactNative.Animated.View, {
    style: [styles.container, {
      opacity: fadeAnim,
      backgroundColor: 'rgba(0,0,0,0.6)'
    }],
    pointerEvents: visible ? 'box-none' : 'none'
  }, /*#__PURE__*/_react.default.createElement(_reactNative.View, {
    style: styles.topBar
  }, /*#__PURE__*/_react.default.createElement(_reactNative.TouchableOpacity, {
    onPress: onMinimize,
    style: styles.iconBtn,
    hitSlop: {
      top: 10,
      bottom: 10,
      left: 10,
      right: 10
    }
  }, /*#__PURE__*/_react.default.createElement(_reactNative.Text, {
    style: styles.iconText
  }, "\u229F")), /*#__PURE__*/_react.default.createElement(_reactNative.View, {
    style: styles.topSpacer
  }), onClose && /*#__PURE__*/_react.default.createElement(_reactNative.TouchableOpacity, {
    onPress: onClose,
    style: styles.iconBtn,
    hitSlop: {
      top: 10,
      bottom: 10,
      left: 10,
      right: 10
    }
  }, /*#__PURE__*/_react.default.createElement(_reactNative.Text, {
    style: styles.iconText
  }, "\u2715"))), /*#__PURE__*/_react.default.createElement(_reactNative.View, {
    style: styles.centerControls
  }, /*#__PURE__*/_react.default.createElement(_reactNative.TouchableOpacity, {
    onPress: onSkipBackward,
    style: styles.skipBtn,
    hitSlop: {
      top: 10,
      bottom: 10,
      left: 10,
      right: 10
    }
  }, /*#__PURE__*/_react.default.createElement(_reactNative.Text, {
    style: styles.skipIcon
  }, "\u23EE"), /*#__PURE__*/_react.default.createElement(_reactNative.Text, {
    style: styles.skipLabel
  }, "10s")), /*#__PURE__*/_react.default.createElement(_reactNative.TouchableOpacity, {
    onPress: onPlayPause,
    style: [styles.playBtn, {
      backgroundColor: accentColor
    }],
    activeOpacity: 0.8
  }, /*#__PURE__*/_react.default.createElement(_reactNative.Text, {
    style: styles.playIcon
  }, paused ? '▶' : '⏸')), /*#__PURE__*/_react.default.createElement(_reactNative.TouchableOpacity, {
    onPress: onSkipForward,
    style: styles.skipBtn,
    hitSlop: {
      top: 10,
      bottom: 10,
      left: 10,
      right: 10
    }
  }, /*#__PURE__*/_react.default.createElement(_reactNative.Text, {
    style: styles.skipIcon
  }, "\u23ED"), /*#__PURE__*/_react.default.createElement(_reactNative.Text, {
    style: styles.skipLabel
  }, "10s"))), /*#__PURE__*/_react.default.createElement(_reactNative.View, {
    style: styles.bottomBar
  }, /*#__PURE__*/_react.default.createElement(_reactNative.View, _extends({
    style: styles.progressContainer,
    ref: progressBarRef,
    onLayout: e => {
      progressBarWidth.current = e.nativeEvent.layout.width;
    }
  }, progressPanResponder.panHandlers), /*#__PURE__*/_react.default.createElement(_reactNative.View, {
    style: styles.progressTrack
  }, /*#__PURE__*/_react.default.createElement(_reactNative.View, {
    style: [styles.progressFill, {
      width: `${progressPercent}%`,
      backgroundColor: accentColor
    }]
  }), /*#__PURE__*/_react.default.createElement(_reactNative.View, {
    style: [styles.progressThumb, {
      left: `${progressPercent}%`,
      backgroundColor: accentColor
    }]
  }))), /*#__PURE__*/_react.default.createElement(_reactNative.View, {
    style: styles.bottomRow
  }, /*#__PURE__*/_react.default.createElement(_reactNative.Text, {
    style: styles.timeText
  }, formatTime(currentTime), " / ", formatTime(duration)), /*#__PURE__*/_react.default.createElement(_reactNative.View, {
    style: styles.bottomRight
  }, /*#__PURE__*/_react.default.createElement(_reactNative.TouchableOpacity, {
    onPress: onMute,
    hitSlop: {
      top: 6,
      bottom: 6,
      left: 6,
      right: 6
    }
  }, /*#__PURE__*/_react.default.createElement(_reactNative.Text, {
    style: styles.iconTextSm
  }, muted || volume === 0 ? '🔇' : volume < 0.5 ? '🔉' : '🔊')), /*#__PURE__*/_react.default.createElement(_reactNative.View, _extends({
    style: styles.volumeTrack
  }, volumePanResponder.panHandlers), /*#__PURE__*/_react.default.createElement(_reactNative.View, {
    style: [styles.volumeFill, {
      width: `${muted ? 0 : volume * 100}%`,
      backgroundColor: accentColor
    }]
  })), /*#__PURE__*/_react.default.createElement(_reactNative.TouchableOpacity, {
    onPress: onFullscreen,
    hitSlop: {
      top: 6,
      bottom: 6,
      left: 6,
      right: 6
    }
  }, /*#__PURE__*/_react.default.createElement(_reactNative.Text, {
    style: styles.iconTextSm
  }, "\u26F6"))))));
};
exports.Controls = Controls;
const styles = _reactNative.StyleSheet.create({
  container: {
    ..._reactNative.StyleSheet.absoluteFillObject,
    justifyContent: 'space-between'
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8
  },
  topSpacer: {
    flex: 1
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  iconText: {
    color: '#FFF',
    fontSize: 16
  },
  iconTextSm: {
    fontSize: 16
  },
  centerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 32
  },
  skipBtn: {
    alignItems: 'center'
  },
  skipIcon: {
    color: '#FFF',
    fontSize: 24
  },
  skipLabel: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 10,
    marginTop: 2
  },
  playBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8
  },
  playIcon: {
    color: '#FFF',
    fontSize: 24,
    marginLeft: 3
  },
  bottomBar: {
    paddingHorizontal: 16,
    paddingBottom: 20,
    paddingTop: 8
  },
  progressContainer: {
    paddingVertical: 12
  },
  progressTrack: {
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 2,
    position: 'relative',
    overflow: 'visible'
  },
  progressFill: {
    height: '100%',
    borderRadius: 2
  },
  progressThumb: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    top: -5.5,
    marginLeft: -7,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4
  },
  timeText: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 12,
    fontVariant: ['tabular-nums']
  },
  bottomRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  volumeTrack: {
    width: 80,
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 2,
    overflow: 'hidden'
  },
  volumeFill: {
    height: '100%',
    borderRadius: 2
  }
});
//# sourceMappingURL=Controls.js.map