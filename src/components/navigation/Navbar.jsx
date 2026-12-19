import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { NAVIGATION_ITEMS } from '../../data/navigation.js';
import { BRAND_INFO } from '../../data/products.js';
import { useExperience } from '../../hooks/useExperience.js';
import { useDeviceCapabilities } from '../../hooks/useDeviceCapabilities.js';

/**
 * Scroll smoothly to a DOM target using the existing GSAP ScrollTrigger
 * document flow (no duplicate scroll controller).
 */
export function scrollToSection(targetId, prefersReducedMotion = false) {
  if (typeof document === 'undefined') return;
  const el = document.getElementById(targetId);
  if (!el) return;
  el.scrollIntoView({
    behavior: prefersReducedMotion ? 'auto' : 'smooth',
    block: 'start',
  });
}

/**
 * Cinematic fixed navigation overlay for NB Chocolates.
 * Displays the original SVG NB Chocolates logo, active section indicator,
 * and responsive mobile/tablet drawer with click-outside & Escape close.
 */
export function Navbar() {
  const { activeSection } = useExperience();
  const { prefersReducedMotion } = useDeviceCapabilities();
  const headerRef = useRef(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onScroll = () => {
      const next = window.scrollY > 36;
      setIsScrolled((prev) => (prev === next ? prev : next));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen || typeof window === 'undefined') return;

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };

    const onPointerDownOutside = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setMobileOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDownOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDownOutside);
    };
  }, [mobileOpen]);

  const handleNavClick = (event, sectionId) => {
    event.preventDefault();
    setMobileOpen(false);
    scrollToSection(sectionId, prefersReducedMotion);
  };

  return (
    <header
      ref={headerRef}
      className={`fixed inset-x-0 top-0 z-30 transition-all duration-300 ${
        isScrolled || mobileOpen
          ? 'border-b border-gold/15 bg-bg-primary/85 backdrop-blur-md'
          : 'border-b border-transparent bg-gradient-to-b from-bg-primary/70 to-transparent'
      }`}
    >
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 sm:px-8 lg:px-12"
      >
        {/* Original NB Chocolates SVG Logo */}
        <a
          href="#home"
          onClick={(e) => handleNavClick(e, 'home')}
          className="flex min-h-[44px] shrink-0 items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          aria-label={`${BRAND_INFO.name} — Home`}
        >
          <img
            src={BRAND_INFO.logoSrc}
            alt={`${BRAND_INFO.name} — ${BRAND_INFO.logoTagline}`}
            width="268"
            height="44"
            className="h-9 w-auto object-contain sm:h-11"
          />
        </a>

        {/* Desktop Links */}
        <ul className="hidden items-center gap-8 lg:flex">
          {NAVIGATION_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <li key={item.id}>
                <a
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.id)}
                  aria-current={isActive ? 'location' : undefined}
                  className={`relative whitespace-nowrap py-2 text-xs font-medium tracking-[0.18em] uppercase transition-colors duration-200 ${
                    isActive
                      ? 'text-gold-light'
                      : 'text-cream/80 hover:text-gold-light'
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute inset-x-0 bottom-0 h-[1.5px] bg-gold transition-transform duration-300 ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </a>
              </li>
            );
          })}
        </ul>

        {/* Desktop Primary Action */}
        <div className="hidden lg:flex">
          <a
            href="#products"
            onClick={(e) => handleNavClick(e, 'products')}
            className="inline-flex min-h-[42px] items-center justify-center rounded-md border border-gold/60 bg-gold px-5 py-2 text-xs font-semibold tracking-[0.16em] text-bg-primary uppercase transition-colors duration-200 hover:bg-gold-light focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
          >
            Order Now
          </a>
        </div>

        {/* Mobile / Tablet Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-gold/25 bg-bg-secondary/75 text-cream transition-colors duration-200 hover:border-gold/55 hover:text-gold-light lg:hidden"
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-menu"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile / Tablet Navigation Drawer */}
      <div
        id="mobile-nav-menu"
        aria-hidden={mobileOpen ? 'false' : 'true'}
        className={`overflow-hidden border-t border-gold/15 bg-bg-primary/95 backdrop-blur-lg transition-all duration-300 lg:hidden ${
          mobileOpen ? 'max-h-96 opacity-100' : 'pointer-events-none max-h-0 border-t-0 opacity-0'
        }`}
      >
        <div className="px-5 py-4">
          <ul className="flex flex-col gap-1">
            {NAVIGATION_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    tabIndex={mobileOpen ? 0 : -1}
                    onClick={(e) => handleNavClick(e, item.id)}
                    aria-current={isActive ? 'location' : undefined}
                    className={`flex min-h-[44px] items-center justify-between rounded-md px-3 text-sm tracking-[0.14em] uppercase transition-colors ${
                      isActive
                        ? 'bg-chocolate/70 text-gold-light'
                        : 'text-cream/85 hover:bg-bg-secondary hover:text-gold-light'
                    }`}
                  >
                    <span>{item.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>
          <div className="mt-3 border-t border-gold/15 pt-3">
            <a
              href="#products"
              tabIndex={mobileOpen ? 0 : -1}
              onClick={(e) => handleNavClick(e, 'products')}
              className="flex min-h-[44px] w-full items-center justify-center rounded-md bg-gold px-5 py-2.5 text-xs font-semibold tracking-[0.16em] text-bg-primary uppercase transition-colors hover:bg-gold-light"
            >
              Order Now
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
