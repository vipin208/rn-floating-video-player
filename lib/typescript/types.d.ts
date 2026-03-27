import { StyleProp, ViewStyle } from 'react-native';
import { ReactVideoSource } from 'react-native-video';
export interface Position {
    x: number;
    y: number;
}
export interface ThemeColors {
    bg: string;
    controls: string;
    text: string;
}
export interface FloatingVideoPlayerProps {
    /** Video source (same as react-native-video's source prop) */
    source: ReactVideoSource;
    /** Optional container style override */
    style?: StyleProp<ViewStyle>;
    /** Initial position for mini mode. Defaults to bottom-right corner */
    initialPosition?: Position;
    /** Called when player is minimized */
    onMinimize?: () => void;
    /** Called when player is maximized from mini mode */
    onMaximize?: () => void;
    /** Called when close button is pressed */
    onClose?: () => void;
    /** Called on progress update — receives (currentTime, duration) */
    onProgress?: (currentTime: number, duration: number) => void;
    /** Called when video reaches the end */
    onEnd?: () => void;
    /** Called on video error */
    onError?: (error: any) => void;
    /** 'dark' or 'light' theme. Defaults to 'dark' */
    theme?: 'dark' | 'light';
    /** Accent color for progress bar and active elements. Defaults to '#6C63FF' */
    accentColor?: string;
    /** Auto-play on mount. Defaults to false */
    autoPlay?: boolean;
    /** Show a close/dismiss button. Defaults to true */
    showCloseButton?: boolean;
    /** Whether mini player snaps to screen edges. Defaults to true */
    snapToEdge?: boolean;
}
export interface FloatingVideoPlayerRef {
    /** Play the video */
    play: () => void;
    /** Pause the video */
    pause: () => void;
    /** Seek to a specific time in seconds */
    seekTo: (time: number) => void;
    /** Switch to minimized PiP mode */
    minimize: () => void;
    /** Restore full player from mini mode */
    maximize: () => void;
    /** Dismiss the player */
    close: () => void;
}
export interface ControlsProps {
    paused: boolean;
    muted: boolean;
    volume: number;
    currentTime: number;
    duration: number;
    visible: boolean;
    accentColor: string;
    colors: ThemeColors;
    onPlayPause: () => void;
    onMute: () => void;
    onSeek: (time: number) => void;
    onVolumeChange: (value: number) => void;
    onMinimize: () => void;
    onFullscreen: () => void;
    onClose?: () => void;
    onSkipForward: () => void;
    onSkipBackward: () => void;
}
//# sourceMappingURL=types.d.ts.map