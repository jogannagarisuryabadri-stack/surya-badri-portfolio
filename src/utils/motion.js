export const EASE_OUT = [0.22, 1, 0.36, 1];

export const EASE_IN_OUT = [0.76, 0, 0.24, 1];

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export const lerp = (from, to, t) => from + (to - from) * t;

export const smoothstep = (t) => t * t * (3 - 2 * t);

export const wrap = (min, max, value) => {
  const range = max - min;
  return ((((value - min) % range) + range) % range) + min;
};
