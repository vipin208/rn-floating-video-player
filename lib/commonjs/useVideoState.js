"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useVideoState = useVideoState;
var _react = require("react");
function useVideoState(autoPlay) {
  const [paused, setPaused] = (0, _react.useState)(!autoPlay);
  const [muted, setMuted] = (0, _react.useState)(false);
  const [volume, setVolume] = (0, _react.useState)(1);
  const [currentTime, setCurrentTime] = (0, _react.useState)(0);
  const [duration, setDuration] = (0, _react.useState)(0);
  const [buffering, setBuffering] = (0, _react.useState)(false);
  const [error, setError] = (0, _react.useState)(null);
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