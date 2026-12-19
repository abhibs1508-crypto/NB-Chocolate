import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { BRAND_INFO, PRODUCTS } from '../data/products.js';
import { scrollToSection } from '../components/navigation/Navbar.jsx';
import { useDeviceCapabilities } from '../hooks/useDeviceCapabilities.js';
import { useSectionVisibility } from '../hooks/useSectionVisibility.js';

/**
 * Products section ("Our Chocolates") layered over the 3D Chocolate Collection.
 *
 * Uses confirmed NB Chocolates pack pricing from products.js, editorial split
 * layout (3D collection left on desktop, cards right), and touch-friendly
 * option selection feeding directly into WhatsApp order confirmation.
 */
export function Products() {
  const { prefersReducedMotion } = useDeviceCapabilities();
  const { ref, isVisible } = useSectionVisibility();
  const [selectedOptions, setSelectedOptions] = useState({
    'pack-9': 'without-dry-fruits',
    'pack-18': 'without-dry-fruits',
  });

  const handleSelectOption = (packId, optionId) => {
    setSelectedOptions((prev) => ({
      ...prev,
      [packId]: optionId,
    }));
  };

  return (
    <section
      ref={ref}
      id="products"
      data-section="products"
      aria-label="Our Chocolates — NB Chocolates Packs"
      className="relative flex min-h-screen w-full flex-col justify-end lg:justify-center"
    >
      {/* Editorial gradient scrim leaving the 3D collection clear on the left/top */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bg-primary/95 via-bg-primary/70 to-transparent lg:bg-gradient-to-l lg:from-bg-primary/94 lg:via-bg-primary/65 lg:to-transparent"
      />

      <div
        className={`relative z-10 mx-auto w-full max-w-7xl px-5 pb-16 pt-[420px] transition-all duration-700 ease-out sm:px-8 sm:pt-[440px] lg:px-12 lg:py-24 ${
          isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
        }`}
      >
        <div className="lg:ml-auto lg:w-[52%]">
          {/* A. Section Introduction */}
          <div>
            <p className="editorial-eyebrow">{BRAND_INFO.name}</p>
            <h2 className="mt-3 font-display text-4xl font-semibold tracking-wide text-gold-light sm:text-5xl">
              Our Chocolates
            </h2>
            <h3 className="mt-2 font-display text-2xl italic tracking-wide text-cream/90 sm:text-3xl">
              Crafted for Every Moment
            </h3>
            <div className="editorial-divider mt-5" />
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-cream/85 sm:text-base">
              {BRAND_INFO.productsCopy}
            </p>
          </div>

          {/* C & D. Editorial Product Cards */}
          <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {PRODUCTS.map((pack) => {
              const activeOptionId =
                selectedOptions[pack.id] || pack.options[0].id;
              const activeOption =
                pack.options.find((opt) => opt.id === activeOptionId) ||
                pack.options[0];

              return (
                <article
                  key={pack.id}
                  className="flex flex-col justify-between rounded-lg border border-gold/25 bg-bg-secondary/85 p-6 backdrop-blur-md transition-colors duration-200 hover:border-gold/55"
                >
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-gold/15 pb-3.5">
                      <h4 className="font-display text-2xl font-semibold text-gold-light">
                        {pack.title}
                      </h4>
                      <span className="text-[10px] tracking-[0.18em] text-gold/85 uppercase whitespace-nowrap">
                        {BRAND_INFO.logoTagline}
                      </span>
                    </div>

                    <div
                      className="mt-4 space-y-2.5"
                      role="group"
                      aria-label={`${pack.title} options`}
                    >
                      {pack.options.map((option) => {
                        const isSelected = option.id === activeOption.id;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() =>
                              handleSelectOption(pack.id, option.id)
                            }
                            aria-pressed={isSelected}
                            className={`flex min-h-[48px] w-full items-center justify-between rounded-md border px-3.5 py-2.5 text-left transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                              isSelected
                                ? 'border-gold/75 bg-chocolate/75 text-cream'
                                : 'border-gold/15 bg-bg-primary/50 text-cream/80 hover:border-gold/40'
                            }`}
                          >
                            <span className="flex items-center gap-2 text-xs sm:text-sm">
                              <span
                                className={`inline-flex h-4 w-4 items-center justify-center rounded-sm border ${
                                  isSelected
                                    ? 'border-gold bg-gold text-bg-primary'
                                    : 'border-gold/40'
                                }`}
                              >
                                {isSelected && (
                                  <Check className="h-3 w-3" aria-hidden="true" />
                                )}
                              </span>
                              <span>{option.label}</span>
                            </span>
                            <span className="font-display text-xl font-semibold text-gold-light whitespace-nowrap">
                              {pack.currency}
                              {option.price}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-5">
                    <a
                      href={activeOption.orderHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border border-gold/65 bg-gold px-5 py-2.5 text-xs font-semibold tracking-[0.16em] text-bg-primary uppercase transition-colors duration-200 hover:bg-gold-light focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
                    >
                      <span>Order Now</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>

          {/* E. Closing Transition toward Contact */}
          <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-gold/15 pt-6 sm:flex-row sm:items-center">
            <p className="font-display text-2xl italic tracking-wide text-gold-light/95">
              {BRAND_INFO.closingHeading}
            </p>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('contact', prefersReducedMotion);
              }}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-gold/45 bg-chocolate/65 px-6 py-2.5 text-xs font-semibold tracking-[0.16em] text-gold-light uppercase transition-colors duration-200 hover:border-gold hover:bg-gold hover:text-bg-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
            >
              <span>Contact Us</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Products;
