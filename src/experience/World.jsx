import { ChocolateWorld } from './ChocolateWorld.jsx';
import { AboutEnvironment } from './environments/AboutEnvironment.jsx';
import { ProductsEnvironment } from './environments/ProductsEnvironment.jsx';
import { ContactEnvironment } from './environments/ContactEnvironment.jsx';
import { CocoaJourneyRibbon } from './objects/CocoaJourneyRibbon.jsx';

/**
 * Root 3D scene graph for Architecture A (One Continuous 3D World).
 * Hosts the initial ChocolateWorld (Home zone + global background/lighting),
 * the connecting CocoaJourneyRibbon, and the About, Products, and Contact zones.
 */
export function World() {
  return (
    <group name="nb-chocolates-world">
      <ChocolateWorld />
      <CocoaJourneyRibbon />
      <AboutEnvironment />
      <ProductsEnvironment />
      <ContactEnvironment />
    </group>
  );
}

export default World;
