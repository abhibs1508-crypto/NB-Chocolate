import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { useDeviceCapabilities } from '../hooks/useDeviceCapabilities.js';
import { CameraRig } from './camera/CameraRig.jsx';
import { InteractionManager } from './controllers/InteractionManager.jsx';
import { World } from './World.jsx';

/**
 * Single persistent WebGL Canvas for the entire NB Chocolates experience.
 *
 * Architectural invariant: Never mount multiple WebGL canvases. All four
 * environments live inside World and share this Canvas and CameraRig.
 */
export function ExperienceCanvas() {
  const { dpr } = useDeviceCapabilities();

  return (
    <div
      className="fixed inset-0 z-0 h-full w-full pointer-events-none"
      aria-hidden="true"
    >
      <Canvas
        dpr={dpr}
        resize={{ debounce: 0 }}
        camera={{ fov: 38, near: 0.1, far: 180, position: [0, 0.65, 8] }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor('#160805', 1);
        }}
      >
        <color attach="background" args={['#160805']} />
        <Suspense fallback={null}>
          <CameraRig enableParallax enableScrollCamera />
          <InteractionManager />
          <World />
        </Suspense>
      </Canvas>
    </div>
  );
}

export default ExperienceCanvas;
