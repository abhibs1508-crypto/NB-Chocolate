import { useExperience } from './useExperience.js';

/**
 * Returns the mutable pointer ref and controller without subscribing
 * components to high-frequency cursor re-renders.
 */
export function usePointer() {
  const { pointerRef, pointerController } = useExperience();
  return { pointerRef, pointerController };
}

export default usePointer;
