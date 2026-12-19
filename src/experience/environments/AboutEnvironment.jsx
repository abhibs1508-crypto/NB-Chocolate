import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { usePointer } from '../../hooks/usePointer.js';
import { useInteraction } from '../../hooks/useInteraction.js';
import { useDeviceCapabilities } from '../../hooks/useDeviceCapabilities.js';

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

/**
 * Custom 8-ribbed organic cocoa-pod LatheGeometry.
 */
function createCocoaPodGeometry() {
  const points = [
    new THREE.Vector2(0.0, -0.78),
    new THREE.Vector2(0.12, -0.68),
    new THREE.Vector2(0.32, -0.45),
    new THREE.Vector2(0.45, -0.15),
    new THREE.Vector2(0.44, 0.16),
    new THREE.Vector2(0.31, 0.46),
    new THREE.Vector2(0.13, 0.68),
    new THREE.Vector2(0.0, 0.78),
  ];
  return new THREE.LatheGeometry(points, 10);
}

const SUPPORTING_PIECES = [
  { id: 'about-piece-0', type: 'truffle', pos: [-0.98, -0.42, 0.56], rot: [0.1, 0.4, 0], phase: 0.0 },
  { id: 'about-piece-1', type: 'square', pos: [0.98, -0.44, 0.44], rot: [-0.42, -0.35, 0.18], phase: 1.5 },
  { id: 'about-piece-2', type: 'truffle', pos: [0.12, -0.42, -0.92], rot: [0, 0.2, 0], phase: 2.8 },
];

/**
 * About environment zone ("The Art of Chocolate") at [0, 0, -16].
 *
 * Features a sculpted fluted cocoa-pod centerpiece over an artisan mould
 * slab, three supporting praline pieces, antique-gold meridian ribs, and a
 * tiered burgundy-chocolate plinth. Supports controlled drag on the central
 * sculpture and hover/proximity responses via InteractionEngine.
 */
