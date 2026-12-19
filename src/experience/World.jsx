import { ChocolateWorld } from './ChocolateWorld.jsx';
import { AboutEnvironment } from './environments/AboutEnvironment.jsx';
import { ProductsEnvironment } from './environments/ProductsEnvironment.jsx';
import { ContactEnvironment } from './environments/ContactEnvironment.jsx';

/**
 * Root 3D scene graph for Architecture A (One Continuous 3D World).
 * Hosts the initial ChocolateWorld (Home zone + global background/lighting)
 * alongside the reserved spatial zones for future sprints.
 */
export function World() {
  return (
    <group name="nb-chocolates-world">
      <ChocolateWorld />
      <AboutEnvironment />
      <ProductsEnvironment />
      <ContactEnvironment />
    </group>
  );
}

export default World;
