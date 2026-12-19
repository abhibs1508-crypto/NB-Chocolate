/**
 * Single molded chocolate segment inside ChocolateTablet.
 *
 * Receives shared memoized geometries and materials from ChocolateTablet so
 * all segments render with zero duplicated GPU buffers.
 */
export function ChocolateSegment({
  position,
  bodyGeometry,
  crownGeometry,
  material,
  crownMaterial,
}) {
  return (
    <group name="chocolate-segment" position={position}>
      <mesh
        name="chocolate-segment-body"
        geometry={bodyGeometry}
        material={material}
      />
      <mesh
        name="chocolate-segment-crown"
        position={[0, 0, 0.085]}
        geometry={crownGeometry}
        material={crownMaterial}
      />
    </group>
  );
}

export default ChocolateSegment;
