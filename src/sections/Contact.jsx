import { ArrowRight, MessageCircle, Phone } from 'lucide-react';
import { BRAND_INFO } from '../data/products.js';
import { useSectionVisibility } from '../hooks/useSectionVisibility.js';

const GENERAL_ORDER_HREF = `${BRAND_INFO.contact.whatsappHref}?text=${encodeURIComponent(
  'Hello NB Chocolates, I would like to place an order.'
)}`;

/**
 * Contact section ("Make Every Bite Special") — closing chapter of NB Chocolates.
 *
 * Uses confirmed phone and WhatsApp channels only (no fake forms or
 * unverified business details), anchored in an editorial split layout.
 */
export function Contact() {
  const { ref, isVisible } = useSectionVisibility();

  return (
    <section
      ref={ref}
      id="contact"
      data-section="contact"
      aria-label="Make Every Bite Special — Contact NB Chocolates"
      className="relative flex min-h-screen w-full flex-col justify-end lg:justify-center"
    >
      {/* Editorial gradient scrim keeping the right/top 3D closing arrangement clear */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bg-primary/95 via-bg-primary/65 to-transparent lg:bg-gradient-to-r lg:from-bg-primary/92 lg:via-bg-primary/50 lg:to-transparent"
      />

      <div
        className={`pointer-events-none relative z-10 mx-auto w-full max-w-7xl select-none px-5 pb-16 pt-28 transition-all duration-700 ease-out sm:px-8 lg:px-12 lg:py-24 ${
          isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
        }`}
      >
        <div className="max-w-lg">
          <p className="editorial-eyebrow">
            {BRAND_INFO.name} &middot; {BRAND_INFO.mainTagline}
          </p>

          <h2 className="mt-3 font-display text-4xl font-semibold tracking-wide text-gold-light sm:text-5xl lg:text-6xl">
            {BRAND_INFO.closingHeading}
          </h2>

          <h3 className="mt-2 font-display text-2xl italic tracking-wide text-cream/90 sm:text-3xl">
            Let&apos;s Connect
          </h3>

          <div className="editorial-divider mt-6" />

          <p className="mt-6 text-sm leading-relaxed text-cream/85 sm:text-base">
            {BRAND_INFO.introCopy}
          </p>

          <p className="mt-3 font-display text-lg italic tracking-wide text-gold-light/90">
            {BRAND_INFO.supportingTagline} &middot; {BRAND_INFO.logoTagline}
          </p>

          {/* Direct Contact & Order Actions */}
          <div className="pointer-events-auto mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <a
              href={GENERAL_ORDER_HREF}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-md border border-gold/65 bg-gold px-6 py-3 text-xs font-semibold tracking-[0.16em] text-bg-primary uppercase transition-colors duration-200 hover:bg-gold-light focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
            >
              <span>Order Now</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href={BRAND_INFO.contact.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-md border border-gold/55 bg-chocolate/75 px-6 py-3 text-xs font-semibold tracking-[0.16em] text-gold-light uppercase backdrop-blur-sm transition-colors duration-200 hover:border-gold hover:bg-gold hover:text-bg-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>WhatsApp &middot; {BRAND_INFO.contact.whatsappDisplay}</span>
            </a>

            <a
              href={BRAND_INFO.contact.phoneHref}
              className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-md border border-gold/40 bg-bg-secondary/75 px-6 py-3 text-xs font-semibold tracking-[0.16em] text-cream uppercase backdrop-blur-sm transition-colors duration-200 hover:border-gold hover:text-gold-light focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
            >
              <Phone className="h-4 w-4 text-gold" aria-hidden="true" />
              <span>Call Us &middot; {BRAND_INFO.contact.phoneDisplay}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Contact;
