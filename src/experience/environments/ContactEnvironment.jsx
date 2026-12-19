import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { usePointer } from '../../hooks/usePointer.js';
import { useDeviceCapabilities } from '../../hooks/useDeviceCapabilities.js';

/**
 * Contact environment zone ("Let's Connect") at [0, 0, -48].
 *
 * Calmer closing chapter of the continuous 3D world featuring architectural
 * brushed-gold framing, a closed luxury chocolate gift box with gold ribbon
 * band, and two sculpted truffle accents on a dark burgundy-chocolate plinth.
 */
export function ContactEnvironment() {
  const { pointerRef } = usePointer();
  const { isMobile, prefersReducedMotion } = useDeviceCapabilities();

  const groupRef = useRef(null);
  const frameOuterRef = useRef(null);
  const elapsedRef = useRef(0);

  const assets = useMemo(() => {
    const plinthGeo = new THREE.CylinderGeometry(1.65, 1.88, 0.2, 64);
    const plinthRingGeo = new THREE.TorusGeometry(1.65, 0.009, 10, 80);
    plinthRingGeo.rotateX(Math.PI / 2);

    // Architectural brushed-gold framing rings
    const frameOuterGeo = new THREE.TorusGeometry(1.68, 0.008, 10, 96);
    const frameInnerGeo = new THREE.TorusGeometry(1.36, 0.006, 10, 84);

    // Closed luxury chocolate gift box + ribbon wrap
    const boxBodyGeo = new THREE.BoxGeometry(1.24, 0.42, 0.96);
    const boxLidGeo = new THREE.BoxGeometry(1.3, 0.14, 1.02);
    const ribbonCrossXGeo = new THREE.BoxGeometry(1.32, 0.56, 0.11);
    const ribbonCrossZGeo = new THREE.BoxGeometry(0.11, 0.56, 1.04);

    // Accompanying truffle spheres
    const truffleGeo = new THREE.SphereGeometry(0.19, 28, 20);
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
      clearcoat: 0.36,
      clearcoatRoughness: 0.34,
    });

    const truffleMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#4a2214'),
      roughness: 0.38,
      metalness: 0.04,
      clearcoat: 0.48,
      clearcoatRoughness: 0.28,
    });

    const goldMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#d4a656'),
      roughness: 0.25,
      metalness: 0.8,
      clearcoat: 0.42,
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
      groupRef.current.rotation.x += (0 - groupRef.current.rotation.x) * damp;
      groupRef.current.rotation.y += (-0.22 - groupRef.current.rotation.y) * damp;
      return;
    }

    elapsedRef.current += dt;
    const t = elapsedRef.current;
    const p = pointerRef.current;

    const targetRotY = -0.22 + Math.sin(t * 0.28) * 0.04 + p.x * 0.07;
    const targetRotX = -p.y * 0.04;

    groupRef.current.rotation.y += (targetRotY - groupRef.current.rotation.y) * damp;
    groupRef.current.rotation.x += (targetRotX - groupRef.current.rotation.x) * damp;

    if (frameOuterRef.current) {
      frameOuterRef.current.rotation.z += dt * 0.05;
    }
  });

  return (
    <group name="env-contact" position={[0, 0, -48]}>
      {/* Calm warm closing studio light */}
      <pointLight
        position={[-1.6, 2.5, 3.4]}
        intensity={7.0}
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

        {/* Supporting Closed Gift Box + Truffle Accents */}
        <group position={[0, -0.78, 0]}>
          <mesh
            position={[0, 0.21, 0]}
            geometry={assets.boxBodyGeo}
            material={assets.boxMat}
          />
          <mesh
            position={[0, 0.44, 0]}
            geometry={assets.boxLidGeo}
            material={assets.boxMat}
          />
          <mesh
            position={[0, 0.25, 0]}
            geometry={assets.ribbonCrossXGeo}
            material={assets.goldMat}
          />
          <mesh
            position={[0, 0.25, 0]}
            geometry={assets.ribbonCrossZGeo}
            material={assets.goldMat}
          />

          {/* Two sculpted truffle accents */}
          <mesh
            position={[-0.86, 0.15, 0.42]}
            geometry={assets.truffleGeo}
            material={assets.truffleMat}
          />
          <mesh
            position={[0.88, 0.15, 0.36]}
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
