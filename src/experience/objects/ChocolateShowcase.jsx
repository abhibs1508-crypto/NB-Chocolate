import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { usePointer } from '../../hooks/usePointer.js';
import { useInteraction } from '../../hooks/useInteraction.js';
import { useExperience } from '../../hooks/useExperience.js';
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
  { id: 'product-piece-0', type: 'truffle', pos: [-0.42, 0.62, 0.28], rot: [0.22, 0.4, -0.12], phase: 0.0 },
  { id: 'product-piece-1', type: 'square', pos: [0.38, 0.82, 0.1], rot: [-0.35, -0.45, 0.24], phase: 1.1 },
  { id: 'product-piece-2', type: 'cup', pos: [0.02, 1.08, -0.06], rot: [0.28, 0.2, 0.14], phase: 2.2 },
  { id: 'product-piece-3', type: 'oval', pos: [-0.18, 0.45, -0.22], rot: [0.18, -0.6, 0.3], phase: 3.3 },
  { id: 'product-piece-4', type: 'square', pos: [0.55, 0.36, -0.18], rot: [0.42, 0.3, -0.25], phase: 4.1 },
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
 * THE CHOCOLATE SHOWCASE — Interactive Products 3D Centerpiece.
 *
 * Registers the gift box showcase and each emerging chocolate piece with
 * InteractionEngine for individual hover/touch highlight, subtle elevation,
 * and controlled drag inspection without altering scroll or camera ownership.
 */
