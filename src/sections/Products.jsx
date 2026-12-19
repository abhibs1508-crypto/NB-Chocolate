import { useEffect, useState } from 'react';
import { ArrowRight, Check, MessageCircle } from 'lucide-react';
import { BRAND_INFO, PRODUCTS } from '../data/products.js';
import { scrollToSection } from '../components/navigation/Navbar.jsx';
import { useExperience } from '../hooks/useExperience.js';
import { useDeviceCapabilities } from '../hooks/useDeviceCapabilities.js';
import { useSectionVisibility } from '../hooks/useSectionVisibility.js';

/**
 * Products section ("Our Chocolates") layered over the interactive 3D
 * ChocolateShowcase.
 *
 * Provides Pack Size (9 Pieces / 18 Pieces) & Variant (Without / With Dry Fruits)
 * selection synced with ChocolateShowcase via productConfigRef, a live Order
 * Summary, and a lightweight pre-WhatsApp confirmation review.
 */
export function Products() {
  const { productConfigRef } = useExperience();
  const { prefersReducedMotion } = useDeviceCapabilities();
  const { ref, isVisible } = useSectionVisibility();

  const [selectedPackId, setSelectedPackId] = useState(PRODUCTS[0].id);
  const [selectedOptionId, setSelectedOptionId] = useState(
    PRODUCTS[0].options[0].id
  );
  const [isConfirming, setIsConfirming] = useState(false);

  const activePack =
    PRODUCTS.find((pack) => pack.id === selectedPackId) || PRODUCTS[0];
  const activeOption =
    activePack.options.find((opt) => opt.id === selectedOptionId) ||
    activePack.options[0];

  const handlePackSelect = (packId) => {
    setSelectedPackId(packId);
    setIsConfirming(false);
    if (productConfigRef?.current) {
      productConfigRef.current.packId = packId;
    }
  };

  const handleOptionSelect = (optionId) => {
    setSelectedOptionId(optionId);
    setIsConfirming(false);
    if (productConfigRef?.current) {
      productConfigRef.current.optionId = optionId;
    }
  };

  useEffect(() => {
    if (!isConfirming || typeof window === 'undefined') return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsConfirming(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isConfirming]);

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
        className={`pointer-events-none relative z-10 mx-auto w-full max-w-7xl select-none px-5 pb-16 pt-[420px] transition-all duration-700 ease-out sm:px-8 sm:pt-[440px] lg:px-12 lg:py-24 ${
          isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
        }`}
      >
        <div className="lg:ml-auto lg:w-[52%]">
          {/* Section Introduction */}
          <div>
            <p className="editorial-eyebrow">
              {BRAND_INFO.name} &middot; {BRAND_INFO.mainTagline}
            </p>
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

          {/* Interactive Pack & Variant Configurator */}
          <div className="pointer-events-auto mt-8 rounded-lg border border-gold/25 bg-bg-secondary/85 p-6 backdrop-blur-md sm:p-7">
            {/* Step 1: Pack Size */}
            <div>
              <p className="text-[11px] font-medium tracking-[0.2em] text-gold uppercase">
                1. Select Pack Size
              </p>
              <div
                className="mt-3 grid grid-cols-2 gap-3"
                role="group"
                aria-label="Select pack size"
              >
                {PRODUCTS.map((pack) => {
                  const isSelected = pack.id === activePack.id;
                  return (
                    <button
                      key={pack.id}
                      type="button"
                      onClick={() => handlePackSelect(pack.id)}
                      aria-pressed={isSelected}
                      className={`flex min-h-[54px] flex-col items-start justify-center rounded-md border px-4 py-2.5 text-left transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light ${
                        isSelected
                          ? 'border-gold bg-chocolate/80 text-gold-light'
                          : 'border-gold/20 bg-bg-primary/50 text-cream/80 hover:border-gold/45'
                      }`}
                    >
                      <span className="font-display text-xl font-semibold">
                        {pack.piecesLabel}
                      </span>
                      <span className="text-[11px] text-cream/70">
                        {pack.currency}
                        {pack.withoutDryFruits} &ndash; {pack.currency}
                        {pack.withDryFruits}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Dry Fruits Variant */}
            <div className="mt-6">
              <p className="text-[11px] font-medium tracking-[0.2em] text-gold uppercase">
                2. Select Option
              </p>
              <div
                className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2"
                role="group"
                aria-label="Select dry fruit option"
              >
                {activePack.options.map((option) => {
                  const isSelected = option.id === activeOption.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => handleOptionSelect(option.id)}
                      aria-pressed={isSelected}
                      className={`flex min-h-[48px] items-center justify-between rounded-md border px-3.5 py-2.5 text-left transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light ${
                        isSelected
                          ? 'border-gold bg-chocolate/80 text-cream'
                          : 'border-gold/20 bg-bg-primary/50 text-cream/80 hover:border-gold/45'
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
                        {activePack.currency}
                        {option.price}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Compact Live Order Summary */}
            <div
              aria-live="polite"
              className="mt-6 rounded-md border border-gold/20 bg-bg-primary/60 p-4"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-[10px] font-medium tracking-[0.2em] text-gold uppercase">
                    Order Summary
                  </p>
                  <p className="mt-1 text-sm text-cream/90">
                    <span className="font-medium text-gold-light">
                      {activePack.piecesLabel}
                    </span>{' '}
                    &middot; {activeOption.label}
                  </p>
                  <p className="mt-0.5 font-display text-3xl font-semibold text-gold-light">
                    {activePack.currency}
                    {activeOption.price}
                  </p>
                </div>

                {!isConfirming && (
                  <button
                    type="button"
                    onClick={() => setIsConfirming(true)}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md border border-gold/65 bg-gold px-7 py-3 text-xs font-semibold tracking-[0.16em] text-bg-primary uppercase transition-colors duration-200 hover:bg-gold-light focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
                  >
                    <span>Order Now</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* Lightweight Pre-WhatsApp Confirmation Review */}
              {isConfirming && (
                <div
                  role="region"
                  aria-label="Confirm your WhatsApp order"
                  className="mt-4 border-t border-gold/20 pt-4"
                >
                  <p className="text-xs leading-relaxed text-cream/85">
                    Ready to order{' '}
                    <strong className="font-semibold text-gold-light">
                      {activePack.piecesLabel} ({activeOption.label})
                    </strong>{' '}
                    for{' '}
                    <strong className="font-semibold text-gold-light">
                      {activePack.currency}
                      {activeOption.price}
                    </strong>
                    . This opens WhatsApp ({BRAND_INFO.contact.whatsappDisplay})
                    with your prefilled message.
                  </p>
                  <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                    <a
                      href={activeOption.orderHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-gold/65 bg-gold px-6 py-2.5 text-xs font-semibold tracking-[0.16em] text-bg-primary uppercase transition-colors duration-200 hover:bg-gold-light focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Confirm on WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setIsConfirming(false)}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-gold/30 bg-bg-secondary/75 px-5 py-2.5 text-xs font-medium tracking-[0.14em] text-cream/85 uppercase transition-colors hover:border-gold/60 hover:text-gold-light focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                    >
                      Edit Selection
                    </button>
                  </div>
                </div>
              )}
            </div>

            <p className="mt-4 text-xs text-cream/65">
              Select your pack size and dry-fruit preference, review your summary,
              and confirm directly on WhatsApp.
            </p>
          </div>

          {/* Transparent Pricing Reference Grid */}
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {PRODUCTS.map((pack) => (
              <div
                key={pack.id}
                className="flex items-center justify-between rounded-md border border-gold/15 bg-bg-primary/55 px-4 py-3 text-xs text-cream/80"
              >
                <span className="font-display text-base font-medium text-gold-light">
                  {pack.piecesLabel}
                </span>
                <span>
                  {pack.currency}
                  {pack.withoutDryFruits} &middot; With Dry Fruits:{' '}
                  {pack.currency}
                  {pack.withDryFruits}
                </span>
              </div>
            ))}
          </div>

          {/* Closing Transition toward Contact */}
          <div className="pointer-events-auto mt-8 flex flex-col items-start justify-between gap-4 border-t border-gold/15 pt-6 sm:flex-row sm:items-center">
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
