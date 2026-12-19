import { HeroChocolate } from '../objects/HeroChocolate.jsx';
import { CocoaParticles } from '../objects/CocoaParticles.jsx';

/**
 * Home environment zone inside the continuous 3D world.
 * Anchored at world origin matching the initial camera waypoint.
 */
export function HomeEnvironment() {
  return (
    <group name="env-home" position={[0, 0, 0]}>
      <HeroChocolate />
      <CocoaParticles />
    </group>
  );
}

export default HomeEnvironment;
