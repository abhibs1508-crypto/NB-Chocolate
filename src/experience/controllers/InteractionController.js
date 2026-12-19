import * as THREE from 'three';

/**
 * Centralized 3D Interaction Engine (extends and replaces the Sprint 1 stub).
 *
 * Responsibilities:
 * - Registry of interactive 3D objects (register / unregister).
 * - Throttled centralized raycasting against registered objects ONLY.
 * - Hover enter/leave detection, screen-space proximity, selection, and
 *   controlled drag initiation (without touching camera transforms or scroll).
 *
 * All high-frequency values live inside `interactionRef.current` with zero
 * per-frame allocations or React re-renders.
 */
export class InteractionEngine {
  /**
   * @param {React.MutableRefObject<{
   *   hoveredObjectId: string | null,
   *   selectedObjectId: string | null,
   *   proximity: Record<string, number>,
   *   displacement: Record<string, { x: number, y: number }>,
   *   isDragging: boolean,
   * }>} interactionRef
   * @param {import('./PointerController.js').PointerController} [pointerController]
   */
  constructor(interactionRef, pointerController = null) {
    this.interactionRef = interactionRef;
    this.pointerController = pointerController;
    this._registry = new Map();
    this._rayTargets = [];
    this._raycaster = new THREE.Raycaster();
    this._ndc = new THREE.Vector2();
    this._projVec = new THREE.Vector3();
    this._hits = [];

    this._lastCastX = Number.NaN;
    this._lastCastY = Number.NaN;
    this._castCooldown = 0;
    this._wasDown = false;
  }

  /**
   * Registers an interactive Object3D and returns a safe cleanup function.
   *
   * @param {string} id
   * @param {THREE.Object3D} object3D
   * @param {{ proximityRadius?: number, draggable?: boolean, onHoverChange?: (hovered: boolean) => void, onSelectChange?: (selected: boolean) => void }} [options]
   * @returns {() => void}
   */
  register(id, object3D, options = {}) {
    if (!id || !object3D) return () => {};

    object3D.userData.__interactionId = id;
    this._registry.set(id, {
      id,
      object3D,
      proximityRadius: options.proximityRadius ?? 0.65,
      draggable: options.draggable ?? true,
      onHoverChange: options.onHoverChange,
      onSelectChange: options.onSelectChange,
    });

    if (!this.interactionRef.current.proximity[id]) {
      this.interactionRef.current.proximity[id] = 0;
    }
    if (!this.interactionRef.current.displacement[id]) {
      this.interactionRef.current.displacement[id] = { x: 0, y: 0 };
    }

    this._rebuildTargets();
    return () => this.unregister(id);
  }

  unregister(id) {
    const entry = this._registry.get(id);
    if (entry?.object3D?.userData) {
      delete entry.object3D.userData.__interactionId;
    }
    this._registry.delete(id);
    delete this.interactionRef.current.proximity[id];
    delete this.interactionRef.current.displacement[id];

    if (this.interactionRef.current.hoveredObjectId === id) {
      this.interactionRef.current.hoveredObjectId = null;
    }
    if (this.interactionRef.current.selectedObjectId === id) {
      this.interactionRef.current.selectedObjectId = null;
      this.pointerController?.endDrag();
      this.interactionRef.current.isDragging = false;
    }

    this._rebuildTargets();
  }

  _rebuildTargets() {
    this._rayTargets.length = 0;
    this._registry.forEach((entry) => {
      if (entry.object3D) {
        this._rayTargets.push(entry.object3D);
      }
    });
  }

  _resolveHitId(object) {
    let curr = object;
    while (curr) {
      if (curr.userData && curr.userData.__interactionId) {
        return curr.userData.__interactionId;
      }
      curr = curr.parent;
    }
    return null;
  }

  _raycast(camera, pointer) {
    if (this._rayTargets.length === 0) return null;
    this._ndc.set(pointer.targetX, pointer.targetY);
    this._raycaster.setFromCamera(this._ndc, camera);
    this._hits.length = 0;
    this._raycaster.intersectObjects(this._rayTargets, true, this._hits);
    if (this._hits.length === 0) return null;
    return this._resolveHitId(this._hits[0].object);
  }

