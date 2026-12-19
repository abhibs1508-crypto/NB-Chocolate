import { useExperience } from './useExperience.js';

/**
 * Access the centralized InteractionEngine and mutable interactionRef without
 * subscribing components to high-frequency hover/proximity/drag re-renders.
 */
export function useInteraction() {
  const { interactionEngine, interactionRef } = useExperience();
  return {
    interactionEngine,
    interactionRef,
    registerInteractive: (id, object3D, options) =>
      interactionEngine.register(id, object3D, options),
  };
}

export default useInteraction;
