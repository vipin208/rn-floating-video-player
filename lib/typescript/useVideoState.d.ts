export declare function useVideoState(autoPlay: boolean): {
    paused: boolean;
    muted: boolean;
    volume: number;
    currentTime: number;
    duration: number;
    buffering: boolean;
    error: string | null;
    setPaused: import("react").Dispatch<import("react").SetStateAction<boolean>>;
    setMuted: import("react").Dispatch<import("react").SetStateAction<boolean>>;
    setVolume: import("react").Dispatch<import("react").SetStateAction<number>>;
    setCurrentTime: import("react").Dispatch<import("react").SetStateAction<number>>;
    setDuration: import("react").Dispatch<import("react").SetStateAction<number>>;
    setBuffering: import("react").Dispatch<import("react").SetStateAction<boolean>>;
    setError: import("react").Dispatch<import("react").SetStateAction<string | null>>;
};
//# sourceMappingURL=useVideoState.d.ts.map