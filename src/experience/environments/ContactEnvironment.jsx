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
 * Contact environment zone ("Make Every Bite Special") at [0, 0, -48].
 *
 * Calm, refined closing chapter featuring a beveled luxury chocolate gift box
 * wrapped in antique-gold ribbon, crowned with a cocoa-leaf gold emblem seal,
 * three sculpted chocolate truffles, and architectural gold framing rings.
 */
export function ContactEnvironment() {
  const { pointerRef } = usePointer();
  const { registerInteractive, interactionRef } = useInteraction();
  const { isMobile, prefersReducedMotion } = useDeviceCapabilities();

  const groupRef = useRef(null);
  const giftBoxRef = useRef(null);
  const frameOuterRef = useRef(null);
  const lightRef = useRef(null);
  const elapsedRef = useRef(0);

  useEffect(() => {
    if (!giftBoxRef.current) return undefined;
    return registerInteractive('contact-gift-box', giftBoxRef.current, {
      proximityRadius: 0.75,
      draggable: true,
    });
  }, [registerInteractive]);

  const assets = useMemo(() => {
    const plinthGeo = new THREE.CylinderGeometry(1.7, 1.94, 0.2, 64);
    const plinthRingGeo = new THREE.TorusGeometry(1.7, 0.01, 10, 84);
    plinthRingGeo.rotateX(Math.PI / 2);

    // Architectural brushed-gold framing rings
    const frameOuterGeo = new THREE.TorusGeometry(1.72, 0.008, 10, 96);
    const frameInnerGeo = new THREE.TorusGeometry(1.38, 0.006, 10, 84);

    // Beveled closed luxury chocolate gift box + chamfered lid
    const bodyShape = createRoundedRectShape(1.24, 0.96, 0.09);
    const boxBodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 0.38,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.028,
      bevelSegments: 4,
      curveSegments: 10,
    });
    boxBodyGeo.center();
    boxBodyGeo.rotateX(-Math.PI / 2);

    const lidShape = createRoundedRectShape(1.32, 1.04, 0.1);
    const boxLidGeo = new THREE.ExtrudeGeometry(lidShape, {
      depth: 0.11,
      bevelEnabled: true,
      bevelThickness: 0.028,
      bevelSize: 0.026,
      bevelSegments: 4,
      curveSegments: 10,
    });
    boxLidGeo.center();
    boxLidGeo.rotateX(-Math.PI / 2);

    // Crossed antique-gold gift ribbon + cocoa-leaf emblem seal on lid
    const ribbonCrossXGeo = new THREE.BoxGeometry(1.38, 0.56, 0.1);
    const ribbonCrossZGeo = new THREE.BoxGeometry(0.1, 0.56, 1.1);
    const sealRingGeo = new THREE.TorusGeometry(0.15, 0.012, 10, 48);
    sealRingGeo.rotateX(Math.PI / 2);
    const leafSealGeo = new THREE.OctahedronGeometry(0.085, 0);
    leafSealGeo.scale(0.8, 0.32, 1.35);

    // Accompanying sculpted truffles
    const truffleGeo = new THREE.SphereGeometry(0.18, 28, 20);
    truffleGeo.scale(1, 0.82, 1);

    const plinthMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#210c09'),
      roughness: 0.54,
      metalness: 0.15,
    });

    const boxMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#34160c'),
      roughness: 0.44,
      metalness: 0.06,
      clearcoat: 0.38,
      clearcoatRoughness: 0.32,
    });

    const truffleMat = new THREE.MeshPhysicalMaterial({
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

    return {
      plinthGeo,
      plinthRingGeo,
      frameOuterGeo,
      frameInnerGeo,
      boxBodyGeo,
      boxLidGeo,
      ribbonCrossXGeo,
      ribbonCrossZGeo,
      sealRingGeo,
      leafSealGeo,
      truffleGeo,
      plinthMat,
      boxMat,
      truffleMat,
      goldMat,
    };
  }, []);

  useEffect(() => {
    return () => {
      assets.plinthGeo.dispose();
      assets.plinthRingGeo.dispose();
      assets.frameOuterGeo.dispose();
      assets.frameInnerGeo.dispose();
      assets.boxBodyGeo.dispose();
      assets.boxLidGeo.dispose();
      assets.ribbonCrossXGeo.dispose();
      assets.ribbonCrossZGeo.dispose();
      assets.sealRingGeo.dispose();
      assets.leafSealGeo.dispose();
      assets.truffleGeo.dispose();
      assets.plinthMat.dispose();
      assets.boxMat.dispose();
      assets.truffleMat.dispose();
      assets.goldMat.dispose();
    };
  }, [assets]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const dt = Math.min(delta, 0.1);
    const damp = 1 - Math.exp(-5.0 * dt);

    if (prefersReducedMotion) {
      groupRef.current.rotation.set(0, -0.22, 0);
      if (giftBoxRef.current) giftBoxRef.current.rotation.set(0, 0, 0);
      return;
    }

    elapsedRef.current += dt;
    const t = elapsedRef.current;
    const p = pointerRef.current;
    const interaction = interactionRef.current;

    const isDragged =
      interaction.isDragging && interaction.selectedObjectId === 'contact-gift-box';
    const prox = interaction.proximity['contact-gift-box'] || 0;
    const dragRotY = isDragged ? p.dragDeltaX * 0.45 : 0;
    const dragRotX = isDragged ? -p.dragDeltaY * 0.3 : 0;

    const targetRotY = -0.22 + Math.sin(t * 0.28) * 0.04 + p.x * 0.07;
    const targetRotX = -p.y * 0.04;

    groupRef.current.rotation.y += (targetRotY - groupRef.current.rotation.y) * damp;
    groupRef.current.rotation.x += (targetRotX - groupRef.current.rotation.x) * damp;

    if (giftBoxRef.current) {
      giftBoxRef.current.rotation.y += (dragRotY - giftBoxRef.current.rotation.y) * damp;
      giftBoxRef.current.rotation.x += (dragRotX - giftBoxRef.current.rotation.x) * damp;
    }

    if (frameOuterRef.current) {
      frameOuterRef.current.rotation.z += dt * 0.05;
    }

    if (lightRef.current) {
      const targetIntensity = 7.2 + prox * 2.2;
      lightRef.current.intensity += (targetIntensity - lightRef.current.intensity) * damp;
    }
  });

  return (
    <group name="env-contact" position={[0, 0, -48]}>
      {/* Calm warm closing studio light */}
      <pointLight
        ref={lightRef}
        position={[-1.6, 2.5, 3.4]}
        intensity={7.2}
        color="#e6c77e"
        distance={16}
        decay={2}
      />

      <group
        ref={groupRef}
        name="contact-closing-root"
        position={isMobile ? [0, 0.72, 0] : [0.85, -0.05, 0]}
        scale={isMobile ? 0.78 : 0.96}
        rotation={[0, -0.22, 0]}
      >
        {/* Architectural gold framing */}
        <mesh
          ref={frameOuterRef}
          geometry={assets.frameOuterGeo}
          material={assets.goldMat}
          rotation={[0.32, 0.28, 0]}
        />
        <mesh
          geometry={assets.frameInnerGeo}
          material={assets.goldMat}
          rotation={[-0.26, -0.34, 0]}
        />

        {/* Beveled Luxury Gift Box + Gold Ribbon + Cocoa-Leaf Seal */}
        <group ref={giftBoxRef} name="contact-gift-box" position={[0, -0.78, 0]}>
          <mesh
            position={[0, 0.22, 0]}
            geometry={assets.boxBodyGeo}
            material={assets.boxMat}
          />
          <mesh
            position={[0, 0.48, 0]}
            geometry={assets.boxLidGeo}
            material={assets.boxMat}
          />
          <mesh
            position={[0, 0.28, 0]}
            geometry={assets.ribbonCrossXGeo}
            material={assets.goldMat}
          />
          <mesh
            position={[0, 0.28, 0]}
            geometry={assets.ribbonCrossZGeo}
            material={assets.goldMat}
          />
          {/* Cocoa-leaf emblem seal crowning the ribbon intersection */}
          <mesh
            position={[0, 0.565, 0]}
            geometry={assets.sealRingGeo}
            material={assets.goldMat}
          />
          <mesh
            position={[0, 0.575, 0]}
            rotation={[0, 0.4, 0]}
            geometry={assets.leafSealGeo}
            material={assets.goldMat}
          />

          {/* Three sculpted truffle accents */}
          <mesh
            position={[-0.9, 0.14, 0.44]}
            geometry={assets.truffleGeo}
            material={assets.truffleMat}
          />
          <mesh
            position={[0.92, 0.14, 0.36]}
            geometry={assets.truffleGeo}
            material={assets.truffleMat}
          />
          <mesh
            position={[0.76, 0.14, -0.52]}
            geometry={assets.truffleGeo}
            material={assets.truffleMat}
          />
        </group>

        {/* Plinth */}
        <group position={[0, -1.0, 0]}>
          <mesh geometry={assets.plinthGeo} material={assets.plinthMat} />
          <mesh
            position={[0, 0.1, 0]}
            geometry={assets.plinthRingGeo}
            material={assets.goldMat}
          />
        </group>
      </group>
    </group>
  );
}

export default ContactEnvironment;
