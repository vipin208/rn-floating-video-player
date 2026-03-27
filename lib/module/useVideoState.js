import { useState } from 'react';
export function useVideoState(autoPlay) {
  const [paused, setPaused] = useState(!autoPlay);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffering, setBuffering] = useState(false);
  const [error, setError] = useState(null);
  return {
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
  };
}
//# sourceMappingURL=useVideoState.js.map