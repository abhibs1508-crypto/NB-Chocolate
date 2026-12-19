import { useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useExperience } from '../../hooks/useExperience.js';

/**
 * Single centralized raycast & proximity evaluator inside the persistent Canvas.
 * Keeps InteractionEngine decoupled from CameraRig while sharing one frame loop.
 */
export function InteractionManager() {
  const { camera } = useThree();
  const { interactionEngine, pointerRef, deviceRef } = useExperience();

  useEffect(() => {
    return () => {
      interactionEngine.clear();
    };
  }, [interactionEngine]);

  useFrame((_, delta) => {
    interactionEngine.evaluate({
      camera,
      pointer: pointerRef.current,
      delta,
      reducedMotion: deviceRef.current.prefersReducedMotion,
    });
  });

  return null;
}

export default InteractionManager;
