import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useDeviceCapabilities } from '../../hooks/useDeviceCapabilities.js';

/**
 * Deterministic PRNG (Mulberry32) so particle distribution is reproducible
 * and avoids StrictMode flicker or runtime jitter.
 */
function createSeededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PARTICLE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;

  attribute float aScale;
  attribute float aPhase;
  attribute float aSpeed;
  attribute float aColorMix;
  attribute float aDepthLayer;

  varying float vColorMix;
  varying float vAlpha;

  void main() {
    vec3 pos = position;

    // Gentle multi-axis atmospheric drift scaled per particle and depth layer
    float driftAmp = mix(0.28, 0.14, aDepthLayer * 0.5);
    pos.y += sin(uTime * aSpeed + aPhase) * driftAmp;
    pos.x += cos(uTime * aSpeed * 0.65 + aPhase * 1.37) * (driftAmp * 0.85);
    pos.z += sin(uTime * aSpeed * 0.45 + aPhase * 0.73) * (driftAmp * 0.55);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float dist = max(-mvPosition.z, 1.0);
    gl_PointSize = aScale * uPixelRatio * (135.0 / dist);
    gl_PointSize = clamp(gl_PointSize, 1.2, 22.0);

    // Subtle twinkle and distance-softened opacity per depth layer
    float twinkle = 0.78 + 0.22 * sin(uTime * (aSpeed * 1.4) + aPhase * 2.1);
    float layerAlpha = aDepthLayer < 0.5 ? 0.34 : (aDepthLayer < 1.5 ? 0.62 : 0.42);
    float fadeDist = smoothstep(32.0, 3.0, dist);

    vColorMix = aColorMix;
    vAlpha = layerAlpha * twinkle * fadeDist;
  }
`;

const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColorCocoa;
  uniform vec3 uColorBronze;
  uniform vec3 uColorGold;

  varying float vColorMix;
  varying float vAlpha;

  void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float d = length(centered);

    // Soft circular bokeh / fine cocoa dust falloff
    float softEdge = 1.0 - smoothstep(0.08, 0.5, d);
    float core = exp(-d * d * 18.0);
    float mask = mix(softEdge, core, 0.45);

    if (mask <= 0.01) discard;

    vec3 color = vColorMix < 0.55
      ? mix(uColorCocoa, uColorBronze, vColorMix / 0.55)
      : mix(uColorBronze, uColorGold, (vColorMix - 0.55) / 0.45);

    gl_FragColor = vec4(color, mask * vAlpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/**
 * Lightweight procedural atmospheric cocoa & gold-dust particle system.
 * Uses a single BufferGeometry + ShaderMaterial draw call with three depth
 * layers, non-uniform distribution, and adaptive counts for mobile/desktop.
 */
export function EnvironmentParticles() {
  const { isMobile, prefersReducedMotion } = useDeviceCapabilities();
  const { gl } = useThree();
  const materialRef = useRef(null);

  const particleCount = isMobile ? 96 : 196;

  const { geometry, material } = useMemo(() => {
    const rand = createSeededRandom(20261218);

    const positions = new Float32Array(particleCount * 3);
    const scales = new Float32Array(particleCount);
    const phases = new Float32Array(particleCount);
    const speeds = new Float32Array(particleCount);
    const colorMix = new Float32Array(particleCount);
    const depthLayers = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      // Layer weights: 22% near foreground, 48% hero midground, 30% deep background
      const layerRoll = rand();
      const layer = layerRoll < 0.22 ? 0 : layerRoll < 0.7 ? 1 : 2;
      depthLayers[i] = layer;

      const angle = rand() * Math.PI * 2;
      let radius;
      let z;
      let y;
      let scale;

      if (layer === 0) {
        // Near foreground bokeh — keep outside central hero sightline
        radius = 2.6 + Math.pow(rand(), 0.7) * 4.2;
        z = 2.2 + rand() * 3.0;
        y = (rand() - 0.5) * 4.4;
        scale = 0.55 + rand() * 0.75;
      } else if (layer === 1) {
        // Midground orbiting around the hero chocolate area
        radius = 1.85 + Math.pow(rand(), 0.8) * 5.8;
        z = (rand() - 0.5) * 6.5 - 0.5;
        y = (rand() - 0.5) * 5.2 + 0.15;
        scale = 0.28 + rand() * 0.48;
      } else {
        // Continuous atmospheric cocoa mist spanning Home -> About -> Products -> Contact
        radius = 2.6 + Math.pow(rand(), 0.65) * 9.5;
        z = 2.0 - rand() * 58.0;
        y = (rand() - 0.45) * 7.8;
        scale = 0.32 + rand() * 0.55;
      }

      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z + Math.sin(angle) * (radius * 0.22);

      scales[i] = scale;
      phases[i] = rand() * Math.PI * 2;
      speeds[i] = 0.18 + rand() * 0.32;

      // Natural balance: mostly cocoa/bronze specks with selective gold highlights
      const tintRoll = rand();
      colorMix[i] = tintRoll < 0.45 ? rand() * 0.45 : tintRoll < 0.78 ? 0.45 + rand() * 0.32 : 0.78 + rand() * 0.22;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
    geo.setAttribute('aColorMix', new THREE.BufferAttribute(colorMix, 1));
    geo.setAttribute('aDepthLayer', new THREE.BufferAttribute(depthLayers, 1));

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: gl.getPixelRatio() },
        uColorCocoa: { value: new THREE.Color('#6b3822') },
        uColorBronze: { value: new THREE.Color('#c69a50') },
        uColorGold: { value: new THREE.Color('#e6c77e') },
      },
      vertexShader: PARTICLE_VERTEX_SHADER,
      fragmentShader: PARTICLE_FRAGMENT_SHADER,
    });

    return { geometry: geo, material: mat };
  }, [particleCount, gl]);

  useEffect(() => {
    material.uniforms.uPixelRatio.value = gl.getPixelRatio();
  }, [gl, material]);

  useEffect(() => {
    materialRef.current = material;
    return () => {
      materialRef.current = null;
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((_, delta) => {
    if (prefersReducedMotion || !materialRef.current) return;
    materialRef.current.uniforms.uTime.value += Math.min(delta, 0.1);
  });

  return (
    <points
      name="environment-particles"
      geometry={geometry}
      material={material}
      frustumCulled={false}
    />
  );
}

export default EnvironmentParticles;
