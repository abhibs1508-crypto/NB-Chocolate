import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { usePointer } from '../../hooks/usePointer.js';
import { useInteraction } from '../../hooks/useInteraction.js';
import { useDeviceCapabilities } from '../../hooks/useDeviceCapabilities.js';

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

const PIECE_SPECS = [
  { id: 'hero-piece-0', type: 'truffle', basePos: [-1.42, 0.85, 0.45], rot: [0.2, 0.4, -0.1], phase: 0.0, pushScale: 0.34 },
  { id: 'hero-piece-1', type: 'square', basePos: [1.38, 0.72, 0.58], rot: [-0.35, -0.4, 0.25], phase: 1.3, pushScale: 0.28 },
  { id: 'hero-piece-2', type: 'oval', basePos: [-1.25, -0.62, 0.75], rot: [0.18, 0.6, 0.2], phase: 2.4, pushScale: 0.38 },
  { id: 'hero-piece-3', type: 'square', basePos: [1.45, -0.52, -0.42], rot: [0.42, 0.3, -0.22], phase: 3.5, pushScale: 0.26 },
  { id: 'hero-piece-4', type: 'truffle', basePos: [0.22, 1.38, -0.55], rot: [-0.15, 0.8, 0.12], phase: 4.4, pushScale: 0.3 },
];

/**
 * Surrounding sculpted chocolate pieces + instanced gold-leaf shards.
 *
 * Each chocolate piece registers with InteractionEngine and reacts individually
 * in 3D space to pointer proximity, velocity intensity, and displacement with
 * damped spring-like return.
 */
