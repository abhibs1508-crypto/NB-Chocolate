import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

// Register GSAP plugins once at module level for React integration.
gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Creates a GSAP ScrollTrigger driver that ONLY writes normalized scroll
 * progress into the shared scrollRef.
 *
 * Architectural rule: GSAP must never directly mutate the Three.js camera.
 * Instead, it updates state refs consumed by CameraComposer inside useFrame
 * so GSAP and R3F never compete over camera transforms.
 *
 * @param {object} options
 * @param {React.MutableRefObject<{ progress: number, velocity: number, targetProgress: number }>} options.scrollRef
 * @param {Element|string} [options.trigger]
 * @param {(progress: number) => void} [options.onUpdate]
 * @returns {ScrollTrigger}
 */
export function createScrollTimeline({ scrollRef, trigger = document.body, onUpdate }) {
  return ScrollTrigger.create({
    trigger,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    onUpdate: (self) => {
      if (scrollRef?.current) {
        scrollRef.current.targetProgress = self.progress;
        scrollRef.current.velocity = self.getVelocity();
      }
      if (typeof onUpdate === 'function') {
        onUpdate(self.progress);
      }
    },
  });
}

export { gsap, ScrollTrigger, useGSAP };
