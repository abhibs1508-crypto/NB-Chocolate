import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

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
  shape.quadraticCurveTo(-halfOrZero(hw), hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  return shape;
}

function halfOrZero(v) {
  return v;
}

const COLS = 3;
const ROWS = 6;
const SEG_SIZE = 0.31;
const SEG_GAP = 0.045;

/**
 * 18 Pieces Chocolate Presentation Pack (3x6 luxury segmented bar).
 * Reuses a single shared segment geometry and tempered chocolate material.
 */
export function ChocolateBar({ position = [0, 0, 0], rotation = [0, 0, 0] }) {
  const assets = useMemo(() => {
    const pitch = SEG_SIZE + SEG_GAP;
    const width = (COLS - 1) * pitch + SEG_SIZE + 0.22;
    const height = (ROWS - 1) * pitch + SEG_SIZE + 0.22;

    const baseShape = createRoundedRectShape(width, height, 0.12);
    const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 4,
      curveSegments: 12,
    });
    baseGeo.center();

    const segShape = createRoundedRectShape(SEG_SIZE, SEG_SIZE, 0.055);
    const segGeo = new THREE.ExtrudeGeometry(segShape, {
      depth: 0.085,
      bevelEnabled: true,
      bevelThickness: 0.028,
      bevelSize: 0.025,
      bevelSegments: 5,
      curveSegments: 10,
    });
    segGeo.center();

    const baseMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#2d130a'),
      roughness: 0.48,
      metalness: 0.05,
      clearcoat: 0.3,
      clearcoatRoughness: 0.38,
    });

    const segMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#472113'),
      roughness: 0.41,
      metalness: 0.04,
      clearcoat: 0.4,
      clearcoatRoughness: 0.32,
    });

    const positions = [];
    const ox = ((COLS - 1) * pitch) / 2;
    const oy = ((ROWS - 1) * pitch) / 2;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        positions.push([c * pitch - ox, r * pitch - oy, 0.08]);
      }
    }

    return { baseGeo, segGeo, baseMat, segMat, positions };
  }, []);

  useEffect(() => {
    return () => {
      assets.baseGeo.dispose();
      assets.segGeo.dispose();
      assets.baseMat.dispose();
      assets.segMat.dispose();
    };
  }, [assets]);

  return (
    <group name="chocolate-bar-18pc" position={position} rotation={rotation}>
      <mesh
        name="bar-base"
        position={[0, 0, -0.01]}
        geometry={assets.baseGeo}
        material={assets.baseMat}
      />
      {assets.positions.map((pos, idx) => (
        <mesh
          key={idx}
          name={`bar-segment-${idx}`}
          position={pos}
          geometry={assets.segGeo}
          material={assets.segMat}
        />
      ))}
    </group>
  );
}

export default ChocolateBar;
