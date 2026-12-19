import { ArrowRight, Sparkles } from 'lucide-react';
import { BRAND_INFO, PRODUCTS } from '../data/products.js';
import { scrollToSection } from '../components/navigation/Navbar.jsx';
import { useDeviceCapabilities } from '../hooks/useDeviceCapabilities.js';

/**
 * NB Chocolates Home Page.
 *
 * Layered over the Sprint 4.2 Signature Artisan Reveal 3D Hero:
 * - Hero: NB CHOCOLATES, Home Made Premium Chocolates, Pure Indulgence in Every Bite
 * - Editorial Intro: concise handmade brand introduction over translucent 3D depth
 * - Featured Packs: verified 9 Pieces (₹149 / ₹199) & 18 Pieces (₹299 / ₹399)
 * - Closing CTA: concise brand call-to-action with prominent WhatsApp ordering
 */
export function Home() {
  const { prefersReducedMotion } = useDeviceCapabilities();

  return (
    <section id="home" data-section="home" className="relative w-full">
      {/* Hero Section */}
      <div className="relative flex min-h-screen w-full flex-col justify-end lg:justify-center">
        {/* Readability scrim preserving the 3D Signature Artisan Reveal */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bg-primary/90 via-bg-primary/35 to-transparent lg:bg-gradient-to-r lg:from-bg-primary/85 lg:via-bg-primary/25 lg:to-transparent"
        />

        <div className="pointer-events-none relative z-10 mx-auto w-full max-w-7xl select-none px-5 pb-12 pt-28 sm:px-8 lg:px-12 lg:py-24">
          <div className="max-w-md lg:max-w-lg">
            <p className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.22em] text-gold uppercase">
              <Sparkles className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              <span>{BRAND_INFO.mainTagline}</span>
            </p>

            <h1 className="mt-4 font-display text-4xl font-semibold tracking-[0.06em] text-gold-light sm:text-5xl lg:text-6xl">
              {BRAND_INFO.name}
            </h1>

            <p className="mt-3 font-display text-xl italic tracking-wide text-cream sm:text-2xl">
              {BRAND_INFO.supportingTagline}
            </p>

            <p className="mt-4 text-sm leading-relaxed text-cream/80 sm:text-base">
              {BRAND_INFO.heroCopy}
            </p>

            <div className="pointer-events-auto mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href="#products"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('products', prefersReducedMotion);
                }}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-gold/65 bg-gold px-6 py-3 text-xs font-semibold tracking-[0.16em] text-bg-primary uppercase transition-colors duration-200 hover:bg-gold-light focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
              >
                <span>Explore Our Chocolates</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href={BRAND_INFO.contact.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-gold/45 bg-bg-secondary/75 px-6 py-3 text-xs font-semibold tracking-[0.16em] text-gold-light uppercase backdrop-blur-sm transition-colors duration-200 hover:border-gold hover:bg-chocolate/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                <span>Order Now</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* A. Home Introduction — airy editorial band keeping 3D world visible */}
      <div
        id="home-intro"
        className="relative border-y border-gold/15 bg-bg-primary/55 py-16 backdrop-blur-[2px] sm:py-20"
      >
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 sm:px-8 lg:flex-row lg:items-end lg:px-12">
          <div className="max-w-xl">
            <p className="editorial-eyebrow">{BRAND_INFO.logoTagline}</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-wide text-gold-light sm:text-4xl">
              {BRAND_INFO.supportingTagline}
            </h2>
            <div className="editorial-divider mt-5" />
          </div>

          <p className="max-w-md text-sm leading-relaxed text-cream/85 sm:text-base">
            {BRAND_INFO.introCopy}
          </p>
        </div>
      </div>

      {/* B. Home Product Packs — restrained architectural pricing layout */}
      <div
        id="home-packs"
        className="relative bg-bg-primary/50 py-16 backdrop-blur-[2px] sm:py-20"
      >
        <div className="mx-auto max-w-5xl px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col items-start justify-between gap-4 border-b border-gold/15 pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="editorial-eyebrow">{BRAND_INFO.mainTagline}</p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-wide text-gold-light sm:text-4xl">
                Featured Chocolate Packs
              </h2>
            </div>
            <a
              href="#products"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('products', prefersReducedMotion);
              }}
              className="inline-flex min-h-[44px] items-center gap-2 text-xs font-medium tracking-[0.18em] text-gold-light uppercase transition-colors hover:text-gold"
            >
              <span>View Collection</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
            {PRODUCTS.map((pack) => (
              <article
                key={pack.id}
                className="flex flex-col justify-between rounded-lg border border-gold/25 bg-bg-secondary/75 p-6 backdrop-blur-sm transition-colors duration-200 hover:border-gold/55 sm:p-7"
              >
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-gold/15 pb-4">
                    <h3 className="font-display text-2xl font-semibold text-gold-light sm:text-3xl">
                      {pack.piecesLabel}
                    </h3>
                    <span className="text-[10px] tracking-[0.2em] text-gold uppercase">
                      {BRAND_INFO.logoTagline}
                    </span>
                  </div>

                  <dl className="mt-5 divide-y divide-gold/15">
                    <div className="flex items-center justify-between py-3">
                      <dt className="text-sm text-cream/85">Without Dry Fruits</dt>
                      <dd className="font-display text-2xl font-semibold text-white">
                        {pack.currency}
                        {pack.withoutDryFruits}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-3">
                      <dt className="text-sm text-cream">With Dry Fruits</dt>
                      <dd className="font-display text-2xl font-semibold text-gold-light">
                        {pack.currency}
                        {pack.withDryFruits}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-6">
                  <a
                    href={pack.orderHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border border-gold/60 bg-gold px-6 py-2.5 text-xs font-semibold tracking-[0.16em] text-bg-primary uppercase transition-colors duration-200 hover:bg-gold-light focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
                  >
                    <span>Order Now</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* C. Home Closing CTA — concise brand bridge without duplicating Contact */}
      <div
        id="home-closing"
        className="relative border-t border-gold/15 bg-bg-secondary/60 py-16 backdrop-blur-[2px] sm:py-20"
      >
        <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-6 px-5 sm:px-8 lg:flex-row lg:items-center lg:px-12">
          <div>
            <p className="editorial-eyebrow">{BRAND_INFO.name}</p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-wide text-gold-light sm:text-4xl">
              {BRAND_INFO.closingHeading}
            </h2>
            <p className="mt-2 text-sm text-cream/80 sm:text-base">
              {BRAND_INFO.closingCopy}
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <a
              href={BRAND_INFO.contact.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-gold/65 bg-gold px-6 py-3 text-xs font-semibold tracking-[0.16em] text-bg-primary uppercase transition-colors duration-200 hover:bg-gold-light focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
            >
              <span>Order Now</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href="#products"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('products', prefersReducedMotion);
              }}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-gold/45 bg-bg-primary/70 px-6 py-3 text-xs font-semibold tracking-[0.16em] text-gold-light uppercase transition-colors duration-200 hover:border-gold hover:bg-chocolate/80"
            >
              <span>Explore Products</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Home;
