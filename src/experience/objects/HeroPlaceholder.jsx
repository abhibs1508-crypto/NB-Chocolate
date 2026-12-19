import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useDeviceCapabilities } from '../../hooks/useDeviceCapabilities.js';

/**
 * Helper to build a rounded square THREE.Shape for beveled placeholder blocks.
 */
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

/**
 * Central hero placeholder reserved for the future Blender GLB chocolate model.
 *
 * Replacement guide:
 * Swap the beveled placeholder meshes inside `<group ref={heroRef}>` with the
 * loaded GLTF scene while keeping the outer group position, scale, and base
 * pedestal alignment intact.
 */
export function HeroPlaceholder({ position = [0, 0, 0] }) {
  const { prefersReducedMotion } = useDeviceCapabilities();
  const heroRef = useRef(null);
  const elapsedRef = useRef(0);

  const assets = useMemo(() => {
    const outerShape = createRoundedSquareShape(1.52, 0.24);
    const bodyGeometry = new THREE.ExtrudeGeometry(outerShape, {
      depth: 0.46,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.11,
      bevelSegments: 10,
      curveSegments: 24,
    });
    bodyGeometry.center();

    // Subtle inset top bevel detail mimicking an artisan molded tablet
    const crownShape = createRoundedSquareShape(0.96, 0.14);
    const crownGeometry = new THREE.ExtrudeGeometry(crownShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 6,
      curveSegments: 18,
    });
    crownGeometry.center();

    // Thin gold halo ring tilted gracefully around the placeholder
    const trimGeometry = new THREE.TorusGeometry(1.32, 0.008, 12, 96);

    // Low-profile luxury pedestal base grounding the central composition
    const pedestalGeometry = new THREE.CylinderGeometry(1.65, 1.88, 0.2, 64);
    const pedestalRingGeometry = new THREE.TorusGeometry(1.65, 0.01, 10, 80);
    pedestalRingGeometry.rotateX(Math.PI / 2);

    // Tempered dark chocolate placeholder material (no heavy transmission pass)
    const chocolateMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#4f2818'),
      roughness: 0.36,
      metalness: 0.06,
      clearcoat: 0.62,
      clearcoatRoughness: 0.3,
      reflectivity: 0.65,
    });

    const deepChocolateMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#432013'),
      roughness: 0.42,
      metalness: 0.05,
      clearcoat: 0.4,
      clearcoatRoughness: 0.34,
    });

    const goldMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#d4a656'),
      roughness: 0.26,
      metalness: 0.76,
      clearcoat: 0.4,
      clearcoatRoughness: 0.2,
    });

    const pedestalMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#1d0c07'),
      roughness: 0.58,
      metalness: 0.16,
    });

    return {
      bodyGeometry,
      crownGeometry,
      trimGeometry,
      pedestalGeometry,
      pedestalRingGeometry,
      chocolateMaterial,
      deepChocolateMaterial,
      goldMaterial,
      pedestalMaterial,
    };
  }, []);

  useEffect(() => {
    return () => {
      assets.bodyGeometry.dispose();
      assets.crownGeometry.dispose();
      assets.trimGeometry.dispose();
      assets.pedestalGeometry.dispose();
      assets.pedestalRingGeometry.dispose();
      assets.chocolateMaterial.dispose();
      assets.deepChocolateMaterial.dispose();
      assets.goldMaterial.dispose();
      assets.pedestalMaterial.dispose();
    };
  }, [assets]);

  useFrame((_, delta) => {
    if (!heroRef.current || prefersReducedMotion) return;
    const dt = Math.min(delta, 0.1);
    elapsedRef.current += dt;

    // Gentle idle rotation and subtle hover breathing so gold rims glide softly
    heroRef.current.rotation.y += dt * 0.22;
    heroRef.current.position.y = 0.08 + Math.sin(elapsedRef.current * 0.9) * 0.08;
  });

  return (
    <group name="hero-placeholder-root" position={position}>
      {/* Central replaceable placeholder slot (future GLB hero model mounts here) */}
      <group
        ref={heroRef}
        name="hero-placeholder"
        position={[0, 0.08, 0]}
        rotation={[0.28, -0.35, 0.12]}
      >
        <mesh
          name="hero-placeholder-body"
          geometry={assets.bodyGeometry}
          material={assets.chocolateMaterial}
        />
        <mesh
          name="hero-placeholder-crown-front"
          position={[0, 0, 0.36]}
          geometry={assets.crownGeometry}
          material={assets.deepChocolateMaterial}
        />
        <mesh
          name="hero-placeholder-crown-back"
          position={[0, 0, -0.36]}
          geometry={assets.crownGeometry}
          material={assets.deepChocolateMaterial}
        />
        <mesh
          name="hero-placeholder-accent-ring"
          geometry={assets.trimGeometry}
          material={assets.goldMaterial}
          rotation={[Math.PI / 2 - 0.32, 0.24, 0]}
        />
      </group>

      {/* Subtle studio pedestal grounding the central composition */}
      <group name="hero-placeholder-pedestal" position={[0, -1.5, 0]}>
        <mesh
          name="pedestal-base"
          geometry={assets.pedestalGeometry}
          material={assets.pedestalMaterial}
        />
        <mesh
          name="pedestal-gold-trim"
          position={[0, 0.1, 0]}
          geometry={assets.pedestalRingGeometry}
          material={assets.goldMaterial}
        />
      </group>
    </group>
  );
}

export default HeroPlaceholder;