export function ChocolateShowcase({ position = [0, 0, 0], scale = 1 }) {
  const { pointerRef } = usePointer();
  const { productConfigRef } = useExperience();
  const { registerInteractive, interactionRef } = useInteraction();
  const { prefersReducedMotion } = useDeviceCapabilities();

  const rootRef = useRef(null);
  const ribbonGroupRef = useRef(null);
  const floatingRefs = useRef([]);
  const focusRingRef = useRef(null);
  const flecksRef = useRef(null);
  const elapsedRef = useRef(0);
  const dummyObj = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    const cleanups = [];
    if (rootRef.current) {
      cleanups.push(
        registerInteractive('product-showcase', rootRef.current, {
          proximityRadius: 0.9,
          draggable: true,
        })
      );
    }
    FLOATING_CHOCOLATES.forEach((spec, idx) => {
      const node = floatingRefs.current[idx];
      if (node) {
        cleanups.push(
          registerInteractive(spec.id, node, {
            proximityRadius: 0.5,
            draggable: true,
          })
        );
      }
    });
    return () => cleanups.forEach((fn) => fn());
  }, [registerInteractive]);

  const assets = useMemo(() => {
    // 1. Presentation stage disc + concentric gold inlay rings
    const stageGeo = new THREE.CylinderGeometry(2.15, 2.38, 0.18, 64);
    const stageRingOuterGeo = new THREE.TorusGeometry(2.15, 0.01, 10, 96);
    stageRingOuterGeo.rotateX(Math.PI / 2);
    const stageRingInnerGeo = new THREE.TorusGeometry(1.58, 0.007, 10, 80);
    stageRingInnerGeo.rotateX(Math.PI / 2);

    // 2. Luxury Gift Box Base (walls + recessed velvet interior + double gold trim)
    const boxOuterGeo = new THREE.BoxGeometry(1.78, 0.42, 1.38);
    const boxInteriorGeo = new THREE.BoxGeometry(1.62, 0.34, 1.22);
    const boxGoldTrimGeo = new THREE.BoxGeometry(1.82, 0.045, 1.42);
    const boxBaseGoldTrimGeo = new THREE.BoxGeometry(1.81, 0.025, 1.41);
    const dividerLongGeo = new THREE.BoxGeometry(1.6, 0.18, 0.025);
    const dividerShortGeo = new THREE.BoxGeometry(0.025, 0.18, 1.2);

    // 3. Beveled Hinged Gift Box Lid (ExtrudeGeometry for smooth luxury chamfer)
    const lidShape = createRoundedRectShape(1.8, 1.4, 0.08);
    const lidGeo = new THREE.ExtrudeGeometry(lidShape, {
      depth: 0.09,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.022,
      bevelSegments: 4,
      curveSegments: 10,
    });
    lidGeo.center();
    lidGeo.rotateX(Math.PI / 2);

    const lidGoldRimGeo = new THREE.BoxGeometry(1.86, 0.032, 1.46);
    const lidInnerGeo = new THREE.BoxGeometry(1.66, 0.035, 1.26);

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

    // 6. Focus highlight ring + instanced flecks
    const focusRingGeo = new THREE.TorusGeometry(0.34, 0.009, 10, 48);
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
      roughness: 0.46,
      metalness: 0.08,
      clearcoat: 0.28,
      clearcoatRoughness: 0.38,
    });

    const burgundyVelvetMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#280d0b'),
      roughness: 0.92,
      metalness: 0.01,
    });

    const darkChocolateMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#472113'),
      roughness: 0.36,
      metalness: 0.04,
      clearcoat: 0.5,
      clearcoatRoughness: 0.26,
      reflectivity: 0.62,
    });

    const velvetChocolateMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#34160c'),
      roughness: 0.54,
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
      roughness: 0.24,
      metalness: 0.82,
      clearcoat: 0.44,
      clearcoatRoughness: 0.18,
    });

    const fleckSeeds = Array.from({ length: FLECK_COUNT }, (_, i) => {
      const angle = (i / FLECK_COUNT) * Math.PI * 2;
      const radius = 1.15 + ((i * 37) % 100) / 95;
      const y = -0.3 + ((i * 53) % 100) / 52;
      const fleckScale = 0.65 + ((i * 19) % 10) / 14;
      return { angle, radius, y, scale: fleckScale, speed: 0.18 + (i % 5) * 0.04 };
    });

    return {
      stageGeo,
      stageRingOuterGeo,
      stageRingInnerGeo,
      boxOuterGeo,
      boxInteriorGeo,
      boxGoldTrimGeo,
      boxBaseGoldTrimGeo,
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
      focusRingGeo,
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
      assets.boxBaseGoldTrimGeo.dispose();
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
      assets.focusRingGeo.dispose();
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
      rootRef.current.rotation.set(0, 0.18, 0);
      if (focusRingRef.current) focusRingRef.current.visible = false;
      return;
    }

    elapsedRef.current += dt;
    const t = elapsedRef.current;
    const p = pointerRef.current;
    const interaction = interactionRef.current;

    const isShowcaseDragged =
      interaction.isDragging && interaction.selectedObjectId === 'product-showcase';
    const dragRotY = isShowcaseDragged ? p.dragDeltaX * 0.42 : 0;
    const dragRotX = isShowcaseDragged ? -p.dragDeltaY * 0.28 : 0;

    // Restrained pointer-responsive tilt + pack-size scale response
    const config = productConfigRef.current;
    const targetPackScale =
      scale * (config.packId === 'pack-18' ? 1.05 : 0.96);
    const currentScale = rootRef.current.scale.x;
    const nextScale = currentScale + (targetPackScale - currentScale) * damp;
    rootRef.current.scale.setScalar(nextScale);

    // Subtle warm gold finish response when "With Dry Fruits" is selected
    const targetGoldRoughness =
      config.optionId === 'with-dry-fruits' ? 0.16 : 0.24;
    assets.goldMat.roughness += (targetGoldRoughness - assets.goldMat.roughness) * damp;

    const targetRotY = 0.18 + p.x * 0.085 + dragRotY;
    const targetRotX = -p.y * 0.045 + dragRotX;
    rootRef.current.rotation.y += (targetRotY - rootRef.current.rotation.y) * damp;
    rootRef.current.rotation.x += (targetRotX - rootRef.current.rotation.x) * damp;

    if (ribbonGroupRef.current) {
      ribbonGroupRef.current.rotation.y = Math.sin(t * 0.35) * 0.08;
      ribbonGroupRef.current.position.y = Math.sin(t * 0.55) * 0.03;
    }

    // Individual chocolate inspection (hover highlight, selection, controlled drag)
    let activeFocusNode = null;
    floatingRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const spec = FLOATING_CHOCOLATES[idx];
      const isHovered = interaction.hoveredObjectId === spec.id;
      const isSelected = interaction.selectedObjectId === spec.id;
      const isPieceDragged = interaction.isDragging && isSelected;

      const lift = isSelected ? 0.14 : isHovered ? 0.08 : 0;
      const targetScale = isSelected ? 1.2 : isHovered ? 1.12 : 1;

      const targetY = spec.pos[1] + Math.sin(t * 0.85 + spec.phase) * 0.055 + lift;
      mesh.position.y += (targetY - mesh.position.y) * damp;
      mesh.scale.setScalar(mesh.scale.x + (targetScale - mesh.scale.x) * damp);

      if (isPieceDragged) {
        mesh.rotation.y += (spec.rot[1] + p.dragDeltaX * 1.6 - mesh.rotation.y) * damp;
        mesh.rotation.x += (spec.rot[0] - p.dragDeltaY * 1.2 - mesh.rotation.x) * damp;
      } else {
        mesh.rotation.y = spec.rot[1] + t * (0.18 + (idx % 2) * 0.08);
        mesh.rotation.x += (spec.rot[0] - mesh.rotation.x) * damp;
      }

      if (isSelected || isHovered) {
        activeFocusNode = mesh;
      }
    });

    if (focusRingRef.current) {
      if (activeFocusNode) {
        focusRingRef.current.visible = true;
        focusRingRef.current.position.lerp(activeFocusNode.position, damp);
        focusRingRef.current.rotation.z += dt * 0.8;
      } else {
        focusRingRef.current.visible = false;
      }
    }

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
        <mesh
          position={[0, -0.18, 0]}
          geometry={assets.boxBaseGoldTrimGeo}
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

        {/* Beveled hinged lid tilted invitingly along back edge */}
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

      {/* Emerging Interactive Sculpted Chocolates */}
      {FLOATING_CHOCOLATES.map((item, idx) => (
        <group
          key={item.id}
          ref={(el) => {
            floatingRefs.current[idx] = el;
          }}
          name={item.id}
          position={item.pos}
          rotation={item.rot}
        >
          {renderChocolatePiece(item.type)}
        </group>
      ))}

      {/* Dynamic gold focus ring on hovered/selected chocolate */}
      <mesh
        ref={focusRingRef}
        visible={false}
        geometry={assets.focusRingGeo}
        material={assets.goldMat}
        rotation={[Math.PI / 2, 0, 0]}
      />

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
