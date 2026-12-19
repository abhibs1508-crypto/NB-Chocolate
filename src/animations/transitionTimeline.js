import { gsap } from './scrollTimeline.js';

/**
 * Section transition timeline factory placeholder.
 * Writes transition offset values to shared refs so CameraComposer can
 * blend camera and UI transitions smoothly without fighting useFrame.
 *
 * @param {object} [options]
 * @returns {gsap.core.Timeline}
 */
export function createTransitionTimeline(options = {}) {
  return gsap.timeline({ paused: true, ...options });
}
