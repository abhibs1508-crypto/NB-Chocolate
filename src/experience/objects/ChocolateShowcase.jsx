import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { usePointer } from '../../hooks/usePointer.js';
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
 * Custom LatheGeometry for a sculpted truffle dome with subtle tiered collar.
 */
function createTruffleDomeGeometry() {
  const points = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.21, 0.0),
    new THREE.Vector2(0.23, 0.06),
    new THREE.Vector2(0.21, 0.14),
    new THREE.Vector2(0.16, 0.22),
    new THREE.Vector2(0.08, 0.27),
    new THREE.Vector2(0.0, 0.285),
  ];
  return new THREE.LatheGeometry(points, 32);
}

/**
 * Custom LatheGeometry for a fluted patisserie praline cup with ganache crown.
 */
function createPralineCupGeometry() {
  const points = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.15, 0.0),
    new THREE.Vector2(0.2, 0.12),
    new THREE.Vector2(0.22, 0.2),
    new THREE.Vector2(0.17, 0.22),
    new THREE.Vector2(0.12, 0.25),
    new THREE.Vector2(0.0, 0.27),
  ];
  return new THREE.LatheGeometry(points, 14);
}

/**
 * Custom LatheGeometry for a tapered oval gianduja praline.
 */
function createOvalPralineGeometry() {
  const points = [
    new THREE.Vector2(0.0, -0.17),
    new THREE.Vector2(0.12, -0.14),
    new THREE.Vector2(0.18, -0.05),
    new THREE.Vector2(0.19, 0.04),
    new THREE.Vector2(0.14, 0.13),
    new THREE.Vector2(0.06, 0.18),
    new THREE.Vector2(0.0, 0.19),
  ];
  const geo = new THREE.LatheGeometry(points, 28);
  geo.scale(1.25, 0.85, 0.9);
  return geo;
}

const FLOATING_CHOCOLATES = [
  { type: 'truffle', pos: [-0.42, 0.62, 0.28], rot: [0.22, 0.4, -0.12], phase: 0.0 },
  { type: 'square', pos: [0.38, 0.82, 0.1], rot: [-0.35, -0.45, 0.24], phase: 1.1 },
  { type: 'cup', pos: [0.02, 1.08, -0.06], rot: [0.28, 0.2, 0.14], phase: 2.2 },
  { type: 'oval', pos: [-0.18, 0.45, -0.22], rot: [0.18, -0.6, 0.3], phase: 3.3 },
  { type: 'square', pos: [0.55, 0.36, -0.18], rot: [0.42, 0.3, -0.25], phase: 4.1 },
];

const NESTLED_CHOCOLATES = [
  { type: 'truffle', pos: [-0.52, 0.05, 0.36], rot: [0, 0.2, 0] },
  { type: 'cup', pos: [0.0, 0.05, 0.38], rot: [0, 0.5, 0] },
  { type: 'square', pos: [0.52, 0.08, 0.34], rot: [-Math.PI / 2 + 0.12, 0.15, 0.2] },
  { type: 'oval', pos: [-0.48, 0.08, -0.26], rot: [0.15, 0.8, 0] },
  { type: 'truffle', pos: [0.48, 0.05, -0.28], rot: [0, -0.3, 0] },
];

const FLECK_COUNT = 28;

/**
 * THE CHOCOLATE SHOWCASE — Redesigned Products 3D Centerpiece.
 *
 * Features a partially opened luxury chocolate gift box (hinged lid, recessed
 * burgundy interior, compartment dividers, gold trim), multiple individually
 * sculpted chocolate silhouettes emerging from the box, a flowing molten
 * chocolate & gold filigree ribbon, and instanced cocoa/gold flecks.
 */
