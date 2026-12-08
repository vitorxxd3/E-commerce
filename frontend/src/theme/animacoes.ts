import { keyframes } from "@emotion/react";

export const fadeSlideUpKeyframes = keyframes`
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: none; }
`;

export const softFadeInKeyframes = keyframes`
  from { opacity: .3; transform: translateY(8px); }
  to { opacity: 1; transform: none; }
`;

export const fadeInKeyframes = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

export const dialogPopInKeyframes = keyframes`
  from { opacity: 0; transform: translateY(16px) scale(.98); }
  to { opacity: 1; transform: none; }
`;

export const slideInFromRightKeyframes = keyframes`
  from { opacity: 0; transform: translateX(32px); }
  to { opacity: 1; transform: none; }
`;

export const slideUpFromBottomKeyframes = keyframes`
  from { opacity: 0; transform: translateY(120%); }
  to { opacity: 1; transform: none; }
`;

export const badgeBumpKeyframes = keyframes`
  0% { transform: scale(1); }
  35% { transform: scale(1.18); }
  100% { transform: scale(1); }
`;

export const floatingTileKeyframes = keyframes`
  0%, 100% { transform: translateY(0) rotate(var(--tile-rotation, 0deg)); }
  50% { transform: translateY(-18px) rotate(calc(var(--tile-rotation, 0deg) * -1)); }
`;

export const slowZoomKeyframes = keyframes`
  from { transform: scale(1.04) translate3d(0, 0, 0); }
  to { transform: scale(1.14) translate3d(-2%, -1.5%, 0); }
`;

export const stockBarGrowKeyframes = keyframes`
  from { transform: scaleY(.2); }
  to { transform: scaleY(1); }
`;

export const meterWaveKeyframes = keyframes`
  0% { transform: scaleY(.35); }
  60% { transform: scaleY(1.08); }
  100% { transform: scaleY(1); }
`;

export const shimmerKeyframes = keyframes`
  from { background-position: -200% 0; }
  to { background-position: 200% 0; }
`;

export const shakeKeyframes = keyframes`
  10%, 90% { transform: translateX(-2px); }
  20%, 80% { transform: translateX(4px); }
  30%, 50%, 70% { transform: translateX(-8px); }
  40%, 60% { transform: translateX(8px); }
`;

export const popScaleInKeyframes = keyframes`
  from { transform: scale(.4); opacity: 0; }
  to { transform: none; opacity: 1; }
`;

export const drawCheckmarkKeyframes = keyframes`
  to { stroke-dashoffset: 0; }
`;

export const pulseRingKeyframes = keyframes`
  0% { box-shadow: 0 0 0 0 rgba(34, 197, 94, .55); }
  100% { box-shadow: 0 0 0 14px rgba(34, 197, 94, 0); }
`;

export const spinKeyframes = keyframes`
  to { transform: rotate(360deg); }
`;
