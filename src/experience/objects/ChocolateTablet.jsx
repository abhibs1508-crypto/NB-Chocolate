import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { ChocolateSegment } from './ChocolateSegment.jsx';

/**
 * Helper to create a rounded rectangle THREE.Shape centered at (0, 0).
 */
function createRoundedRectShape(width, height, radius) {
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw * 0.45, hh * 0.45);
  const shape = new THREE.Shape();

  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  return shape;
}

const TABLET_COLS = 3;
const TABLET_ROWS = 4;
const SEGMENT_SIZE = 0.52;
const SEGMENT_GAP = 0.065;

/**
 * Procedural segmented luxury chocolate tablet.
 *
 * Composed of:
 * - A continuous rounded, beveled dark-chocolate base slab.
 * - A 3x4 grid of aligned, individually beveled ChocolateSegment pieces
 *   with crisp separation grooves and stepped molded crowns.
 *
 * All geometries and materials are shared across segments and disposed on unmount.
 */
export function ChocolateTablet() {
  const {
    baseGeometry,
    segmentGeometry,
    crownGeometry,
    segmentMaterial,
    baseMaterial,
    crownMaterial,
    segmentPositions,
  } = useMemo(() => {
    const pitch = SEGMENT_SIZE + SEGMENT_GAP;
    const gridWidth = (TABLET_COLS - 1) * pitch + SEGMENT_SIZE;
    const gridHeight = (TABLET_ROWS - 1) * pitch + SEGMENT_SIZE;

    // Base backing slab connecting all segments into one unified molded tablet
    const baseShape = createRoundedRectShape(
      gridWidth + 0.16,
      gridHeight + 0.16,
      0.16
    );
    const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 5,
      curveSegments: 16,
    });
    baseGeo.center();

    // Individual segment body with smooth beveled shoulders
    const segShape = createRoundedRectShape(SEGMENT_SIZE, SEGMENT_SIZE, 0.09);
    const segGeo = new THREE.ExtrudeGeometry(segShape, {
      depth: 0.1,
      bevelEnabled: true,
      bevelThickness: 0.042,
      bevelSize: 0.038,
      bevelSegments: 6,
      curveSegments: 12,
    });
    segGeo.center();

    // Subtle raised molded plateau on each segment face for crisp studio highlights
    const crownShape = createRoundedRectShape(
      SEGMENT_SIZE * 0.58,
      SEGMENT_SIZE * 0.58,
      0.055
    );
    const crownGeo = new THREE.ExtrudeGeometry(crownShape, {
      depth: 0.022,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.016,
      bevelSegments: 4,
      curveSegments: 10,
    });
    crownGeo.center();

    // Tempered dark chocolate: rich cocoa brown with controlled satin sheen
    const segMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#4b2415'),
      roughness: 0.42,
      metalness: 0.04,
      clearcoat: 0.38,
      clearcoatRoughness: 0.34,
      reflectivity: 0.55,
    });

    // Slightly deeper recessed chocolate tone for base grooves
    const baseMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#34170c'),
      roughness: 0.48,
      metalness: 0.04,
      clearcoat: 0.28,
      clearcoatRoughness: 0.4,
    });

    const crownMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#442012'),
      roughness: 0.4,
      metalness: 0.04,
      clearcoat: 0.42,
      clearcoatRoughness: 0.32,
    });

    const positions = [];
    const offsetX = ((TABLET_COLS - 1) * pitch) / 2;
    const offsetY = ((TABLET_ROWS - 1) * pitch) / 2;

    for (let row = 0; row < TABLET_ROWS; row++) {
      for (let col = 0; col < TABLET_COLS; col++) {
        positions.push([
          col * pitch - offsetX,
          row * pitch - offsetY,
          0.09,
        ]);
      }
    }

    return {
      baseGeometry: baseGeo,
      segmentGeometry: segGeo,
      crownGeometry: crownGeo,
      segmentMaterial: segMat,
      baseMaterial: baseMat,
      crownMaterial: crownMat,
      segmentPositions: positions,
    };
  }, []);

  useEffect(() => {
    return () => {
      baseGeometry.dispose();
      segmentGeometry.dispose();
      crownGeometry.dispose();
      segmentMaterial.dispose();
      baseMaterial.dispose();
      crownMaterial.dispose();
    };
  }, [
    baseGeometry,
    segmentGeometry,
    crownGeometry,
    segmentMaterial,
    baseMaterial,
    crownMaterial,
  ]);

  return (
    <group name="chocolate-tablet">
      <mesh
        name="chocolate-tablet-base"
        position={[0, 0, -0.02]}
        geometry={baseGeometry}
        material={baseMaterial}
      />
      {segmentPositions.map((pos, index) => (
        <ChocolateSegment
          key={index}
          position={pos}
          bodyGeometry={segmentGeometry}
          crownGeometry={crownGeometry}
          material={segmentMaterial}
          crownMaterial={crownMaterial}
        />
      ))}
    </group>
  );
}

export default ChocolateTablet;