export function ChocolateShowcase({ position = [0, 0, 0], scale = 1 }) {
  const { pointerRef } = usePointer();
  const { prefersReducedMotion } = useDeviceCapabilities();

  const rootRef = useRef(null);
  const ribbonGroupRef = useRef(null);
  const floatingRefs = useRef([]);
  const flecksRef = useRef(null);
  const elapsedRef = useRef(0);
  const dummyObj = useMemo(() => new THREE.Object3D(), []);

  const assets = useMemo(() => {
    // 1. Presentation stage disc + concentric gold inlay rings
    const stageGeo = new THREE.CylinderGeometry(2.15, 2.38, 0.18, 64);
    const stageRingOuterGeo = new THREE.TorusGeometry(2.15, 0.01, 10, 96);
    stageRingOuterGeo.rotateX(Math.PI / 2);
    const stageRingInnerGeo = new THREE.TorusGeometry(1.58, 0.007, 10, 80);
    stageRingInnerGeo.rotateX(Math.PI / 2);

    // 2. Luxury Gift Box Base (walls + recessed interior + gold trim)
    const boxOuterGeo = new THREE.BoxGeometry(1.78, 0.42, 1.38);
    const boxInteriorGeo = new THREE.BoxGeometry(1.62, 0.34, 1.22);
    const boxGoldTrimGeo = new THREE.BoxGeometry(1.82, 0.045, 1.42);
    const dividerLongGeo = new THREE.BoxGeometry(1.6, 0.18, 0.025);
    const dividerShortGeo = new THREE.BoxGeometry(0.025, 0.18, 1.2);

    // 3. Hinged Gift Box Lid (beveled outer lid + gold border + inner liner)
    const lidGeo = new THREE.BoxGeometry(1.84, 0.12, 1.44);
    const lidGoldRimGeo = new THREE.BoxGeometry(1.86, 0.035, 1.46);
    const lidInnerGeo = new THREE.BoxGeometry(1.66, 0.04, 1.26);

    // 4. Distinct Sculpted Chocolate Geometries
    const truffleGeo = createTruffleDomeGeometry();
    const cupGeo = createPralineCupGeometry();
    const ovalGeo = createOvalPralineGeometry();

    const squareShape = createRoundedRectShape(0.36, 0.36, 0.065);
    const squareGeo = new THREE.ExtrudeGeometry(squareShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.03,
      bevelSegments: 5,
      curveSegments: 10,
    });
    squareGeo.center();

    // Thin gold foil accent band for beveled squares
    const squareFoilGeo = new THREE.BoxGeometry(0.39, 0.022, 0.19);

    // 5. Flowing Sculpted Molten Chocolate Ribbon + Gold Filigree Strand
    const ribbonPoints = [
      new THREE.Vector3(-1.55, -0.55, 0.75),
      new THREE.Vector3(-1.35, 0.15, 1.05),
      new THREE.Vector3(-0.35, 0.72, 1.08),
      new THREE.Vector3(0.95, 0.95, 0.45),
      new THREE.Vector3(1.42, 0.48, -0.65),
      new THREE.Vector3(0.45, 1.18, -1.05),
      new THREE.Vector3(-0.85, 1.38, -0.45),
      new THREE.Vector3(-1.12, 1.55, 0.38),
    ];
    const ribbonCurve = new THREE.CatmullRomCurve3(ribbonPoints, false, 'catmullrom', 0.5);
    const ribbonGeo = new THREE.TubeGeometry(ribbonCurve, 110, 0.052, 14, false);

    const filigreePoints = ribbonPoints.map(
      (pt, i) => new THREE.Vector3(pt.x * 1.04, pt.y + 0.08 + (i % 2) * 0.03, pt.z * 1.04)
    );
    const filigreeCurve = new THREE.CatmullRomCurve3(filigreePoints, false, 'catmullrom', 0.5);
    const filigreeGeo = new THREE.TubeGeometry(filigreeCurve, 96, 0.011, 8, false);

    // 6. Instanced fleck geometry
    const fleckGeo = new THREE.OctahedronGeometry(0.028, 0);

    // Materials
    const stageMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#1c0a07'),
      roughness: 0.32,
      metalness: 0.18,
      clearcoat: 0.48,
      clearcoatRoughness: 0.28,
    });

    const boxExteriorMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#24100a'),
      roughness: 0.48,
      metalness: 0.08,
      clearcoat: 0.25,
      clearcoatRoughness: 0.4,
    });

    const burgundyVelvetMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#280d0b'),
      roughness: 0.85,
      metalness: 0.02,
    });

    const darkChocolateMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#472113'),
      roughness: 0.38,
      metalness: 0.04,
      clearcoat: 0.46,
      clearcoatRoughness: 0.28,
      reflectivity: 0.6,
    });

    const velvetChocolateMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#34160c'),
      roughness: 0.52,
      metalness: 0.03,
      clearcoat: 0.22,
      clearcoatRoughness: 0.42,
    });

    const moltenRibbonMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#3c1a0e'),
      roughness: 0.2,
      metalness: 0.05,
      clearcoat: 0.88,
      clearcoatRoughness: 0.14,
      reflectivity: 0.78,
    });

    const goldMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#d4a656'),
      roughness: 0.25,
      metalness: 0.8,
      clearcoat: 0.42,
      clearcoatRoughness: 0.18,
    });

    // Deterministic orbital data for instanced flecks
    const fleckSeeds = Array.from({ length: FLECK_COUNT }, (_, i) => {
      const angle = (i / FLECK_COUNT) * Math.PI * 2;
      const radius = 1.15 + ((i * 37) % 100) / 95;
      const y = -0.3 + ((i * 53) % 100) / 52;
      const scale = 0.65 + ((i * 19) % 10) / 14;
      return { angle, radius, y, scale, speed: 0.18 + (i % 5) * 0.04 };
    });

    return {
      stageGeo,
      stageRingOuterGeo,
      stageRingInnerGeo,
      boxOuterGeo,
      boxInteriorGeo,
      boxGoldTrimGeo,
      dividerLongGeo,
      dividerShortGeo,
      lidGeo,
      lidGoldRimGeo,
      lidInnerGeo,
      truffleGeo,
      cupGeo,
      ovalGeo,
      squareGeo,
      squareFoilGeo,
      ribbonGeo,
      filigreeGeo,
      fleckGeo,
      stageMat,
      boxExteriorMat,
      burgundyVelvetMat,
      darkChocolateMat,
      velvetChocolateMat,
      moltenRibbonMat,
      goldMat,
      fleckSeeds,
    };
  }, []);

  useEffect(() => {
    return () => {
      assets.stageGeo.dispose();
      assets.stageRingOuterGeo.dispose();
      assets.stageRingInnerGeo.dispose();
      assets.boxOuterGeo.dispose();
      assets.boxInteriorGeo.dispose();
      assets.boxGoldTrimGeo.dispose();
      assets.dividerLongGeo.dispose();
      assets.dividerShortGeo.dispose();
      assets.lidGeo.dispose();
      assets.lidGoldRimGeo.dispose();
      assets.lidInnerGeo.dispose();
      assets.truffleGeo.dispose();
      assets.cupGeo.dispose();
      assets.ovalGeo.dispose();
      assets.squareGeo.dispose();
      assets.squareFoilGeo.dispose();
      assets.ribbonGeo.dispose();
      assets.filigreeGeo.dispose();
      assets.fleckGeo.dispose();
      assets.stageMat.dispose();
      assets.boxExteriorMat.dispose();
      assets.burgundyVelvetMat.dispose();
      assets.darkChocolateMat.dispose();
      assets.velvetChocolateMat.dispose();
      assets.moltenRibbonMat.dispose();
      assets.goldMat.dispose();
    };
  }, [assets]);

  useFrame((_, delta) => {
    if (!rootRef.current) return;
    const dt = Math.min(delta, 0.1);
    const damp = 1 - Math.exp(-5.5 * dt);

    if (prefersReducedMotion) {
      rootRef.current.rotation.x += (0 - rootRef.current.rotation.x) * damp;
      rootRef.current.rotation.y += (0.18 - rootRef.current.rotation.y) * damp;
      return;
    }

    elapsedRef.current += dt;
    const t = elapsedRef.current;
    const p = pointerRef.current;

    // Restrained pointer-responsive tilt on the showcase group
    const targetRotY = 0.18 + p.x * 0.085;
    const targetRotX = -p.y * 0.045;
    rootRef.current.rotation.y += (targetRotY - rootRef.current.rotation.y) * damp;
    rootRef.current.rotation.x += (targetRotX - rootRef.current.rotation.x) * damp;

    // Subtle breathing rotation on the sculpted molten chocolate ribbon
    if (ribbonGroupRef.current) {
      ribbonGroupRef.current.rotation.y = Math.sin(t * 0.35) * 0.08;
      ribbonGroupRef.current.position.y = Math.sin(t * 0.55) * 0.03;
    }

    // Gentle floating & slow rotation of emerging chocolates
    floatingRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const spec = FLOATING_CHOCOLATES[idx];
      mesh.position.y = spec.pos[1] + Math.sin(t * 0.85 + spec.phase) * 0.055;
      mesh.rotation.y = spec.rot[1] + t * (0.18 + (idx % 2) * 0.08);
    });

    // Instanced floating gold/cocoa flecks
    if (flecksRef.current) {
      for (let i = 0; i < FLECK_COUNT; i++) {
        const f = assets.fleckSeeds[i];
        const a = f.angle + t * f.speed;
        dummyObj.position.set(
          Math.cos(a) * f.radius,
          f.y + Math.sin(t * 0.9 + i) * 0.08,
          Math.sin(a) * f.radius
        );
        dummyObj.rotation.set(t * 0.5 + i, t * 0.7, 0);
        dummyObj.scale.setScalar(f.scale);
        dummyObj.updateMatrix();
        flecksRef.current.setMatrixAt(i, dummyObj.matrix);
      }
      flecksRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const renderChocolatePiece = (type) => {
    switch (type) {
      case 'truffle':
        return (
          <mesh
            geometry={assets.truffleGeo}
            material={assets.velvetChocolateMat}
          />
        );
      case 'cup':
        return (
          <group>
            <mesh geometry={assets.cupGeo} material={assets.darkChocolateMat} />
            <mesh
              position={[0, 0.25, 0]}
              scale={0.055}
              geometry={assets.fleckGeo}
              material={assets.goldMat}
            />
          </group>
        );
      case 'oval':
        return (
          <mesh geometry={assets.ovalGeo} material={assets.darkChocolateMat} />
        );
      case 'square':
      default:
        return (
          <group>
            <mesh
              geometry={assets.squareGeo}
              material={assets.darkChocolateMat}
            />
            <mesh
              geometry={assets.squareFoilGeo}
              material={assets.goldMat}
              rotation={[0, 0, 0.6]}
            />
          </group>
        );
    }
  };

  return (
    <group
      ref={rootRef}
      name="chocolate-showcase"
      position={position}
      scale={scale}
      rotation={[0, 0.18, 0]}
    >
      {/* Reflective presentation stage */}
      <group position={[0, -0.92, 0]}>
        <mesh geometry={assets.stageGeo} material={assets.stageMat} />
        <mesh
          position={[0, 0.095, 0]}
          geometry={assets.stageRingOuterGeo}
          material={assets.goldMat}
        />
        <mesh
          position={[0, 0.096, 0]}
          geometry={assets.stageRingInnerGeo}
          material={assets.goldMat}
        />
      </group>

      {/* Partially Opened Luxury Chocolate Gift Box */}
      <group name="luxury-gift-box" position={[0, -0.56, 0.08]} rotation={[0.06, 0.12, 0]}>
        {/* Outer box walls & gold trim */}
        <mesh geometry={assets.boxOuterGeo} material={assets.boxExteriorMat} />
        <mesh
          position={[0, 0.06, 0]}
          geometry={assets.boxInteriorGeo}
          material={assets.burgundyVelvetMat}
        />
        <mesh
          position={[0, 0.18, 0]}
          geometry={assets.boxGoldTrimGeo}
          material={assets.goldMat}
        />

        {/* Interior compartment dividers */}
        <mesh
          position={[0, 0.16, 0]}
          geometry={assets.dividerLongGeo}
          material={assets.boxExteriorMat}
        />
        <mesh
          position={[-0.28, 0.16, 0]}
          geometry={assets.dividerShortGeo}
          material={assets.boxExteriorMat}
        />
        <mesh
          position={[0.28, 0.16, 0]}
          geometry={assets.dividerShortGeo}
          material={assets.boxExteriorMat}
        />

        {/* Hinged partially opened lid tilted invitingly along back edge */}
        <group position={[0, 0.21, -0.68]} rotation={[-0.74, 0, 0]}>
          <group position={[0, 0.06, 0.68]}>
            <mesh geometry={assets.lidGeo} material={assets.boxExteriorMat} />
            <mesh
              position={[0, -0.02, 0]}
              geometry={assets.lidGoldRimGeo}
              material={assets.goldMat}
            />
            <mesh
              position={[0, -0.05, 0]}
              geometry={assets.lidInnerGeo}
              material={assets.burgundyVelvetMat}
            />
          </group>
        </group>

        {/* Nestled chocolates inside box compartments */}
        {NESTLED_CHOCOLATES.map((item, idx) => (
          <group
            key={`nestled-${idx}`}
            position={item.pos}
            rotation={item.rot}
            scale={0.85}
          >
            {renderChocolatePiece(item.type)}
          </group>
        ))}
      </group>

      {/* Emerging Sculpted Chocolates rising out of the open box */}
      {FLOATING_CHOCOLATES.map((item, idx) => (
        <group
          key={`floating-${idx}`}
          ref={(el) => {
            floatingRefs.current[idx] = el;
          }}
          position={item.pos}
          rotation={item.rot}
        >
          {renderChocolatePiece(item.type)}
        </group>
      ))}

      {/* Flowing Liquid-Chocolate Ribbon & Gold Filigree */}
      <group ref={ribbonGroupRef} name="molten-chocolate-ribbon-group">
        <mesh geometry={assets.ribbonGeo} material={assets.moltenRibbonMat} />
        <mesh geometry={assets.filigreeGeo} material={assets.goldMat} />
      </group>

      {/* Instanced Floating Gold & Cocoa Flecks */}
      <instancedMesh
        ref={flecksRef}
        args={[assets.fleckGeo, assets.goldMat, FLECK_COUNT]}
      />
    </group>
  );
}

export default ChocolateShowcase;
