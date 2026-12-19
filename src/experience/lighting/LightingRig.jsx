/**
 * Cinematic product-render lighting rig for NB Chocolates.
 *
 * Balances warm golden key/rim highlights with rich dark-chocolate fill so
 * shadows stay velvety rather than crushed black. Real-time shadow maps are
 * intentionally omitted to preserve performance on integrated graphics.
 */
export function LightingRig() {
  return (
    <group name="lighting-rig">
      {/* Controlled hemisphere ambience: warm cream sky over deep espresso ground */}
      <hemisphereLight
        args={['#f3e8d6', '#2a120a', 0.78]}
      />

      {/* Main key light: warm golden studio softbox sculpting hero bevels */}
      <directionalLight
        position={[4.6, 5.4, 6.0]}
        intensity={2.35}
        color="#f3dfae"
      />

      {/* Secondary fill light: soft chocolate-brown fill for smooth tonal rolloff */}
      <directionalLight
        position={[-4.8, 1.4, 4.8]}
        intensity={1.25}
        color="#b88258"
      />

      {/* Primary rim light: crisp light-gold silhouette and edge separation */}
      <directionalLight
        position={[-3.2, 4.2, -5.0]}
        intensity={2.75}
        color="#e6c77e"
      />

      {/* Warm back-right accent glow kissing lower chamfered edges and pedestal */}
      <pointLight
        position={[3.6, -0.2, -3.0]}
        intensity={5.5}
        color="#c69a50"
        distance={14}
        decay={2}
      />

      {/* Subtle overhead crown highlight for tempered chocolate and gold sheen */}
      <pointLight
        position={[0.0, 3.6, 1.6]}
        intensity={4.5}
        color="#f3e8d6"
        distance={10}
        decay={2}
      />
    </group>
  );
}

export default LightingRig;
