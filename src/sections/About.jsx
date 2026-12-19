import { ArrowRight } from 'lucide-react';
import { BRAND_INFO } from '../data/products.js';
import { scrollToSection } from '../components/navigation/Navbar.jsx';
import { useDeviceCapabilities } from '../hooks/useDeviceCapabilities.js';
import { useSectionVisibility } from '../hooks/useSectionVisibility.js';

/**
 * About Us section ("The Art of Chocolate") layered over the 3D Chocolate Atelier.
 *
 * Uses confirmed brand identity and philosophy only (quality, care,
 * presentation, and pure indulgence) in an editorial split composition.
 */
export function About() {
  const { prefersReducedMotion } = useDeviceCapabilities();
  const { ref, isVisible } = useSectionVisibility();

  return (
    <section
      ref={ref}
      id="about"
      data-section="about"
      aria-label="The Art of Chocolate — About NB Chocolates"
      className="relative flex min-h-screen w-full flex-col justify-end lg:justify-center"
    >
      {/* Editorial gradient scrim preserving 3D depth on the right/top */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bg-primary/95 via-bg-primary/60 to-transparent lg:bg-gradient-to-r lg:from-bg-primary/92 lg:via-bg-primary/50 lg:to-transparent"
      />

      <div
        className={`pointer-events-none relative z-10 mx-auto w-full max-w-7xl select-none px-5 pb-14 pt-28 transition-all duration-700 ease-out sm:px-8 lg:px-12 lg:py-24 ${
          isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
        }`}
      >
        <div className="max-w-lg">
          <p className="editorial-eyebrow">
            {BRAND_INFO.name} &middot; {BRAND_INFO.mainTagline}
          </p>

          <h2 className="mt-3 font-display text-4xl font-semibold tracking-wide text-gold-light sm:text-5xl lg:text-6xl">
            The Art of Chocolate
          </h2>

          <h3 className="mt-2 font-display text-2xl italic tracking-wide text-cream/90 sm:text-3xl">
            {BRAND_INFO.logoTagline}
          </h3>

          <div className="editorial-divider mt-6" />

          <p className="mt-6 text-sm leading-relaxed text-cream/85 sm:text-base">
            {BRAND_INFO.introCopy}
          </p>

          <p className="mt-3 text-sm leading-relaxed text-cream/75 sm:text-base">
            Every piece is shaped with care, refined presentation, and pure
            indulgence in mind.
          </p>

          <p className="mt-5 font-display text-lg italic tracking-wide text-gold-light/90 sm:text-xl">
            &ldquo;{BRAND_INFO.supportingTagline}&rdquo;
          </p>

          <div className="pointer-events-auto mt-8">
            <a
              href="#products"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('products', prefersReducedMotion);
              }}
              className="inline-flex min-h-[44px] items-center justify-center gap-2.5 rounded-md border border-gold/55 bg-chocolate/75 px-7 py-3 text-xs font-semibold tracking-[0.18em] text-gold-light uppercase backdrop-blur-sm transition-colors duration-200 hover:border-gold hover:bg-gold hover:text-bg-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
            >
              <span>Explore Our Chocolates</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default About;
