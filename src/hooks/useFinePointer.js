import useMediaQuery from './useMediaQuery';

// True on devices with a precise hovering pointer (mouse / trackpad), where pointer-driven effects make sense
export default function useFinePointer() {
  return useMediaQuery('(hover: hover) and (pointer: fine)');
}
