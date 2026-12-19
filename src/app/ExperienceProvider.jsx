import { createContext, useEffect, useMemo, useRef, useState } from 'react';
import { PointerController } from '../experience/controllers/PointerController.js';
import { ScrollController } from '../experience/controllers/ScrollController.js';
import { InteractionController } from '../experience/controllers/InteractionController.js';
import {
  DeviceController,
  detectDeviceCapabilities,
} from '../experience/controllers/DeviceController.js';

export const ExperienceContext = createContext(null);

const SECTION_IDS = ['home', 'about', 'products', 'contact'];

/**
 * Centralized state and controller provider for the continuous 3D world.
 *
 * High-frequency data (pointer coordinates, scroll progress, transition offsets,
 * raycast hover/selection) lives strictly inside mutable refs to prevent
 * React re-renders during scrolling or cursor movement. Only low-frequency
 * changes (activeSection, device capabilities) update React state.
 */
export function ExperienceProvider({ children }) {
  const pointerRef = useRef({
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
    rawX: 0,
    rawY: 0,
    vx: 0,
    vy: 0,
    intensity: 0,
    pointerType: '',
    isActive: false,
    isDown: false,
    isDragging: false,
    dragStartX: 0,
    dragStartY: 0,
    dragDeltaX: 0,
    dragDeltaY: 0,
  });

  const scrollRef = useRef({
    progress: 0,
    targetProgress: 0,
    velocity: 0,
  });

  const transitionRef = useRef({
    positionOffset: [0, 0, 0],
    targetOffset: [0, 0, 0],
  });

  const interactionRef = useRef({
    hoveredObjectId: null,
    selectedObjectId: null,
    proximity: {},
    displacement: {},
    isDragging: false,
  });

  const productConfigRef = useRef({
    packId: 'pack-9',
    optionId: 'without-dry-fruits',
  });

  const deviceRef = useRef(detectDeviceCapabilities());

  const [activeSection, setActiveSection] = useState('home');
  const [device, setDevice] = useState(() => deviceRef.current);

  const controllers = useMemo(() => {
    const pointerController = new PointerController(pointerRef);
    const scrollController = new ScrollController(scrollRef, {
      onSectionChange: (index) => {
        const nextId = SECTION_IDS[index] ?? 'home';
        setActiveSection(nextId);
      },
    });
    const interactionController = new InteractionController(
      interactionRef,
      pointerController
    );
    const deviceController = new DeviceController(deviceRef, (nextCaps) => {
      setDevice(nextCaps);
    });

    return {
      pointerController,
      scrollController,
      interactionController,
      interactionEngine: interactionController,
      deviceController,
    };
  }, []);

  useEffect(() => {
    controllers.pointerController.attach();
    controllers.scrollController.attach();
    controllers.deviceController.attach();

    return () => {
      controllers.pointerController.detach();
      controllers.scrollController.detach();
      controllers.deviceController.detach();
    };
  }, [controllers]);

  const value = useMemo(
    () => ({
      pointerRef,
      scrollRef,
      transitionRef,
      interactionRef,
      productConfigRef,
      deviceRef,
      activeSection,
      device,
      ...controllers,
    }),
    [activeSection, device, controllers]
  );

  return (
    <ExperienceContext.Provider value={value}>
      {children}
    </ExperienceContext.Provider>
  );
}

export default ExperienceProvider;
