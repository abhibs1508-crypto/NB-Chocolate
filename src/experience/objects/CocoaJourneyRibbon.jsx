import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useDeviceCapabilities } from '../../hooks/useDeviceCapabilities.js';

const SEAL_POSITIONS = [
  [-0.95, -1.52, -7.5],
  [1.45, -1.5, -23.5],
  [-1.25, -1.5, -39.5],
];

/**
 * Shared connecting visual element across all four NB Chocolates environments
 * (Home -> About -> Products -> Contact).
 *
 * Renders a restrained molten-chocolate & antique-gold architectural ribbon
 * along the lower periphery of the camera corridor with instanced cocoa-leaf
 * gold seal markers at each chapter transition.
 */
export function CocoaJourneyRibbon() {
  const { isMobile, prefersReducedMotion } = useDeviceCapabilities();
  const sealsRef = useRef(null);
  const elapsedRef = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const assets = useMemo(() => {
    const tubularSegments = isMobile ? 96 : 160;

    // Gentle peripheral S-curve spanning Home (z=0) -> About (-16) -> Products (-32) -> Contact (-48)
    const chocoPoints = [
      new THREE.Vector3(-1.8, -1.62, 2.5),
      new THREE.Vector3(-2.3, -1.58, -7.5),
      new THREE.Vector3(2.2, -1.56, -15.5),
      new THREE.Vector3(2.5, -1.56, -24.0),
      new THREE.Vector3(-2.4, -1.56, -32.0),
      new THREE.Vector3(-1.9, -1.58, -40.5),
      new THREE.Vector3(1.6, -1.6, -47.5),
    ];

    const goldPoints = chocoPoints.map(
      (pt, idx) => new THREE.Vector3(pt.x * 1.03, pt.y + 0.045 + (idx % 2) * 0.015, pt.z)
    );

    const chocoCurve = new THREE.CatmullRomCurve3(chocoPoints, false, 'catmullrom', 0.5);
    const goldCurve = new THREE.CatmullRomCurve3(goldPoints, false, 'catmullrom', 0.5);

    const chocoGeo = new THREE.TubeGeometry(chocoCurve, tubularSegments, 0.036, 8, false);
    const goldGeo = new THREE.TubeGeometry(goldCurve, tubularSegments, 0.01, 6, false);

    // Cocoa-leaf seal marker geometry
    const sealGeo = new THREE.OctahedronGeometry(0.085, 0);
    sealGeo.scale(0.85, 0.35, 1.35);

    const chocoMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#3b180c'),
      roughness: 0.24,
      metalness: 0.05,
      clearcoat: 0.82,
      clearcoatRoughness: 0.16,
    });

    const goldMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#c69a50'),
      roughness: 0.28,
      metalness: 0.78,
      clearcoat: 0.35,
      clearcoatRoughness: 0.22,
    });

    return { chocoGeo, goldGeo, sealGeo, chocoMat, goldMat };
  }, [isMobile]);

  useEffect(() => {
    return () => {
      assets.chocoGeo.dispose();
      assets.goldGeo.dispose();
      assets.sealGeo.dispose();
      assets.chocoMat.dispose();
      assets.goldMat.dispose();
    };
  }, [assets]);

  useFrame((_, delta) => {
    if (!sealsRef.current) return;
    const dt = Math.min(delta, 0.1);
    if (!prefersReducedMotion) {
      elapsedRef.current += dt;
    }
    const t = elapsedRef.current;

    for (let i = 0; i < SEAL_POSITIONS.length; i++) {
      const [x, y, z] = SEAL_POSITIONS[i];
      dummy.position.set(
        x,
        y + (prefersReducedMotion ? 0 : Math.sin(t * 0.8 + i * 1.4) * 0.04),
        z
      );
      dummy.rotation.set(0.15, t * 0.35 + i, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      sealsRef.current.setMatrixAt(i, dummy.matrix);
    }
    sealsRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group name="cocoa-journey-ribbon">
      <mesh geometry={assets.chocoGeo} material={assets.chocoMat} />
      <mesh geometry={assets.goldGeo} material={assets.goldMat} />
      <instancedMesh
        ref={sealsRef}
        args={[assets.sealGeo, assets.goldMat, SEAL_POSITIONS.length]}
      />
    </group>
  );
}

export default CocoaJourneyRibbon;