export function HeroFloatingPieces({ revealRef }) {
  const { pointerRef } = usePointer();
  const { registerInteractive, interactionRef } = useInteraction();
  const { isMobile, prefersReducedMotion } = useDeviceCapabilities();

  const pieceRefs = useRef([]);
  const shardsRef = useRef(null);
  const elapsedRef = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const activeSpecs = useMemo(
    () => (isMobile ? PIECE_SPECS.slice(0, 3) : PIECE_SPECS),
    [isMobile]
  );
  const shardCount = isMobile ? 12 : 24;

  const assets = useMemo(() => {
    const truffleGeo = new THREE.SphereGeometry(0.19, 24, 18);
    truffleGeo.scale(1, 0.84, 1);

    const sqShape = createRoundedSquareShape(0.32, 0.055);
    const squareGeo = new THREE.ExtrudeGeometry(sqShape, {
      depth: 0.11,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 4,
      curveSegments: 10,
    });
    squareGeo.center();

    const ovalGeo = new THREE.SphereGeometry(0.17, 22, 16);
    ovalGeo.scale(1.25, 0.82, 0.88);

    const shardGeo = new THREE.OctahedronGeometry(0.034, 0);
    shardGeo.scale(1.4, 0.35, 1.0);

    const truffleMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#34160c'),
      roughness: 0.54,
      metalness: 0.03,
      clearcoat: 0.2,
      clearcoatRoughness: 0.42,
    });

    const satinMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#4a2214'),
      roughness: 0.36,
      metalness: 0.04,
      clearcoat: 0.5,
      clearcoatRoughness: 0.28,
    });

    const goldMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#d4a656'),
      roughness: 0.24,
      metalness: 0.82,
      clearcoat: 0.44,
      clearcoatRoughness: 0.18,
    });

    const shardSeeds = Array.from({ length: shardCount }, (_, i) => {
      const angle = (i / shardCount) * Math.PI * 2;
      const radius = 1.25 + ((i * 41) % 100) / 85;
      const y = -0.65 + ((i * 59) % 100) / 42;
      return {
        angle,
        radius,
        y,
        speed: 0.16 + (i % 4) * 0.045,
        scale: 0.7 + ((i * 17) % 10) / 14,
      };
    });

    return {
      truffleGeo,
      squareGeo,
      ovalGeo,
      shardGeo,
      truffleMat,
      satinMat,
      goldMat,
      shardSeeds,
    };
  }, [shardCount]);

  useEffect(() => {
    const cleanups = activeSpecs.map((spec, idx) => {
      const node = pieceRefs.current[idx];
      if (!node) return () => {};
      return registerInteractive(spec.id, node, {
        proximityRadius: 0.55,
        draggable: false,
      });
    });
    return () => cleanups.forEach((fn) => fn());
  }, [activeSpecs, registerInteractive]);

  useEffect(() => {
    return () => {
      assets.truffleGeo.dispose();
      assets.squareGeo.dispose();
      assets.ovalGeo.dispose();
      assets.shardGeo.dispose();
      assets.truffleMat.dispose();
      assets.satinMat.dispose();
      assets.goldMat.dispose();
    };
  }, [assets]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const damp = 1 - Math.exp(-5.5 * dt);
    const piecesReveal = revealRef?.current ? revealRef.current.pieces : 1;
    const goldReveal = revealRef?.current ? revealRef.current.gold : 1;

    if (!prefersReducedMotion) {
      elapsedRef.current += dt;
    }
    const t = elapsedRef.current;
    const p = pointerRef.current;
    const interaction = interactionRef.current;

    activeSpecs.forEach((spec, idx) => {
      const node = pieceRefs.current[idx];
      if (!node) return;

      if (prefersReducedMotion) {
        node.scale.setScalar(1);
        node.position.set(spec.basePos[0], spec.basePos[1], spec.basePos[2]);
        node.rotation.set(spec.rot[0], spec.rot[1], spec.rot[2]);
        return;
      }

      const prox = interaction.proximity[spec.id] || 0;
      const disp = interaction.displacement[spec.id];
      const velEnergy = 1 + p.intensity * 0.65;

      // Expand outward from center during reveal, then respond spatially to pointer proximity
      const spread = 0.25 + piecesReveal * 0.75;
      const floatY = Math.sin(t * 0.8 + spec.phase) * 0.065;
      const pushX = disp ? -disp.x * spec.pushScale * velEnergy : 0;
      const pushY = disp ? -disp.y * spec.pushScale * velEnergy : 0;
      const pushZ = prox * 0.24 * (idx % 2 === 0 ? 1 : -0.7);

      const targetX = spec.basePos[0] * spread + pushX;
      const targetY = spec.basePos[1] * spread + floatY + pushY;
      const targetZ = spec.basePos[2] * spread + pushZ;

      node.scale.setScalar(0.55 + piecesReveal * 0.45);
      node.position.x += (targetX - node.position.x) * damp;
      node.position.y += (targetY - node.position.y) * damp;
      node.position.z += (targetZ - node.position.z) * damp;

      node.rotation.x += (spec.rot[0] + p.vy * 0.04 - node.rotation.x) * damp;
      node.rotation.y += (spec.rot[1] + t * 0.12 + prox * 0.35 - node.rotation.y) * damp;
    });

    if (shardsRef.current) {
      for (let i = 0; i < shardCount; i++) {
        const s = assets.shardSeeds[i];
        const a = s.angle + (prefersReducedMotion ? 0 : t * s.speed);
        const r = s.radius * (0.65 + goldReveal * 0.35);
        dummy.position.set(
          Math.cos(a) * r,
          s.y + (prefersReducedMotion ? 0 : Math.sin(t * 0.9 + i) * 0.08),
          Math.sin(a) * r
        );
        dummy.rotation.set(t * 0.4 + i, t * 0.65, 0);
        dummy.scale.setScalar(s.scale * goldReveal);
        dummy.updateMatrix();
        shardsRef.current.setMatrixAt(i, dummy.matrix);
      }
      shardsRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const renderPieceMesh = (type) => {
    switch (type) {
      case 'square':
        return <mesh geometry={assets.squareGeo} material={assets.satinMat} />;
      case 'oval':
        return <mesh geometry={assets.ovalGeo} material={assets.satinMat} />;
      case 'truffle':
      default:
        return <mesh geometry={assets.truffleGeo} material={assets.truffleMat} />;
    }
  };

  return (
    <group name="hero-floating-pieces">
      {activeSpecs.map((spec, idx) => (
        <group
          key={spec.id}
          ref={(el) => {
            pieceRefs.current[idx] = el;
          }}
          name={spec.id}
          position={spec.basePos}
          rotation={spec.rot}
        >
          {renderPieceMesh(spec.type)}
        </group>
      ))}

      <instancedMesh
        ref={shardsRef}
        args={[assets.shardGeo, assets.goldMat, shardCount]}
      />
    </group>
  );
}

export default HeroFloatingPieces;
