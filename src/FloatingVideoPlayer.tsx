import React, {
  useState,
  useRef,
  useCallback,
  useEffect,
  forwardRef,
  useImperativeHandle,
} from 'react';
import {
  View,
  StyleSheet,
  PanResponder,
  Animated,
  TouchableOpacity,
  Text,
  Dimensions,
  StatusBar,
  Platform,
  GestureResponderEvent,
  PanResponderGestureState,
} from 'react-native';
import Video, { VideoRef } from 'react-native-video';
import { FloatingVideoPlayerProps, FloatingVideoPlayerRef } from './types';
import { Controls } from './Controls';
import { useVideoState } from './useVideoState';
import { useFloatingPosition } from './useFloatingPosition';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const MINI_WIDTH = 200;
const MINI_HEIGHT = 120;
const EDGE_MARGIN = 12;

const FloatingVideoPlayer = forwardRef<FloatingVideoPlayerRef, FloatingVideoPlayerProps>(
  (props, ref) => {
    const {
      source,
      style,
      initialPosition = { x: SCREEN_WIDTH - MINI_WIDTH - EDGE_MARGIN, y: 100 },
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
      snapToEdge = true,
    } = props;

    const videoRef = useRef<VideoRef>(null);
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
      setError,
    } = useVideoState(autoPlay);

    const [minimized, setMinimized] = useState(false);
    const [controlsVisible, setControlsVisible] = useState(true);
    const [fullscreen, setFullscreen] = useState(false);
    const controlsTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const {
      position,
      scale,
      opacity,
      startDrag,
      endDrag,
      moveDrag,
      snapToNearestEdge,
    } = useFloatingPosition(initialPosition, minimized, snapToEdge);

    // Expose imperative methods
    useImperativeHandle(ref, () => ({
      play: () => setPaused(false),
      pause: () => setPaused(true),
      seekTo: (time: number) => videoRef.current?.seek(time),
      minimize: () => handleMinimize(),
      maximize: () => handleMaximize(),
      close: () => onClose?.(),
    }));

    const handleMinimize = useCallback(() => {
      setMinimized(true);
      onMinimize?.();
    }, [onMinimize]);

    const handleMaximize = useCallback(() => {
      setMinimized(false);
      onMaximize?.();
    }, [onMaximize]);

    const showControls = useCallback(() => {
      setControlsVisible(true);
      if (controlsTimer.current) clearTimeout(controlsTimer.current);
      controlsTimer.current = setTimeout(() => {
        setControlsVisible(false);
      }, 3000);
    }, []);

    useEffect(() => {
      showControls();
      return () => {
        if (controlsTimer.current) clearTimeout(controlsTimer.current);
      };
    }, []);

    const panResponder = PanResponder.create({
      onStartShouldSetPanResponder: (_, gestureState) => {
        return minimized || gestureState.numberActiveTouches === 1;
      },
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return (
          Math.abs(gestureState.dx) > 5 || Math.abs(gestureState.dy) > 5
        );
      },
      onPanResponderGrant: (evt: GestureResponderEvent) => {
        startDrag();
      },
      onPanResponderMove: (
        _: GestureResponderEvent,
        gestureState: PanResponderGestureState
      ) => {
        moveDrag(gestureState.dx, gestureState.dy);
      },
      onPanResponderRelease: (
        _: GestureResponderEvent,
        gestureState: PanResponderGestureState
      ) => {
        endDrag(gestureState.vx, gestureState.vy);
        if (snapToEdge && minimized) {
          snapToNearestEdge();
        }
      },
    });

    const handleSeek = useCallback(
      (time: number) => {
        videoRef.current?.seek(time);
        setCurrentTime(time);
      },
      [setCurrentTime]
    );

    const handleVolumeChange = useCallback(
      (val: number) => {
        setVolume(val);
        if (val === 0) setMuted(true);
        else setMuted(false);
      },
      [setVolume, setMuted]
    );

    const containerStyle = minimized
      ? [
          styles.miniContainer,
          {
            width: MINI_WIDTH,
            height: MINI_HEIGHT,
            transform: [{ translateX: position.x }, { translateY: position.y }],
          },
        ]
      : [
          styles.fullContainer,
          style,
        ];

    const colors = theme === 'dark'
      ? { bg: '#0D0D0D', controls: '#1A1A1A', text: '#FFFFFF' }
      : { bg: '#F5F5F5', controls: '#EBEBEB', text: '#000000' };

    if (minimized) {
      return (
        <Animated.View
          style={[
            styles.miniWrapper,
            {
              transform: [
                { translateX: position.x },
                { translateY: position.y },
                { scale: scale },
              ],
              opacity,
            },
          ]}
          {...panResponder.panHandlers}
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={handleMaximize}
            style={[styles.miniInner, { backgroundColor: colors.bg }]}
          >
            <Video
              ref={videoRef}
              source={source}
              style={styles.miniVideo}
              paused={paused}
              muted={muted}
              volume={volume}
              resizeMode="cover"
              onProgress={({ currentTime: ct }) => {
                setCurrentTime(ct);
                onProgress?.(ct, duration);
              }}
              onLoad={({ duration: d }) => setDuration(d)}
              onBuffer={({ isBuffering }) => setBuffering(isBuffering)}
              onError={(e) => {
                setError(e.error?.errorString || 'Video error');
                onError?.(e);
              }}
              onEnd={() => {
                setPaused(true);
                onEnd?.();
              }}
            />

            {/* Mini overlay */}
            <View style={styles.miniOverlay}>
              <View style={styles.miniControls}>
                <TouchableOpacity
                  onPress={() => setPaused(!paused)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Text style={styles.miniIcon}>{paused ? '▶' : '⏸'}</Text>
                </TouchableOpacity>
                <View style={styles.miniProgress}>
                  <View
                    style={[
                      styles.miniProgressFill,
                      {
                        width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%`,
                        backgroundColor: accentColor,
                      },
                    ]}
                  />
                </View>
                {showCloseButton && (
                  <TouchableOpacity
                    onPress={onClose}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Text style={styles.miniIcon}>✕</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </TouchableOpacity>
        </Animated.View>
      );
    }

    return (
      <View style={[styles.fullWrapper, { backgroundColor: colors.bg }]}>
        <TouchableOpacity
          activeOpacity={1}
          onPress={showControls}
          style={styles.videoWrapper}
          {...(minimized ? panResponder.panHandlers : {})}
        >
          <Video
            ref={videoRef}
            source={source}
            style={styles.fullVideo}
            paused={paused}
            muted={muted}
            volume={volume}
            resizeMode="contain"
            fullscreen={fullscreen}
            onProgress={({ currentTime: ct }) => {
              setCurrentTime(ct);
              onProgress?.(ct, duration);
            }}
            onLoad={({ duration: d }) => setDuration(d)}
            onBuffer={({ isBuffering }) => setBuffering(isBuffering)}
            onError={(e) => {
              setError(e.error?.errorString || 'Video error');
              onError?.(e);
            }}
            onEnd={() => {
              setPaused(true);
              onEnd?.();
            }}
            onFullscreenPlayerDidPresent={() => setFullscreen(true)}
            onFullscreenPlayerDidDismiss={() => setFullscreen(false)}
          />

          {buffering && (
            <View style={styles.bufferingOverlay}>
              <Text style={styles.bufferingText}>⏳</Text>
            </View>
          )}

          {error && (
            <View style={styles.errorOverlay}>
              <Text style={styles.errorText}>⚠ {error}</Text>
            </View>
          )}
        </TouchableOpacity>

        <Controls
          paused={paused}
          muted={muted}
          volume={volume}
          currentTime={currentTime}
          duration={duration}
          visible={controlsVisible}
          accentColor={accentColor}
          colors={colors}
          onPlayPause={() => setPaused(!paused)}
          onMute={() => setMuted(!muted)}
          onSeek={handleSeek}
          onVolumeChange={handleVolumeChange}
          onMinimize={handleMinimize}
          onFullscreen={() => videoRef.current?.presentFullscreenPlayer()}
          onClose={showCloseButton ? onClose : undefined}
          onSkipForward={() => handleSeek(Math.min(currentTime + 10, duration))}
          onSkipBackward={() => handleSeek(Math.max(currentTime - 10, 0))}
        />
      </View>
    );
  }
);

FloatingVideoPlayer.displayName = 'FloatingVideoPlayer';

const styles = StyleSheet.create({
  fullWrapper: {
    flex: 1,
    backgroundColor: '#000',
    position: 'relative',
  },
  videoWrapper: {
    flex: 1,
  },
  fullVideo: {
    flex: 1,
    backgroundColor: '#000',
  },
  fullContainer: {
    flex: 1,
  },
  miniWrapper: {
    position: 'absolute',
    zIndex: 9999,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    borderRadius: 12,
    overflow: 'hidden',
  },
  miniContainer: {
    position: 'absolute',
  },
  miniInner: {
    width: MINI_WIDTH,
    height: MINI_HEIGHT,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#0D0D0D',
  },
  miniVideo: {
    ...StyleSheet.absoluteFillObject,
  },
  miniOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  miniControls: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingBottom: 8,
    gap: 8,
  },
  miniIcon: {
    color: '#FFF',
    fontSize: 12,
  },
  miniProgress: {
    flex: 1,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 1,
    overflow: 'hidden',
  },
  miniProgressFill: {
    height: '100%',
    borderRadius: 1,
  },
  bufferingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  bufferingText: {
    fontSize: 32,
  },
  errorOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 16,
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 14,
    textAlign: 'center',
  },
});

export default FloatingVideoPlayer;
