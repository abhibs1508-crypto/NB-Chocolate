import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

const BACKDROP_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldPosition;

  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const BACKDROP_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColorDeep;
  uniform vec3 uColorMid;
  uniform vec3 uColorWarm;
  uniform vec3 uColorGlow;

  varying vec3 vWorldPosition;

  void main() {
    vec3 dir = normalize(vWorldPosition);

    // Vertical dark chocolate gradient from deep espresso edges to warm brown horizon
    float heightMix = smoothstep(-0.45, 0.55, dir.y);
    float horizonBand = exp(-pow((dir.y + 0.05) * 3.0, 2.0));

    vec3 baseColor = mix(uColorDeep, uColorMid, horizonBand * 0.85);
    baseColor = mix(baseColor, uColorDeep * 0.9, heightMix * 0.55);

    // Soft studio backlight glow positioned behind the central hero composition (-Z)
    vec3 glowDir = normalize(vec3(0.0, 0.06, -1.0));
    float radialGlow = pow(max(dot(dir, glowDir), 0.0), 5.0);
    float tightCore = pow(max(dot(dir, glowDir), 0.0), 18.0);

    vec3 color = baseColor;
    color += uColorWarm * radialGlow * 0.28;
    color += uColorGlow * tightCore * 0.14;

    // Gentle vignette darkening on side/rear hemispheres
    float backWeight = smoothstep(-0.2, -1.0, dir.z);
    color = mix(uColorDeep, color, mix(0.65, 1.0, backWeight));

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const FLOOR_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying float vDist;

  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vDist = length(worldPosition.xz);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const FLOOR_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColorCenter;
  uniform vec3 uColorEdge;
  uniform vec3 uColorPool;

  varying float vDist;

  void main() {
    // Radial fade smoothly into the surrounding dark chocolate atmosphere
    float fade = 1.0 - smoothstep(2.0, 14.0, vDist);
    float pool = exp(-pow(vDist * 0.4, 2.0));

    vec3 color = mix(uColorEdge, uColorCenter, fade);
    color += uColorPool * pool * 0.16;

    gl_FragColor = vec4(color, fade * 0.92);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/**
 * Spatial dark-chocolate studio background using procedural GLSL gradients
 * and atmospheric depth fog. Avoids flat static images and heavy HDR maps.
 */
export function Background() {
  const { domeGeometry, domeMaterial, floorGeometry, floorMaterial, ringGeometry, ringMaterial } =
    useMemo(() => {
      const domeGeo = new THREE.SphereGeometry(120, 32, 24);
      const domeMat = new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uColorDeep: { value: new THREE.Color('#160805') },
          uColorMid: { value: new THREE.Color('#2c140c') },
          uColorWarm: { value: new THREE.Color('#5a2b18') },
          uColorGlow: { value: new THREE.Color('#c69a50') },
        },
        vertexShader: BACKDROP_VERTEX_SHADER,
        fragmentShader: BACKDROP_FRAGMENT_SHADER,
      });

      const floorGeo = new THREE.PlaneGeometry(34, 34, 1, 1);
      floorGeo.rotateX(-Math.PI / 2);

      const floorMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uColorCenter: { value: new THREE.Color('#2a130b') },
          uColorEdge: { value: new THREE.Color('#160805') },
          uColorPool: { value: new THREE.Color('#c69a50') },
        },
        vertexShader: FLOOR_VERTEX_SHADER,
        fragmentShader: FLOOR_FRAGMENT_SHADER,
      });

      // Subtle architectural floor ring to reinforce depth perspective
      const ringGeo = new THREE.RingGeometry(2.85, 2.885, 96);
      ringGeo.rotateX(-Math.PI / 2);
      const ringMat = new THREE.MeshBasicMaterial({
        color: '#c69a50',
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
      });

      return {
        domeGeometry: domeGeo,
        domeMaterial: domeMat,
        floorGeometry: floorGeo,
        floorMaterial: floorMat,
        ringGeometry: ringGeo,
        ringMaterial: ringMat,
      };
    }, []);

  useEffect(() => {
    return () => {
      domeGeometry.dispose();
      domeMaterial.dispose();
      floorGeometry.dispose();
      floorMaterial.dispose();
      ringGeometry.dispose();
      ringMaterial.dispose();
    };
  }, [domeGeometry, domeMaterial, floorGeometry, floorMaterial, ringGeometry, ringMaterial]);

  return (
    <group name="world-background">
      {/* Subtle depth fog anchored to primary dark chocolate background */}
      <fogExp2 attach="fog" args={['#160805', 0.036]} />

      {/* Enclosing gradient studio dome */}
      <mesh
        name="studio-backdrop-dome"
        geometry={domeGeometry}
        material={domeMaterial}
        renderOrder={-2}
      />

      {/* Softly fading horizontal studio plane */}
      <mesh
        name="studio-floor-pool"
        position={[0, -1.62, 0]}
        geometry={floorGeometry}
        material={floorMaterial}
        renderOrder={-1}
      />

      {/* Delicate floor perspective accent ring */}
      <mesh
        name="studio-floor-ring"
        position={[0, -1.6, 0]}
        geometry={ringGeometry}
        material={ringMaterial}
      />
    </group>
  );
}

export default Background;
