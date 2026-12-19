function clampNormalized(value) {
  return Math.max(-1, Math.min(1, value));
}

function clampRange(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/**
 * Centralized real-time pointer controller.
 *
 * Tracks normalized position, raw viewport position, frame-time-aware velocity,
 * movement intensity, pointer-down/up state, and controlled drag displacement
 * inside a mutable ref so 60fps updates never trigger React re-renders.
 */
export class PointerController {
  /**
   * @param {React.MutableRefObject<{
   *   x: number,
   *   y: number,
   *   targetX: number,
   *   targetY: number,
   *   rawX: number,
   *   rawY: number,
   *   vx: number,
   *   vy: number,
   *   intensity: number,
   *   pointerType: string,
   *   isActive: boolean,
   *   isDown: boolean,
   *   isDragging: boolean,
   *   dragStartX: number,
   *   dragStartY: number,
   *   dragDeltaX: number,
   *   dragDeltaY: number,
   * }>} pointerRef
   */
  constructor(pointerRef) {
    this.pointerRef = pointerRef;
    this._width = 1;
    this._height = 1;
    this._isAttached = false;
    this._prevTargetX = 0;
    this._prevTargetY = 0;

    this._handlePointerMove = this._handlePointerMove.bind(this);
    this._handlePointerDown = this._handlePointerDown.bind(this);
    this._handlePointerUp = this._handlePointerUp.bind(this);
    this._handleReset = this._handleReset.bind(this);
    this._handleResize = this._handleResize.bind(this);
  }

  _updateViewportSize() {
    if (typeof window === 'undefined') return;
    this._width = Math.max(window.innerWidth || 1, 1);
    this._height = Math.max(window.innerHeight || 1, 1);
  }

  _updateFromEvent(event) {
    const rawX = event.clientX;
    const rawY = event.clientY;
    const targetX = clampNormalized((rawX / this._width) * 2 - 1);
    const targetY = clampNormalized(-((rawY / this._height) * 2 - 1));

    const p = this.pointerRef.current;
    p.rawX = rawX;
    p.rawY = rawY;
    p.targetX = targetX;
    p.targetY = targetY;
    p.pointerType = event.pointerType || '';
    p.isActive = true;

    if (p.isDragging) {
      p.dragDeltaX = clampRange(targetX - p.dragStartX, -1.5, 1.5);
      p.dragDeltaY = clampRange(targetY - p.dragStartY, -1.5, 1.5);
    }
  }

  _handlePointerMove(event) {
    this._updateFromEvent(event);
  }

  _handlePointerDown(event) {
    this._updateFromEvent(event);
    this.pointerRef.current.isDown = true;
  }

  _handlePointerUp(event) {
    const p = this.pointerRef.current;
    p.isDown = false;
    this.endDrag();

    // On touch release, smoothly return target coordinates toward neutral center
    if (event.pointerType === 'touch') {
      p.targetX = 0;
      p.targetY = 0;
      p.isActive = false;
    }
  }

  _handleReset() {
    const p = this.pointerRef.current;
    p.targetX = 0;
    p.targetY = 0;
    p.isActive = false;
    p.isDown = false;
    this.endDrag();
  }

  _handleResize() {
    this._updateViewportSize();
  }

  /**
   * Called by InteractionEngine only when pointer-down hits a registered 3D object.
   */
  startDrag() {
    const p = this.pointerRef.current;
    p.isDragging = true;
    p.dragStartX = p.targetX;
    p.dragStartY = p.targetY;
    p.dragDeltaX = 0;
    p.dragDeltaY = 0;
  }

  endDrag() {
    const p = this.pointerRef.current;
    p.isDragging = false;
    p.dragDeltaX = 0;
    p.dragDeltaY = 0;
  }

  attach() {
    if (this._isAttached || typeof window === 'undefined') return;
    this._updateViewportSize();

    window.addEventListener('pointermove', this._handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', this._handlePointerDown, { passive: true });
    window.addEventListener('pointerup', this._handlePointerUp, { passive: true });
    window.addEventListener('pointercancel', this._handleReset, { passive: true });
    document.documentElement.addEventListener('pointerleave', this._handleReset, { passive: true });
    window.addEventListener('blur', this._handleReset, { passive: true });
    window.addEventListener('resize', this._handleResize, { passive: true });

    this._isAttached = true;
  }

  detach() {
    if (!this._isAttached || typeof window === 'undefined') return;

    window.removeEventListener('pointermove', this._handlePointerMove);
    window.removeEventListener('pointerdown', this._handlePointerDown);
    window.removeEventListener('pointerup', this._handlePointerUp);
    window.removeEventListener('pointercancel', this._handleReset);
    document.documentElement.removeEventListener('pointerleave', this._handleReset);
    window.removeEventListener('blur', this._handleReset);
    window.removeEventListener('resize', this._handleResize);

    this._isAttached = false;
  }

  /**
   * Frame-rate-independent damping for position, velocity, and intensity.
   * Zero allocations inside useFrame.
   *
   * @param {number} delta - Frame delta time in seconds
   * @param {{ damping?: number, reducedMotion?: boolean }} [options]
   */
  update(delta, { damping = 6, reducedMotion = false } = {}) {
    const p = this.pointerRef.current;
    const dt = clampRange(delta, 1 / 240, 0.1);
    const posAlpha = 1 - Math.exp(-damping * dt);
    const velAlpha = 1 - Math.exp(-10 * dt);

    if (reducedMotion) {
      p.x += (0 - p.x) * posAlpha;
      p.y += (0 - p.y) * posAlpha;
      p.vx += (0 - p.vx) * velAlpha;
      p.vy += (0 - p.vy) * velAlpha;
      p.intensity += (0 - p.intensity) * velAlpha;
      this._prevTargetX = p.targetX;
      this._prevTargetY = p.targetY;
      return;
    }

    p.x += (p.targetX - p.x) * posAlpha;
    p.y += (p.targetY - p.y) * posAlpha;

    // Frame-time-aware velocity with spike clamping
    const rawVx = clampRange((p.targetX - this._prevTargetX) / dt, -6, 6);
    const rawVy = clampRange((p.targetY - this._prevTargetY) / dt, -6, 6);
    this._prevTargetX = p.targetX;
    this._prevTargetY = p.targetY;

    p.vx += (rawVx - p.vx) * velAlpha;
    p.vy += (rawVy - p.vy) * velAlpha;

    const rawIntensity = Math.min(1, Math.hypot(p.vx, p.vy) / 3.2);
    p.intensity += (rawIntensity - p.intensity) * velAlpha;
  }
}
