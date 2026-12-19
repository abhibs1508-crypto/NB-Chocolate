import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { usePointer } from '../../hooks/usePointer.js';
import { useDeviceCapabilities } from '../../hooks/useDeviceCapabilities.js';

/**
 * Flowing sculptural liquid-chocolate ribbon & antique-gold filigree strand
 * wrapping gracefully around the HeroSculpture.
 */
export function CocoaSwirlRibbon({ revealRef }) {
  const { pointerRef } = usePointer();
  const { isMobile, prefersReducedMotion } = useDeviceCapabilities();

  const groupRef = useRef(null);
  const elapsedRef = useRef(0);

  const assets = useMemo(() => {
    const radialSegments = isMobile ? 10 : 14;
    const tubularSegments = isMobile ? 72 : 112;

    const points = [
      new THREE.Vector3(-1.48, -1.15, 0.65),
      new THREE.Vector3(-1.55, -0.35, 1.05),
      new THREE.Vector3(-0.55, 0.48, 1.18),
      new THREE.Vector3(0.95, 0.85, 0.62),
      new THREE.Vector3(1.52, 0.25, -0.58),
      new THREE.Vector3(0.55, 1.05, -1.08),
      new THREE.Vector3(-0.85, 1.38, -0.45),
      new THREE.Vector3(-1.05, 1.68, 0.25),
    ];

    const ribbonCurve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.5);
    const ribbonGeo = new THREE.TubeGeometry(
      ribbonCurve,
      tubularSegments,
      0.056,
      radialSegments,
      false
    );

    const filigreePoints = points.map(
      (pt, i) =>
        new THREE.Vector3(pt.x * 1.05, pt.y + 0.09 + (i % 2) * 0.025, pt.z * 1.05)
    );
    const filigreeCurve = new THREE.CatmullRomCurve3(
      filigreePoints,
      false,
      'catmullrom',
      0.5
    );
    const filigreeGeo = new THREE.TubeGeometry(
      filigreeCurve,
      Math.floor(tubularSegments * 0.85),
      0.011,
      8,
      false
    );

    const moltenChocolateMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#3b180c'),
      roughness: 0.18,
      metalness: 0.05,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
      reflectivity: 0.8,
    });

    const goldFiligreeMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#d4a656'),
      roughness: 0.24,
      metalness: 0.8,
      clearcoat: 0.42,
      clearcoatRoughness: 0.18,
    });

    return { ribbonGeo, filigreeGeo, moltenChocolateMat, goldFiligreeMat };
  }, [isMobile]);

  useEffect(() => {
    return () => {
      assets.ribbonGeo.dispose();
      assets.filigreeGeo.dispose();
      assets.moltenChocolateMat.dispose();
      assets.goldFiligreeMat.dispose();
    };
  }, [assets]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const dt = Math.min(delta, 0.1);
    const damp = 1 - Math.exp(-5 * dt);
    const reveal = revealRef?.current ? revealRef.current.ribbon : 1;

    if (prefersReducedMotion) {
      groupRef.current.scale.setScalar(1);
      groupRef.current.position.set(0, 0, 0);
      groupRef.current.rotation.set(0, 0, 0);
      return;
    }

    elapsedRef.current += dt;
    const t = elapsedRef.current;
    const p = pointerRef.current;

    const targetScale = 0.72 + reveal * 0.28;
    const targetRotY = Math.sin(t * 0.42) * 0.08 + p.x * 0.06;
    const targetRotX = -p.y * 0.04 + p.intensity * 0.03;
    const targetY = Math.sin(t * 0.6) * 0.035;

    groupRef.current.scale.setScalar(targetScale);
    groupRef.current.position.y += (targetY - groupRef.current.position.y) * damp;
    groupRef.current.rotation.y += (targetRotY - groupRef.current.rotation.y) * damp;
    groupRef.current.rotation.x += (targetRotX - groupRef.current.rotation.x) * damp;
  });

  return (
    <group ref={groupRef} name="cocoa-swirl-ribbon">
      <mesh geometry={assets.ribbonGeo} material={assets.moltenChocolateMat} />
      <mesh geometry={assets.filigreeGeo} material={assets.goldFiligreeMat} />
    </group>
  );
}

export default CocoaSwirlRibbon;
