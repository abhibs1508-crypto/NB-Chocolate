/**
 * Device capability detector for adaptive rendering quality (desktop vs mobile,
 * reduced motion preference, DPR clamping, pointer precision).
 */
export function detectDeviceCapabilities() {
  if (typeof window === 'undefined') {
    return {
      isMobile: false,
      isTouch: false,
      prefersReducedMotion: false,
      dpr: 1,
      qualityTier: 'high',
    };
  }

  const isTouch =
    window.matchMedia('(pointer: coarse)').matches ||
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0;
  const isMobile = window.innerWidth < 768;
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;
  const rawDpr = window.devicePixelRatio || 1;
  const dpr = isMobile ? Math.min(rawDpr, 1.5) : Math.min(rawDpr, 2);

  return {
    isMobile,
    isTouch,
    prefersReducedMotion,
    dpr,
    qualityTier: isMobile ? 'balanced' : 'high',
  };
}

export class DeviceController {
  /**
   * @param {React.MutableRefObject<ReturnType<typeof detectDeviceCapabilities>>} deviceRef
   * @param {(capabilities: ReturnType<typeof detectDeviceCapabilities>) => void} [onChange]
   */
  constructor(deviceRef, onChange) {
    this.deviceRef = deviceRef;
    this.onChange = onChange;
    this._handleResize = this._handleResize.bind(this);
    this._isAttached = false;
  }

  _handleResize() {
    const next = detectDeviceCapabilities();
    this.deviceRef.current = next;
    if (typeof this.onChange === 'function') {
      this.onChange(next);
    }
  }

  attach() {
    if (this._isAttached || typeof window === 'undefined') return;
    this._handleResize();
    window.addEventListener('resize', this._handleResize, { passive: true });
    this._isAttached = true;
  }

  detach() {
    if (!this._isAttached || typeof window === 'undefined') return;
    window.removeEventListener('resize', this._handleResize);
    this._isAttached = false;
  }
}
