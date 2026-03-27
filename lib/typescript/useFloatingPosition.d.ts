import { Animated } from 'react-native';
export declare function useFloatingPosition(initialPosition: {
    x: number;
    y: number;
}, minimized: boolean, snapToEdge: boolean): {
    position: Animated.ValueXY;
    scale: Animated.Value;
    opacity: Animated.Value;
    startDrag: () => void;
    moveDrag: (dx: number, dy: number) => void;
    endDrag: (vx: number, vy: number) => void;
    snapToNearestEdge: () => void;
};
//# sourceMappingURL=useFloatingPosition.d.ts.map