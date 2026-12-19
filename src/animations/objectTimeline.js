import { gsap } from './scrollTimeline.js';

/**
 * Object animation timeline factory placeholder.
 * Will coordinate independent object choreography (lid opens, reveals,
 * idle accents) without coupling directly to camera state.
 *
 * @param {object} [options]
 * @returns {gsap.core.Timeline}
 */
export function createObjectTimeline(options = {}) {
  return gsap.timeline({ paused: true, ...options });
}