export function AboutEnvironment() {
  const { pointerRef } = usePointer();
  const { registerInteractive, interactionRef } = useInteraction();
  const { isMobile, prefersReducedMotion } = useDeviceCapabilities();

  const showcaseRef = useRef(null);
  const podGroupRef = useRef(null);
  const pieceRefs = useRef([]);
  const outerArcRef = useRef(null);
  const lightRef = useRef(null);
  const elapsedRef = useRef(0);

  useEffect(() => {
    const cleanups = [];
    if (showcaseRef.current) {
      cleanups.push(
        registerInteractive('about-atelier', showcaseRef.current, {
          proximityRadius: 0.85,
          draggable: true,
        })
      );
    }
    SUPPORTING_PIECES.forEach((spec, idx) => {
      const node = pieceRefs.current[idx];
      if (node) {
        cleanups.push(
          registerInteractive(spec.id, node, {
            proximityRadius: 0.5,
            draggable: false,
          })
        );
      }
    });
    return () => cleanups.forEach((fn) => fn());
  }, [registerInteractive]);

  const assets = useMemo(() => {
    // Tiered dark-chocolate & burgundy-espresso atelier plinth
    const plinthBaseGeo = new THREE.CylinderGeometry(1.78, 2.02, 0.22, 64);
    const plinthTopGeo = new THREE.CylinderGeometry(1.28, 1.42, 0.14, 64);
    const plinthRingGeo = new THREE.TorusGeometry(1.78, 0.01, 10, 84);
    plinthRingGeo.rotateX(Math.PI / 2);

    // Artisan chocolate mould-inspired stepped slab
    const slabShape = createRoundedRectShape(1.52, 1.12, 0.14);
    const slabGeo = new THREE.ExtrudeGeometry(slabShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.035,
      bevelSegments: 5,
      curveSegments: 14,
    });
    slabGeo.center();
    slabGeo.rotateX(-Math.PI / 2);

    // Sculpted cocoa-pod centerpiece + gold meridian ring
    const podGeo = createCocoaPodGeometry();
    const podGoldBandGeo = new THREE.TorusGeometry(0.455, 0.009, 10, 64);
    podGoldBandGeo.rotateX(Math.PI / 2);

    // Supporting praline geometries
    const truffleGeo = new THREE.SphereGeometry(0.19, 24, 18);
    truffleGeo.scale(1, 0.82, 1);

    const sqShape = createRoundedRectShape(0.34, 0.34, 0.06);
    const squareGeo = new THREE.ExtrudeGeometry(sqShape, {
      depth: 0.11,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 4,
      curveSegments: 10,
    });
    squareGeo.center();

    // Restrained architectural gold orbital arc
    const outerArcGeo = new THREE.TorusGeometry(1.62, 0.007, 10, 96);

    const satinChocolateMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#4a2214'),
      roughness: 0.36,
      metalness: 0.04,
      clearcoat: 0.5,
      clearcoatRoughness: 0.28,
      reflectivity: 0.6,
    });

    const deepChocolateMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#32150b'),
      roughness: 0.48,
      metalness: 0.04,
      clearcoat: 0.28,
      clearcoatRoughness: 0.38,
    });

    const burgundyMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#3c1412'),
      roughness: 0.32,
      metalness: 0.05,
      clearcoat: 0.58,
      clearcoatRoughness: 0.24,
    });

    const goldMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#d4a656'),
      roughness: 0.25,
      metalness: 0.8,
      clearcoat: 0.42,
      clearcoatRoughness: 0.18,
    });

    const plinthMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#210c09'),
      roughness: 0.54,
      metalness: 0.15,
    });

    return {
      plinthBaseGeo,
      plinthTopGeo,
      plinthRingGeo,
      slabGeo,
      podGeo,
      podGoldBandGeo,
      truffleGeo,
      squareGeo,
      outerArcGeo,
      satinChocolateMat,
      deepChocolateMat,
      burgundyMat,
      goldMat,
      plinthMat,
    };
  }, []);

  useEffect(() => {
    return () => {
      assets.plinthBaseGeo.dispose();
      assets.plinthTopGeo.dispose();
      assets.plinthRingGeo.dispose();
      assets.slabGeo.dispose();
      assets.podGeo.dispose();
      assets.podGoldBandGeo.dispose();
      assets.truffleGeo.dispose();
      assets.squareGeo.dispose();
      assets.outerArcGeo.dispose();
      assets.satinChocolateMat.dispose();
      assets.deepChocolateMat.dispose();
      assets.burgundyMat.dispose();
      assets.goldMat.dispose();
      assets.plinthMat.dispose();
    };
  }, [assets]);

  useFrame((_, delta) => {
    if (!showcaseRef.current) return;
    const dt = Math.min(delta, 0.1);
    const damp = 1 - Math.exp(-5.5 * dt);

    if (prefersReducedMotion) {
      showcaseRef.current.position.y += (0.04 - showcaseRef.current.position.y) * damp;
      showcaseRef.current.rotation.set(0, -0.22, 0);
      return;
    }

    elapsedRef.current += dt;
    const t = elapsedRef.current;
    const p = pointerRef.current;
    const interaction = interactionRef.current;

    const isDragged =
      interaction.isDragging && interaction.selectedObjectId === 'about-atelier';
    const prox = interaction.proximity['about-atelier'] || 0;
    const dragRotY = isDragged ? p.dragDeltaX * 0.45 : 0;
    const dragRotX = isDragged ? -p.dragDeltaY * 0.32 : 0;

    const targetRotY = -0.22 + Math.sin(t * 0.32) * 0.05 + p.x * 0.09 + dragRotY;
    const targetRotX = -p.y * 0.05 + dragRotX;

    showcaseRef.current.position.y = 0.04 + Math.sin(t * 0.72) * 0.04 + prox * 0.04;
    showcaseRef.current.rotation.y += (targetRotY - showcaseRef.current.rotation.y) * damp;
    showcaseRef.current.rotation.x += (targetRotX - showcaseRef.current.rotation.x) * damp;

    if (podGroupRef.current) {
      podGroupRef.current.rotation.y += dt * 0.18;
    }

    if (outerArcRef.current) {
      outerArcRef.current.rotation.z += dt * 0.07;
    }

    if (lightRef.current) {
      const targetIntensity = 7.6 + prox * 2.4;
      lightRef.current.intensity += (targetIntensity - lightRef.current.intensity) * damp;
    }

    // Supporting praline hover/proximity emphasis
    SUPPORTING_PIECES.forEach((spec, idx) => {
      const node = pieceRefs.current[idx];
      if (!node) return;
      const pieceProx = interaction.proximity[spec.id] || 0;
      const isHovered = interaction.hoveredObjectId === spec.id;
      const lift = (isHovered ? 0.1 : pieceProx * 0.06) + Math.sin(t * 0.9 + spec.phase) * 0.02;
      const targetScale = isHovered ? 1.16 : 1 + pieceProx * 0.08;

      node.position.y += (spec.pos[1] + lift - node.position.y) * damp;
      node.scale.setScalar(node.scale.x + (targetScale - node.scale.x) * damp);
    });
  });

  return (
    <group name="env-about" position={[0, 0, -16]}>
      {/* Proximity-responsive warm atelier key/rim light */}
      <pointLight
        ref={lightRef}
        position={[-1.4, 2.5, 3.2]}
        intensity={7.6}
        color="#e6c77e"
        distance={16}
        decay={2}
      />

      <group
        name="about-atelier-root"
        position={isMobile ? [0, 0.72, 0] : [0.78, -0.05, 0]}
        scale={isMobile ? 0.78 : 0.95}
      >
        <group ref={showcaseRef} name="about-atelier-showcase" position={[0, 0.04, 0]}>
          {/* Artisan chocolate mould-inspired stepped slab */}
          <mesh
            name="atelier-mould-slab"
            position={[0, -0.58, 0]}
            geometry={assets.slabGeo}
            material={assets.deepChocolateMat}
          />

          {/* Central sculpted cocoa-pod centerpiece */}
          <group
            ref={podGroupRef}
            position={[0, 0.28, 0]}
            rotation={[0.22, 0.3, -0.28]}
          >
            <mesh geometry={assets.podGeo} material={assets.burgundyMat} />
            <mesh geometry={assets.podGoldBandGeo} material={assets.goldMat} />
          </group>

          {/* Supporting sculpted chocolate pieces */}
          {SUPPORTING_PIECES.map((spec, idx) => (
            <group
              key={spec.id}
              ref={(el) => {
                pieceRefs.current[idx] = el;
              }}
              name={spec.id}
              position={spec.pos}
              rotation={spec.rot}
            >
              <mesh
                geometry={spec.type === 'square' ? assets.squareGeo : assets.truffleGeo}
                material={assets.satinChocolateMat}
              />
            </group>
          ))}

          {/* Restrained gold atelier orbital arc */}
          <mesh
            ref={outerArcRef}
            name="atelier-gold-arc"
            geometry={assets.outerArcGeo}
            material={assets.goldMat}
            rotation={[Math.PI / 2 - 0.34, 0.24, 0]}
          />
        </group>

        {/* Tiered dark chocolate & burgundy plinth */}
        <group name="about-atelier-plinth" position={[0, -1.48, 0]}>
          <mesh geometry={assets.plinthBaseGeo} material={assets.plinthMat} />
          <mesh
            position={[0, 0.16, 0]}
            geometry={assets.plinthTopGeo}
            material={assets.deepChocolateMat}
          />
          <mesh
            position={[0, 0.11, 0]}
            geometry={assets.plinthRingGeo}
            material={assets.goldMat}
          />
        </group>
      </group>
    </group>
  );
}

export default AboutEnvironment;
