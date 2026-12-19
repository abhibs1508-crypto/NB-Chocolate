import { useContext } from 'react';
import { ExperienceContext } from '../app/ExperienceProvider.jsx';

/**
 * Access the centralized experience context (refs, controllers, and
 * low-frequency UI state).
 */
export function useExperience() {
  const context = useContext(ExperienceContext);
  if (!context) {
    throw new Error('useExperience must be used within an ExperienceProvider.');
  }
  return context;
}

export default useExperience;
