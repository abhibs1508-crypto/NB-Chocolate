import { useExperience } from './useExperience.js';

/**
 * Returns reactive device capability metadata (isMobile, isTouch,
 * prefersReducedMotion, dpr, qualityTier) for adaptive rendering.
 */
export function useDeviceCapabilities() {
  const { device } = useExperience();
  return device;
}

export default useDeviceCapabilities;
