import { ChocolateShowcase } from '../objects/ChocolateShowcase.jsx';
import { useDeviceCapabilities } from '../../hooks/useDeviceCapabilities.js';

/**
 * Products environment zone ("The Chocolate Showcase") at [0, 0, -32].
 *
 * Hosts the redesigned luxury opened chocolate gift box, sculpted chocolates,
 * flowing molten-chocolate ribbon, and instanced gold flecks. Positioned left
 * on desktop so the right-side product cards remain unobstructed.
 */
export function ProductsEnvironment() {
  const { isMobile } = useDeviceCapabilities();

  return (
    <group name="env-products" position={[0, 0, -32]}>
      {/* Warm focused key + rim exhibition lights */}
      <pointLight
        position={[1.8, 2.8, 3.8]}
        intensity={8.8}
        color="#f0d399"
        distance={18}
        decay={2}
      />
      <pointLight
        position={[-2.6, 1.4, -2.8]}
        intensity={5.8}
        color="#c69a50"
        distance={14}
        decay={2}
      />

      <ChocolateShowcase
        position={isMobile ? [0, 0.85, 0] : [-1.05, -0.1, 0]}
        scale={isMobile ? 0.72 : 0.92}
      />
    </group>
  );
}

export default ProductsEnvironment;
