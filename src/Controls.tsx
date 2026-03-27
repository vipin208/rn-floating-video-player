import React, { useRef, useCallback } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Animated,
  PanResponder,
  GestureResponderEvent,
  PanResponderGestureState,
  Dimensions,
} from 'react-native';
import { ControlsProps } from './types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const Controls: React.FC<ControlsProps> = ({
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
  onSkipBackward,
}) => {
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const progressBarRef = useRef<View>(null);
  const progressBarX = useRef(0);
  const progressBarWidth = useRef(SCREEN_WIDTH);

  React.useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: visible ? 1 : 0,
      duration: 250,
      useNativeDriver: true,
    }).start();
  }, [visible, fadeAnim]);

  const formatTime = (secs: number): string => {
    const s = Math.floor(secs);
    const m = Math.floor(s / 60);
    const h = Math.floor(m / 60);
    const ss = String(s % 60).padStart(2, '0');
    const mm = String(m % 60).padStart(2, '0');
    if (h > 0) return `${h}:${mm}:${ss}`;
    return `${mm}:${ss}`;
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  // Progress bar pan handler
  const progressPanResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderGrant: (evt: GestureResponderEvent) => {
      const relX = evt.nativeEvent.locationX;
      const ratio = Math.min(Math.max(relX / progressBarWidth.current, 0), 1);
      onSeek(ratio * duration);
    },
    onPanResponderMove: (
      evt: GestureResponderEvent,
      _: PanResponderGestureState
    ) => {
      const relX = evt.nativeEvent.locationX;
      const ratio = Math.min(Math.max(relX / progressBarWidth.current, 0), 1);
      onSeek(ratio * duration);
    },
  });

  // Volume pan handler
  const volumePanResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderGrant: (evt: GestureResponderEvent) => {
      const relX = evt.nativeEvent.locationX;
      const ratio = Math.min(Math.max(relX / 80, 0), 1);
      onVolumeChange(ratio);
    },
    onPanResponderMove: (evt: GestureResponderEvent) => {
      const relX = evt.nativeEvent.locationX;
      const ratio = Math.min(Math.max(relX / 80, 0), 1);
      onVolumeChange(ratio);
    },
  });

  return (
    <Animated.View
      style={[
        styles.container,
        { opacity: fadeAnim, backgroundColor: 'rgba(0,0,0,0.6)' },
      ]}
      pointerEvents={visible ? 'box-none' : 'none'}
    >
      {/* Top bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={onMinimize}
          style={styles.iconBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.iconText}>⊟</Text>
        </TouchableOpacity>

        <View style={styles.topSpacer} />

        {onClose && (
          <TouchableOpacity
            onPress={onClose}
            style={styles.iconBtn}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={styles.iconText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Center playback controls */}
      <View style={styles.centerControls}>
        <TouchableOpacity
          onPress={onSkipBackward}
          style={styles.skipBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.skipIcon}>⏮</Text>
          <Text style={styles.skipLabel}>10s</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onPlayPause}
          style={[styles.playBtn, { backgroundColor: accentColor }]}
          activeOpacity={0.8}
        >
          <Text style={styles.playIcon}>{paused ? '▶' : '⏸'}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onSkipForward}
          style={styles.skipBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.skipIcon}>⏭</Text>
          <Text style={styles.skipLabel}>10s</Text>
        </TouchableOpacity>
      </View>

      {/* Bottom bar */}
      <View style={styles.bottomBar}>
        {/* Progress bar */}
        <View
          style={styles.progressContainer}
          ref={progressBarRef}
          onLayout={(e) => {
            progressBarWidth.current = e.nativeEvent.layout.width;
          }}
          {...progressPanResponder.panHandlers}
        >
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${progressPercent}%`,
                  backgroundColor: accentColor,
                },
              ]}
            />
            {/* Thumb */}
            <View
              style={[
                styles.progressThumb,
                {
                  left: `${progressPercent}%`,
                  backgroundColor: accentColor,
                },
              ]}
            />
          </View>
        </View>

        {/* Bottom controls row */}
        <View style={styles.bottomRow}>
          {/* Left: time */}
          <Text style={styles.timeText}>
            {formatTime(currentTime)} / {formatTime(duration)}
          </Text>

          <View style={styles.bottomRight}>
            {/* Volume */}
            <TouchableOpacity
              onPress={onMute}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            >
              <Text style={styles.iconTextSm}>
                {muted || volume === 0 ? '🔇' : volume < 0.5 ? '🔉' : '🔊'}
              </Text>
            </TouchableOpacity>

            <View
              style={styles.volumeTrack}
              {...volumePanResponder.panHandlers}
            >
              <View
                style={[
                  styles.volumeFill,
                  {
                    width: `${muted ? 0 : volume * 100}%`,
                    backgroundColor: accentColor,
                  },
                ]}
              />
            </View>

            {/* Fullscreen */}
            <TouchableOpacity
              onPress={onFullscreen}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            >
              <Text style={styles.iconTextSm}>⛶</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  topSpacer: { flex: 1 },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    color: '#FFF',
    fontSize: 16,
  },
  iconTextSm: {
    fontSize: 16,
  },
  centerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 32,
  },
  skipBtn: {
    alignItems: 'center',
  },
  skipIcon: {
    color: '#FFF',
    fontSize: 24,
  },
  skipLabel: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 10,
    marginTop: 2,
  },
  playBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  playIcon: {
    color: '#FFF',
    fontSize: 24,
    marginLeft: 3,
  },
  bottomBar: {
    paddingHorizontal: 16,
    paddingBottom: 20,
    paddingTop: 8,
  },
  progressContainer: {
    paddingVertical: 12,
  },
  progressTrack: {
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 2,
    position: 'relative',
    overflow: 'visible',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  progressThumb: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    top: -5.5,
    marginLeft: -7,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  timeText: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  bottomRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  volumeTrack: {
    width: 80,
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  volumeFill: {
    height: '100%',
    borderRadius: 2,
  },
});
