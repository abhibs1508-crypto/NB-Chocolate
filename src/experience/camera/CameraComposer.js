import * as THREE from 'three';

/**
 * Single authoritative camera pose composer.
 *
 * Composition order:
 * 1. Base pose sampled from the scroll-driven CameraPath spline.
 * 2. Subtle pointer parallax offset (position + smaller independent lookAt offset).
 * 3. Optional transition offset written into shared refs.
 *
 * Guarantees GSAP timelines, pointer tracking, and the Three.js render loop
 * never compete over direct mutations to the camera transform.
 */
export class CameraComposer {
  constructor(cameraPath) {
    this.cameraPath = cameraPath;
    this._basePos = new THREE.Vector3();
    this._baseTarget = new THREE.Vector3();
  }

  /**
   * Computes final composed camera position and look-at target without
   * allocating new objects each frame.
   *
   * @param {object} params
   * @param {number} params.scrollProgress
   * @param {{ x: number, y: number }} params.pointer
   * @param {{ positionOffset?: number[], targetOffset?: number[] }} [params.transition]
   * @param {boolean} [params.reducedMotion=false]
   * @param {boolean} [params.isMobile=false]
   * @param {THREE.Vector3} outPosition
   * @param {THREE.Vector3} outTarget
   */
  compose({
    scrollProgress,
    pointer,
    transition,
    reducedMotion = false,
    isMobile = false,
    outPosition,
    outTarget,
  }) {
    this.cameraPath.sample(scrollProgress, this._basePos, this._baseTarget);

    outPosition.copy(this._basePos);
    outTarget.copy(this._baseTarget);

    if (!reducedMotion && pointer) {
      const mobileScale = isMobile ? 0.6 : 1;
      const posParallaxX = 0.24 * mobileScale;
      const posParallaxY = 0.14 * mobileScale;
      const targetParallaxX = 0.06 * mobileScale;
      const targetParallaxY = 0.04 * mobileScale;

      outPosition.x += pointer.x * posParallaxX;
      outPosition.y += pointer.y * posParallaxY;
      outTarget.x += pointer.x * targetParallaxX;
      outTarget.y += pointer.y * targetParallaxY;
    }

    if (transition?.positionOffset) {
      outPosition.x += transition.positionOffset[0] || 0;
      outPosition.y += transition.positionOffset[1] || 0;
      outPosition.z += transition.positionOffset[2] || 0;
    }

    if (transition?.targetOffset) {
      outTarget.x += transition.targetOffset[0] || 0;
      outTarget.y += transition.targetOffset[1] || 0;
      outTarget.z += transition.targetOffset[2] || 0;
    }
  }
}