  setHovered(objectId) {
    const prevId = this.interactionRef.current.hoveredObjectId;
    const nextId = objectId ?? null;
    if (prevId === nextId) return;

    this.interactionRef.current.hoveredObjectId = nextId;
    if (prevId) {
      this._registry.get(prevId)?.onHoverChange?.(false);
    }
    if (nextId) {
      this._registry.get(nextId)?.onHoverChange?.(true);
    }
  }

  setSelected(objectId) {
    const prevId = this.interactionRef.current.selectedObjectId;
    const nextId = objectId ?? null;
    if (prevId === nextId) return;

    this.interactionRef.current.selectedObjectId = nextId;
    if (prevId) {
      this._registry.get(prevId)?.onSelectChange?.(false);
    }
    if (nextId) {
      this._registry.get(nextId)?.onSelectChange?.(true);
    }
  }

  clear() {
    this.setHovered(null);
    this.setSelected(null);
    this.interactionRef.current.isDragging = false;
    this.pointerController?.endDrag();
  }

  /**
   * Centralized per-frame evaluation called by InteractionManager inside <Canvas>.
   * Performs throttled raycasting, proximity calculation, selection, and drag.
   */
  evaluate({ camera, pointer, delta, reducedMotion = false }) {
    if (!camera || !pointer || this._registry.size === 0) return;

    const dt = Math.min(delta, 0.1);
    const state = this.interactionRef.current;

    // 1. Pointer down / up edge detection for selection & controlled drag
    const justPressed = pointer.isDown && !this._wasDown;
    const justReleased = !pointer.isDown && this._wasDown;
    this._wasDown = pointer.isDown;

    if (justPressed) {
      const hitId = this._raycast(camera, pointer);
      this.setSelected(hitId);
      if (hitId && this._registry.get(hitId)?.draggable) {
        this.pointerController?.startDrag();
        state.isDragging = true;
      } else {
        this.pointerController?.endDrag();
        state.isDragging = false;
      }
    } else if (justReleased) {
      this.pointerController?.endDrag();
      state.isDragging = false;
    }

    // 2. Throttled hover raycast (only when pointer active & moved or cooldown elapsed)
    this._castCooldown -= dt;
    const moved =
      Math.abs(pointer.targetX - this._lastCastX) > 0.004 ||
      Math.abs(pointer.targetY - this._lastCastY) > 0.004;

    if (!pointer.isActive && !pointer.isDown) {
      this.setHovered(null);
    } else if (moved || this._castCooldown <= 0) {
      this._lastCastX = pointer.targetX;
      this._lastCastY = pointer.targetY;
      this._castCooldown = 0.033; // ~30Hz max hover raycast rate
      this.setHovered(this._raycast(camera, pointer));
    }

    // 3. Damped screen-space proximity & spatial displacement per registered object
    const damp = 1 - Math.exp(-7 * dt);
    this._registry.forEach((entry, id) => {
      const obj = entry.object3D;
      const proxSlot = state.proximity[id];
      const dispSlot = state.displacement[id];
      if (!obj || !dispSlot) return;

      if (reducedMotion || (!pointer.isActive && !pointer.isDown)) {
        state.proximity[id] += (0 - (proxSlot || 0)) * damp;
        dispSlot.x += (0 - dispSlot.x) * damp;
        dispSlot.y += (0 - dispSlot.y) * damp;
        return;
      }

      this._projVec.setFromMatrixPosition(obj.matrixWorld).project(camera);
      // Skip objects behind the camera
      if (this._projVec.z > 1) {
        state.proximity[id] += (0 - (proxSlot || 0)) * damp;
        dispSlot.x += (0 - dispSlot.x) * damp;
        dispSlot.y += (0 - dispSlot.y) * damp;
        return;
      }

      const dx = pointer.x - this._projVec.x;
      const dy = pointer.y - this._projVec.y;
      const dist = Math.hypot(dx, dy);
      const targetProx = Math.max(0, 1 - dist / entry.proximityRadius);

      state.proximity[id] += (targetProx - (proxSlot || 0)) * damp;
      dispSlot.x += (dx * targetProx - dispSlot.x) * damp;
      dispSlot.y += (dy * targetProx - dispSlot.y) * damp;
    });
  }
}

// Preserve Sprint 1 export name for backward compatibility
export { InteractionEngine as InteractionController };
