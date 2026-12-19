import * as THREE from 'three';
import { CAMERA_WAYPOINTS } from '../../data/cameraWaypoints.js';

/**
 * Pure camera spline builder.
 * Generates Catmull-Rom curves for camera position and look-at target from
 * declarative waypoints. Does not mutate the Three.js camera directly.
 */
export class CameraPath {
  /**
   * @param {Array<{ position: number[], target: number[] }>} [waypoints]
   */
  constructor(waypoints = CAMERA_WAYPOINTS) {
    const positionPoints = waypoints.map(
      (wp) => new THREE.Vector3(wp.position[0], wp.position[1], wp.position[2])
    );
    const targetPoints = waypoints.map(
      (wp) => new THREE.Vector3(wp.target[0], wp.target[1], wp.target[2])
    );

    this.positionCurve = new THREE.CatmullRomCurve3(positionPoints, false, 'catmullrom', 0.5);
    this.targetCurve = new THREE.CatmullRomCurve3(targetPoints, false, 'catmullrom', 0.5);
  }

  /**
   * Samples position and look-at vectors at normalized progress t in [0, 1].
   * Writes into caller-provided Vector3 instances to avoid per-frame allocations.
   *
   * @param {number} t
   * @param {THREE.Vector3} outPosition
   * @param {THREE.Vector3} outTarget
   */
  sample(t, outPosition, outTarget) {
    const clamped = THREE.MathUtils.clamp(t, 0, 1);
    this.positionCurve.getPointAt(clamped, outPosition);
    this.targetCurve.getPointAt(clamped, outTarget);
  }
}
