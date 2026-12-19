import { createScrollTimeline, ScrollTrigger } from '../../animations/scrollTimeline.js';

const SECTION_IDS = ['home', 'about', 'products', 'contact'];
const WAYPOINT_PROGRESS = [0, 0.33, 0.66, 1];

/**
 * Centralized scroll controller.
 * Bridges GSAP ScrollTrigger with the shared scrollRef so the 3D render loop
 * reads smoothed camera-spline progress without React state churn.
 */
export class ScrollController {
  /**
   * @param {React.MutableRefObject<{
   *   progress: number,
   *   targetProgress: number,
   *   velocity: number,
   * }>} scrollRef
   * @param {{ onSectionChange?: (sectionIndex: number) => void }} [options]
   */
  constructor(scrollRef, options = {}) {
    this.scrollRef = scrollRef;
    this.onSectionChange = options.onSectionChange;
    this._trigger = null;
    this._lastSectionIndex = 0;
    this._sectionScrollRatios = [0, 0.33, 0.66, 1];
    this._sectionNavThresholds = [0, 0.25, 0.5, 0.75];
    this._handleRefresh = () => {
      this._computeSectionRatios();
      if (this._trigger) {
        const raw = this._trigger.progress || 0;
        this.scrollRef.current.targetProgress = this._mapToCameraProgress(raw);
        this._syncSection(raw);
      }
    };
  }

  _computeSectionRatios() {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;
    const maxScroll = Math.max(
      document.documentElement.scrollHeight - window.innerHeight,
      1
    );
    const navMargin = window.innerHeight * 0.35;

    this._sectionScrollRatios = SECTION_IDS.map((id, idx) => {
      if (idx === 0) return 0;
      const el = document.getElementById(id);
      if (!el) return WAYPOINT_PROGRESS[idx];
      return Math.max(0, Math.min(1, el.offsetTop / maxScroll));
    });

    this._sectionNavThresholds = SECTION_IDS.map((id, idx) => {
      if (idx === 0) return 0;
      const el = document.getElementById(id);
      if (!el) return WAYPOINT_PROGRESS[idx];
      return Math.max(0, Math.min(1, (el.offsetTop - navMargin) / maxScroll));
    });
  }

  /**
   * Maps raw DOM scroll progress [0..1] to camera spline progress [0..1]
   * so each section's DOM top aligns with its 3D camera waypoint.
   */
  _mapToCameraProgress(rawProgress) {
    const r = this._sectionScrollRatios;
    for (let i = 0; i < r.length - 1; i++) {
      const start = r[i];
      const end = r[i + 1];
      if (rawProgress <= end || i === r.length - 2) {
        const span = Math.max(end - start, 0.0001);
        const localT = Math.max(0, Math.min(1, (rawProgress - start) / span));
        const wpStart = WAYPOINT_PROGRESS[i];
        const wpEnd = WAYPOINT_PROGRESS[i + 1];
        return wpStart + localT * (wpEnd - wpStart);
      }
    }
    return 1;
  }

  _syncSection(rawProgress) {
    if (typeof this.onSectionChange !== 'function') return;
    let sectionIndex = 0;
    for (let i = this._sectionNavThresholds.length - 1; i >= 0; i--) {
      if (rawProgress >= this._sectionNavThresholds[i]) {
        sectionIndex = i;
        break;
      }
    }
    if (sectionIndex !== this._lastSectionIndex) {
      this._lastSectionIndex = sectionIndex;
      this.onSectionChange(sectionIndex);
    }
  }

  attach(triggerElement) {
    if (this._trigger || typeof window === 'undefined') return;

    this._trigger = createScrollTimeline({
      scrollRef: this.scrollRef,
      trigger: triggerElement || document.body,
      onUpdate: (rawProgress) => {
        this.scrollRef.current.targetProgress = this._mapToCameraProgress(rawProgress);
        this._syncSection(rawProgress);
      },
    });

    ScrollTrigger.addEventListener('refresh', this._handleRefresh);
    ScrollTrigger.refresh();
    this._computeSectionRatios();

    const initialRaw = this._trigger.progress || 0;
    const initialCamera = this._mapToCameraProgress(initialRaw);
    this.scrollRef.current.targetProgress = initialCamera;
    this.scrollRef.current.progress = initialCamera;
    this._syncSection(initialRaw);
  }

  detach() {
    if (typeof window !== 'undefined') {
      ScrollTrigger.removeEventListener('refresh', this._handleRefresh);
    }
    if (this._trigger) {
      this._trigger.kill();
      this._trigger = null;
    }
  }

  /**
   * Smoothly damps scroll progress inside the Three.js frame loop.
   *
   * @param {number} delta - Frame delta time in seconds
   * @param {number} [damping=8] - Smoothing factor
   */
  update(delta, damping = 8) {
    const s = this.scrollRef.current;
    const alpha = 1 - Math.exp(-damping * Math.min(delta, 0.1));
    s.progress += (s.targetProgress - s.progress) * alpha;
  }
}
