import { useEffect, useRef } from 'react';
import { createObjectTimeline } from '../../animations/objectTimeline.js';
import { useDeviceCapabilities } from '../../hooks/useDeviceCapabilities.js';
import { HeroSculpture } from './HeroSculpture.jsx';
import { CocoaSwirlRibbon } from './CocoaSwirlRibbon.jsx';
import { HeroFloatingPieces } from './HeroFloatingPieces.jsx';

/**
 * Signature Artisan Reveal — Home Hero 3D Composition.
 *
 * Orchestrates:
 * 1. HeroSculpture (central split chocolate bar + truffle crown + gold plinth)
 * 2. HeroFloatingPieces (sculpted orbiting chocolates + instanced gold shards)
 * 3. CocoaSwirlRibbon (flowing molten chocolate & gold filigree ribbon)
 *
 * Entrance choreography runs via GSAP `createObjectTimeline()` into `revealRef`
 * so it never competes with `CameraRig` transforms.
 */
export function ChocolateHero({ position = [0, 0, 0] }) {
  const { isMobile, prefersReducedMotion } = useDeviceCapabilities();

  const revealRef = useRef({
    base: prefersReducedMotion ? 1 : 0,
    pieces: prefersReducedMotion ? 1 : 0,
    ribbon: prefersReducedMotion ? 1 : 0,
    gold: prefersReducedMotion ? 1 : 0,
  });

  useEffect(() => {
    if (prefersReducedMotion) {
      revealRef.current.base = 1;
      revealRef.current.pieces = 1;
      revealRef.current.ribbon = 1;
      revealRef.current.gold = 1;
      return undefined;
    }

    const tl = createObjectTimeline({ paused: false });
    tl.to(revealRef.current, { base: 1, duration: 0.65, ease: 'power3.out' }, 0)
      .to(revealRef.current, { pieces: 1, duration: 0.75, ease: 'power2.out' }, 0.22)
      .to(revealRef.current, { ribbon: 1, duration: 0.85, ease: 'power2.out' }, 0.4)
      .to(revealRef.current, { gold: 1, duration: 0.7, ease: 'power2.out' }, 0.65);

    return () => tl.kill();
  }, [prefersReducedMotion]);

  return (
    <group
      name="chocolate-hero-root"
      position={[
        position[0] + (isMobile ? 0 : 0.82),
        position[1] + (isMobile ? 0.58 : -0.05),
        position[2],
      ]}
      scale={isMobile ? 0.74 : 0.96}
    >
      {/* Focused warm hero accent light */}
      <pointLight
        position={[-1.4, 2.2, 3.2]}
        intensity={7.2}
        color="#f0d399"
        distance={16}
        decay={2}
      />

      <HeroSculpture revealRef={revealRef} />
      <HeroFloatingPieces revealRef={revealRef} />
      <CocoaSwirlRibbon revealRef={revealRef} />
    </group>
  );
}

export default ChocolateHero;
