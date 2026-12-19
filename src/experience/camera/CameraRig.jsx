import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useExperience } from '../../hooks/useExperience.js';
import { CameraPath } from './CameraPath.js';
import { CameraComposer } from './CameraComposer.js';

/**
 * Centralized camera rig inside the single persistent R3F Canvas.
 * Sole owner of `camera.position` and `camera.lookAt` via CameraComposer.
 */
export function CameraRig({
  enableParallax = true,
  enableScrollCamera = true,
} = {}) {
  const { camera, size } = useThree();
  const {
    pointerRef,
    scrollRef,
    transitionRef,
    deviceRef,
    pointerController,
    scrollController,
  } = useExperience();

  const composer = useMemo(() => new CameraComposer(new CameraPath()), []);

  const desiredPosition = useRef(new THREE.Vector3());
  const desiredTarget = useRef(new THREE.Vector3());
  const currentTarget = useRef(new THREE.Vector3(0, -0.22, 0));
  const neutralPointer = useRef({ x: 0, y: 0 });

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const { prefersReducedMotion, isMobile } = deviceRef.current;

    // Advance centralized ref-based controllers once per frame
    pointerController.update(dt, { reducedMotion: prefersReducedMotion });

    if (enableScrollCamera) {
      scrollController.update(dt, prefersReducedMotion ? 24 : 8);
    }

    composer.compose({
      scrollProgress: enableScrollCamera ? scrollRef.current.progress : 0,
      pointer: enableParallax ? pointerRef.current : neutralPointer.current,
      transition: transitionRef.current,
      reducedMotion: prefersReducedMotion,
      isMobile,
      outPosition: desiredPosition.current,
      outTarget: desiredTarget.current,
    });

    // Responsive framing pullback on portrait tablet/mobile viewports
    const aspect = size.width / Math.max(size.height, 1);
    if (aspect < 1.15) {
      desiredPosition.current.z += THREE.MathUtils.clamp((1.15 - aspect) * 6.8, 0, 4.8);
    }

    const cameraDamping = prefersReducedMotion ? 20 : 6;
    const dampAlpha = 1 - Math.exp(-cameraDamping * dt);
    camera.position.lerp(desiredPosition.current, dampAlpha);
    currentTarget.current.lerp(desiredTarget.current, dampAlpha);
    camera.lookAt(currentTarget.current);
  });

  return null;
}

export default CameraRig;
