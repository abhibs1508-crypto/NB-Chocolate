/**
 * Spatial waypoints defining the continuous camera spline path across all
 * four connected 3D environments (Home -> About -> Products -> Contact).
 *
 * Uses a gentle lateral S-curve between Home and About so the camera glides
 * cleanly around the hero ChocolateTablet without clipping through z = 0.
 */
export const CAMERA_WAYPOINTS = [
  {
    id: 'home',
    progress: 0,
    position: [0, 0.65, 8],
    target: [0, -0.22, 0],
  },
  {
    id: 'about',
    progress: 0.33,
    position: [3.4, 1.0, -8],
    target: [0, 0.1, -16],
  },
  {
    id: 'products',
    progress: 0.66,
    position: [-2.6, 1.0, -24],
    target: [0, 0, -32],
  },
  {
    id: 'contact',
    progress: 1,
    position: [0, 0.65, -40],
    target: [0, 0, -48],
  },
];
