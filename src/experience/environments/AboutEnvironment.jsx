import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { usePointer } from '../../hooks/usePointer.js';
import { useDeviceCapabilities } from '../../hooks/useDeviceCapabilities.js';

/**
 * Helper to create a rounded square THREE.Shape for beveled chocolate tiles.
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

const ACCENT_DROPLET_POSITIONS = [
  [-1.25, 0.65, 0.45, 0.08],
  [1.18, 0.85, -0.35, 0.065],
  [1.32, -0.45, 0.52, 0.075],
  [-1.08, -0.58, -0.48, 0.06],
  [0.25, 1.28, -0.55, 0.055],
];

/**
 * About environment zone ("The Art of Handmade Chocolate") at [0, 0, -16].
 *
 * Composes an editorial chocolate atelier showcase positioned slightly to the
 * right of center so the left-aligned "Our Story" copy remains unobstructed.
 * Shares the persistent world, LightingRig, and pointerRef without creating
 * a separate Canvas or camera controller.
 */
export function AboutEnvironment() {
  const { pointerRef } = usePointer();
  const { isMobile, prefersReducedMotion } = useDeviceCapabilities();

  const showcaseRef = useRef(null);
  const outerArcRef = useRef(null);
  const innerArcRef = useRef(null);
  const elapsedRef = useRef(0);

  const assets = useMemo(() => {
    // Tiered dark-chocolate & burgundy-espresso atelier plinth
    const plinthBaseGeo = new THREE.CylinderGeometry(1.72, 1.95, 0.22, 64);
    const plinthTopGeo = new THREE.CylinderGeometry(1.22, 1.35, 0.14, 64);
    const plinthRingGeo = new THREE.TorusGeometry(1.72, 0.009, 10, 80);
    plinthRingGeo.rotateX(Math.PI / 2);

    // Sculpted praline dome centerpiece
    const domeGeo = new THREE.SphereGeometry(0.62, 40, 28);
    domeGeo.scale(1.0, 0.72, 1.0);

    // Layered beveled chocolate squares flanking the central dome
    const tileShape = createRoundedSquareShape(0.84, 0.14);
    const tileGeo = new THREE.ExtrudeGeometry(tileShape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.045,
      bevelSegments: 6,
      curveSegments: 14,
    });
    tileGeo.center();

    // Delicate gold atelier ribbon arcs
    const outerArcGeo = new THREE.TorusGeometry(1.58, 0.007, 10, 96);
    const innerArcGeo = new THREE.TorusGeometry(1.2, 0.006, 10, 84);

    // Shared sphere for cocoa-droplet / praline accents
    const dropletGeo = new THREE.SphereGeometry(1, 18, 14);
    dropletGeo.scale(0.85, 1.18, 0.85);

    const chocolateMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#4a2214'),
      roughness: 0.38,
      metalness: 0.04,
      clearcoat: 0.45,
      clearcoatRoughness: 0.3,
      reflectivity: 0.58,
    });

    const deepChocolateMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#32150b'),
      roughness: 0.44,
      metalness: 0.04,
      clearcoat: 0.32,
      clearcoatRoughness: 0.36,
    });

    const goldMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#d4a656'),
      roughness: 0.25,
      metalness: 0.78,
      clearcoat: 0.4,
      clearcoatRoughness: 0.2,
    });

    const plinthMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#210c09'),
      roughness: 0.56,
      metalness: 0.14,
    });

    return {
      plinthBaseGeo,
      plinthTopGeo,
      plinthRingGeo,
      domeGeo,
      tileGeo,
      outerArcGeo,
      innerArcGeo,
      dropletGeo,
      chocolateMaterial,
      deepChocolateMaterial,
      goldMaterial,
      plinthMaterial,
    };
  }, []);

  useEffect(() => {
    return () => {
      assets.plinthBaseGeo.dispose();
      assets.plinthTopGeo.dispose();
      assets.plinthRingGeo.dispose();
      assets.domeGeo.dispose();
      assets.tileGeo.dispose();
      assets.outerArcGeo.dispose();
      assets.innerArcGeo.dispose();
      assets.dropletGeo.dispose();
      assets.chocolateMaterial.dispose();
      assets.deepChocolateMaterial.dispose();
      assets.goldMaterial.dispose();
      assets.plinthMaterial.dispose();
    };
  }, [assets]);

  useFrame((_, delta) => {
    if (!showcaseRef.current) return;
    const dt = Math.min(delta, 0.1);
    const damp = 1 - Math.exp(-5.5 * dt);

    if (prefersReducedMotion) {
      showcaseRef.current.position.y += (0.06 - showcaseRef.current.position.y) * damp;
      showcaseRef.current.rotation.x += (0 - showcaseRef.current.rotation.x) * damp;
      showcaseRef.current.rotation.y += (-0.18 - showcaseRef.current.rotation.y) * damp;
      return;
    }

    elapsedRef.current += dt;
    const t = elapsedRef.current;

    const p = pointerRef.current;
    const floatY = 0.06 + Math.sin(t * 0.72) * 0.045;
    const targetRotY = -0.18 + Math.sin(t * 0.34) * 0.06 + p.x * 0.09;
    const targetRotX = -p.y * 0.05;

    showcaseRef.current.position.y = floatY;
    showcaseRef.current.rotation.y += (targetRotY - showcaseRef.current.rotation.y) * damp;
    showcaseRef.current.rotation.x += (targetRotX - showcaseRef.current.rotation.x) * damp;

    if (outerArcRef.current) {
      outerArcRef.current.rotation.z += dt * 0.08;
    }
    if (innerArcRef.current) {
      innerArcRef.current.rotation.z -= dt * 0.06;
    }
  });

  return (
    <group name="env-about" position={[0, 0, -16]}>
      {/* Warm local studio key/rim accent for the atelier zone */}
      <pointLight
        position={[-1.4, 2.4, 3.2]}
        intensity={7.5}
        color="#e6c77e"
        distance={16}
        decay={2}
      />

      {/* Offset right on desktop/tablet; centered higher on mobile above text */}
      <group
        name="about-atelier-root"
        position={isMobile ? [0, 0.72, 0] : [0.75, -0.05, 0]}
      >
        <group ref={showcaseRef} name="about-atelier-showcase" position={[0, 0.06, 0]}>
          {/* Central sculpted chocolate truffle dome */}
          <mesh
            name="atelier-praline-dome"
            position={[0, 0.16, 0]}
            geometry={assets.domeGeo}
            material={assets.chocolateMaterial}
          />

          {/* Flanking beveled artisan chocolate squares */}
          <mesh
            name="atelier-tile-left"
            position={[-0.78, -0.2, 0.28]}
            rotation={[-0.42, 0.38, 0.18]}
            geometry={assets.tileGeo}
            material={assets.deepChocolateMaterial}
          />
          <mesh
            name="atelier-tile-right"
            position={[0.78, -0.24, -0.22]}
            rotation={[-0.36, -0.44, -0.15]}
            geometry={assets.tileGeo}
            material={assets.chocolateMaterial}
          />

          {/* Restrained gold atelier orbital arcs */}
          <mesh
            ref={outerArcRef}
            name="atelier-gold-arc-outer"
            geometry={assets.outerArcGeo}
            material={assets.goldMaterial}
            rotation={[Math.PI / 2 - 0.34, 0.24, 0]}
          />
          <mesh
            ref={innerArcRef}
            name="atelier-gold-arc-inner"
            geometry={assets.innerArcGeo}
            material={assets.goldMaterial}
            rotation={[Math.PI / 2 + 0.26, -0.28, 0]}
          />

          {/* Organic cocoa-inspired droplet accents */}
          {ACCENT_DROPLET_POSITIONS.map(([x, y, z, scale], idx) => (
            <mesh
              key={idx}
              name={`atelier-cocoa-droplet-${idx}`}
              position={[x, y, z]}
              scale={scale}
              geometry={assets.dropletGeo}
              material={idx % 2 === 0 ? assets.goldMaterial : assets.chocolateMaterial}
            />
          ))}
        </group>

        {/* Tiered dark chocolate & burgundy plinth */}
        <group name="about-atelier-plinth" position={[0, -1.48, 0]}>
          <mesh
            name="atelier-plinth-base"
            geometry={assets.plinthBaseGeo}
            material={assets.plinthMaterial}
          />
          <mesh
            name="atelier-plinth-top"
            position={[0, 0.16, 0]}
            geometry={assets.plinthTopGeo}
            material={assets.deepChocolateMaterial}
          />
          <mesh
            name="atelier-plinth-gold-ring"
            position={[0, 0.11, 0]}
            geometry={assets.plinthRingGeo}
            material={assets.goldMaterial}
          />
        </group>
      </group>
    </group>
  );
}

export default AboutEnvironment;
