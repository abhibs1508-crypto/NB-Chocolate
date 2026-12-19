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
  shape.lineTo(halfVal(hw) - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  return shape;
}

function halfVal(v) {
  return v;
}

function createCrownTruffleGeometry() {
  const points = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.32, 0.0),
    new THREE.Vector2(0.36, 0.08),
    new THREE.Vector2(0.33, 0.2),
    new THREE.Vector2(0.24, 0.32),
    new THREE.Vector2(0.12, 0.41),
    new THREE.Vector2(0.0, 0.44),
  ];
  return new THREE.LatheGeometry(points, 36);
}

/**
 * Central Signature Artisan Chocolate Sculpture.
 *
 * Combines a diagonally split, deeply beveled dark-chocolate bar pair with
 * burgundy-ganache core detail, a sculpted truffle crown, brushed-gold
 * emblem ring, and dark-burgundy presentation plinth.
 */
export function HeroSculpture({ revealRef }) {
  const { pointerRef } = usePointer();
  const { registerInteractive, interactionRef } = useInteraction();
  const { prefersReducedMotion } = useDeviceCapabilities();

  const sculptureRef = useRef(null);
  const upperHalfRef = useRef(null);
  const lowerHalfRef = useRef(null);
  const crownRef = useRef(null);
  const elapsedRef = useRef(0);

  useEffect(() => {
    if (!sculptureRef.current) return undefined;
    return registerInteractive('hero-sculpture', sculptureRef.current, {
      proximityRadius: 0.85,
      draggable: true,
    });
  }, [registerInteractive]);

  const assets = useMemo(() => {
    // Split artisan tablet halves (upper & lower beveled blocks)
    const slabShape = createRoundedRectShape(1.48, 1.02, 0.16);
    const slabGeo = new THREE.ExtrudeGeometry(slabShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.065,
      bevelSize: 0.055,
      bevelSegments: 7,
      curveSegments: 16,
    });
    slabGeo.center();

    // Inset burgundy-ganache stepped relief plaque on each half
    const reliefShape = createRoundedRectShape(1.04, 0.64, 0.1);
    const reliefGeo = new THREE.ExtrudeGeometry(reliefShape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 4,
      curveSegments: 12,
    });
    reliefGeo.center();

    // Gold foil core strip peeking along the artisan break seam
    const foilSeamGeo = new THREE.BoxGeometry(1.36, 0.032, 0.26);

    // Sculpted truffle crown + delicate brushed-gold emblem ring
    const crownGeo = createCrownTruffleGeometry();
    const crownRingGeo = new THREE.TorusGeometry(0.46, 0.011, 12, 64);
    crownRingGeo.rotateX(Math.PI / 2);

    // Presentation stage plinth
    const plinthGeo = new THREE.CylinderGeometry(1.75, 1.98, 0.2, 64);
    const plinthOuterRingGeo = new THREE.TorusGeometry(1.75, 0.01, 10, 88);
    plinthOuterRingGeo.rotateX(Math.PI / 2);
    const plinthInnerRingGeo = new THREE.TorusGeometry(1.22, 0.007, 10, 72);
    plinthInnerRingGeo.rotateX(Math.PI / 2);

    // Three distinct chocolate surface finishes
    const satinChocolateMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#4a2214'),
      roughness: 0.36,
      metalness: 0.04,
      clearcoat: 0.52,
      clearcoatRoughness: 0.26,
      reflectivity: 0.62,
    });

    const cocoaDustedMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#32160c'),
      roughness: 0.62,
      metalness: 0.03,
      clearcoat: 0.14,
      clearcoatRoughness: 0.52,
    });

    const burgundyGanacheMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#3e1512'),
      roughness: 0.28,
      metalness: 0.05,
      clearcoat: 0.68,
      clearcoatRoughness: 0.2,
    });

    const goldMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#d4a656'),
      roughness: 0.24,
      metalness: 0.8,
      clearcoat: 0.42,
      clearcoatRoughness: 0.18,
    });

    const plinthMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#1d0a07'),
      roughness: 0.42,
      metalness: 0.16,
      clearcoat: 0.35,
      clearcoatRoughness: 0.32,
    });

    return {
      slabGeo,
      reliefGeo,
      foilSeamGeo,
      crownGeo,
      crownRingGeo,
      plinthGeo,
      plinthOuterRingGeo,
      plinthInnerRingGeo,
      satinChocolateMat,
      cocoaDustedMat,
      burgundyGanacheMat,
      goldMat,
      plinthMat,
    };
  }, []);

  useEffect(() => {
    return () => {
      assets.slabGeo.dispose();
      assets.reliefGeo.dispose();
      assets.foilSeamGeo.dispose();
      assets.crownGeo.dispose();
      assets.crownRingGeo.dispose();
      assets.plinthGeo.dispose();
      assets.plinthOuterRingGeo.dispose();
      assets.plinthInnerRingGeo.dispose();
      assets.satinChocolateMat.dispose();
      assets.cocoaDustedMat.dispose();
      assets.burgundyGanacheMat.dispose();
      assets.goldMat.dispose();
      assets.plinthMat.dispose();
    };
  }, [assets]);

  useFrame((_, delta) => {
    if (!sculptureRef.current) return;
    const dt = Math.min(delta, 0.1);
    const damp = 1 - Math.exp(-6 * dt);
    const reveal = revealRef?.current ? revealRef.current.base : 1;

    if (prefersReducedMotion) {
      sculptureRef.current.scale.setScalar(1);
      sculptureRef.current.position.set(0, 0.15, 0);
      sculptureRef.current.rotation.set(0.14, -0.34, 0.06);
      return;
    }

    elapsedRef.current += dt;
    const t = elapsedRef.current;

    const p = pointerRef.current;
    const interaction = interactionRef.current;
    const isDragged =
      interaction.isDragging && interaction.selectedObjectId === 'hero-sculpture';
    const prox = interaction.proximity['hero-sculpture'] || 0;
    const disp = interaction.displacement['hero-sculpture'];

    // Controlled drag + proximity + velocity-influenced tilt
    const dragRotY = isDragged ? p.dragDeltaX * 0.5 : 0;
    const dragRotX = isDragged ? -p.dragDeltaY * 0.36 : 0;
    const velBoost = 1 + p.intensity * 0.35;

    const targetRotY =
      -0.34 + Math.sin(t * 0.38) * 0.045 + p.x * 0.12 * velBoost + dragRotY;
    const targetRotX = 0.14 - p.y * 0.08 * velBoost + dragRotX;
    const targetY = 0.15 + Math.sin(t * 0.85) * 0.05 + prox * 0.05 - (1 - reveal) * 0.35;
    const targetX = (disp ? -disp.x * 0.08 : 0);

    const s = 0.88 + reveal * 0.12;
    sculptureRef.current.scale.setScalar(s);
    sculptureRef.current.position.x += (targetX - sculptureRef.current.position.x) * damp;
    sculptureRef.current.position.y += (targetY - sculptureRef.current.position.y) * damp;
    sculptureRef.current.rotation.y += (targetRotY - sculptureRef.current.rotation.y) * damp;
    sculptureRef.current.rotation.x += (targetRotX - sculptureRef.current.rotation.x) * damp;

    // Subtle independent breathing separation between the split halves & crown
    if (upperHalfRef.current && lowerHalfRef.current) {
      const splitOffset = 0.58 + Math.sin(t * 0.9) * 0.025 + prox * 0.045;
      upperHalfRef.current.position.y += (splitOffset - upperHalfRef.current.position.y) * damp;
      lowerHalfRef.current.position.y += (-splitOffset - lowerHalfRef.current.position.y) * damp;
    }
    if (crownRef.current) {
      crownRef.current.position.y = 0.56 + Math.sin(t * 1.1 + 0.8) * 0.035;
      crownRef.current.rotation.y += dt * 0.22;
    }
  });

  return (
    <group name="hero-sculpture-root">
      <group
        ref={sculptureRef}
        name="hero-sculpture"
        position={[0, 0.15, 0]}
        rotation={[0.14, -0.34, 0.06]}
      >
        {/* Upper beveled chocolate half */}
        <group ref={upperHalfRef} position={[0, 0.58, 0.04]} rotation={[0.04, 0.05, -0.05]}>
          <mesh geometry={assets.slabGeo} material={assets.satinChocolateMat} />
          <mesh
            position={[0, 0, 0.13]}
            geometry={assets.reliefGeo}
            material={assets.burgundyGanacheMat}
          />
          <mesh
            position={[0, -0.52, 0]}
            geometry={assets.foilSeamGeo}
            material={assets.goldMat}
          />
        </group>

        {/* Lower cocoa-dusted chocolate half */}
        <group ref={lowerHalfRef} position={[0, -0.58, -0.04]} rotation={[-0.06, -0.05, 0.04]}>
          <mesh geometry={assets.slabGeo} material={assets.cocoaDustedMat} />
          <mesh
            position={[0, 0, 0.13]}
            geometry={assets.reliefGeo}
            material={assets.satinChocolateMat}
          />
        </group>

        {/* Sculpted truffle crown perched above */}
        <group ref={crownRef} position={[0.42, 0.56, 0.34]} rotation={[0.18, 0, -0.14]}>
          <mesh geometry={assets.crownGeo} material={assets.burgundyGanacheMat} />
          <mesh position={[0, 0.08, 0]} geometry={assets.crownRingGeo} material={assets.goldMat} />
        </group>
      </group>

      {/* Studio presentation plinth */}
      <group name="hero-sculpture-plinth" position={[0, -1.52, 0]}>
        <mesh geometry={assets.plinthGeo} material={assets.plinthMat} />
        <mesh
          position={[0, 0.102, 0]}
          geometry={assets.plinthOuterRingGeo}
          material={assets.goldMat}
        />
        <mesh
          position={[0, 0.103, 0]}
          geometry={assets.plinthInnerRingGeo}
          material={assets.goldMat}
        />
      </group>
    </group>
  );
}

export default HeroSculpture;
