import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

function createRoundedSquareShape(size, radius) {
  const half = size / 2;
  const r = Math.min(radius, half * 0.45);
  const shape = new THREE.Shape();

  shape.moveTo(-half + r, -half);
  shape.lineTo(half - r, -half);
  shape.quadraticCurveTo(half, -half, half, -half + r);
  shape.lineTo(half, half - r);
  shape.quadraticCurveTo(half, half, half - r, half);
  shape.lineTo(-half + r, half);
  shape.quadraticCurveTo(-half, half, -half, half - r);
  shape.lineTo(-half, -half + r);
  shape.quadraticCurveTo(-half, -half, -half + r, -half);

  return shape;
}

const GRID_SIZE = 3;
const PIECE_SIZE = 0.34;
const PIECE_GAP = 0.055;

/**
 * 9 Pieces Chocolate Presentation Box (3x3 luxury tray).
 * Uses shared memoized geometries and materials for all 9 pieces.
 */
export function ChocolateBox({ position = [0, 0, 0], rotation = [0, 0, 0] }) {
  const assets = useMemo(() => {
    const pitch = PIECE_SIZE + PIECE_GAP;
    const traySpan = (GRID_SIZE - 1) * pitch + PIECE_SIZE + 0.24;

    const trayShape = createRoundedSquareShape(traySpan, 0.12);
    const trayGeo = new THREE.ExtrudeGeometry(trayShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 4,
      curveSegments: 12,
    });
    trayGeo.center();

    // Thin gold inner rim framing the 3x3 chocolate array
    const rimShape = createRoundedSquareShape(traySpan - 0.1, 0.09);
    const rimGeo = new THREE.ExtrudeGeometry(rimShape, {
      depth: 0.02,
      bevelEnabled: false,
      curveSegments: 12,
    });
    rimGeo.center();

    const pieceShape = createRoundedSquareShape(PIECE_SIZE, 0.065);
    const pieceGeo = new THREE.ExtrudeGeometry(pieceShape, {
      depth: 0.1,
      bevelEnabled: true,
      bevelThickness: 0.032,
      bevelSize: 0.028,
      bevelSegments: 5,
      curveSegments: 10,
    });
    pieceGeo.center();

    const trayMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#220d08'),
      roughness: 0.52,
      metalness: 0.14,
    });

    const goldMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#d4a656'),
      roughness: 0.26,
      metalness: 0.78,
      clearcoat: 0.4,
      clearcoatRoughness: 0.2,
    });

    const chocoMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#4b2415'),
      roughness: 0.4,
      metalness: 0.04,
      clearcoat: 0.4,
      clearcoatRoughness: 0.32,
    });

    const positions = [];
    const offset = ((GRID_SIZE - 1) * pitch) / 2;
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        positions.push([c * pitch - offset, r * pitch - offset, 0.1]);
      }
    }

    return { trayGeo, rimGeo, pieceGeo, trayMat, goldMat, chocoMat, positions };
  }, []);

  useEffect(() => {
    return () => {
      assets.trayGeo.dispose();
      assets.rimGeo.dispose();
      assets.pieceGeo.dispose();
      assets.trayMat.dispose();
      assets.goldMat.dispose();
      assets.chocoMat.dispose();
    };
  }, [assets]);

  return (
    <group name="chocolate-box-9pc" position={position} rotation={rotation}>
      <mesh
        name="box-tray"
        position={[0, 0, -0.02]}
        geometry={assets.trayGeo}
        material={assets.trayMat}
      />
      <mesh
        name="box-gold-liner"
        position={[0, 0, 0.055]}
        geometry={assets.rimGeo}
        material={assets.goldMat}
      />
      {assets.positions.map((pos, idx) => (
        <mesh
          key={idx}
          name={`box-piece-${idx}`}
          position={pos}
          geometry={assets.pieceGeo}
          material={assets.chocoMat}
        />
      ))}
    </group>
  );
}

export default ChocolateBox;
