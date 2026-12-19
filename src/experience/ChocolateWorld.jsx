import { Background } from './environments/Background.jsx';
import { LightingRig } from './lighting/LightingRig.jsx';
import { EnvironmentParticles } from './environments/EnvironmentParticles.jsx';
import { ChocolateHero } from './objects/ChocolateHero.jsx';

/**
 * Composes the initial cinematic 3D chocolate environment (Sprint 2).
 *
 * Combines:
 * - Background: dark chocolate spatial dome, floor pool, and depth fog.
 * - LightingRig: hemisphere, key, fill, and golden rim lighting.
 * - EnvironmentParticles: lightweight procedural cocoa & gold dust layers.
 * - ChocolateHero: segmented procedural chocolate tablet with pointer tracking.
 */
export function ChocolateWorld() {
  return (
    <group name="chocolate-world" position={[0, 0, 0]}>
      <Background />
      <LightingRig />
      <EnvironmentParticles />
      <ChocolateHero position={[0, 0, 0]} />
    </group>
  );
}

export default ChocolateWorld;
