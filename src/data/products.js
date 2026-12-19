/**
 * Official NB Chocolates brand details, pack pricing, and contact channels.
 * Contains only confirmed brand copy, pack options, and contact numbers.
 */
export const BRAND_INFO = {
  name: 'NB CHOCOLATES',
  mainTagline: 'Home Made Premium Chocolates',
  supportingTagline: 'Pure Indulgence in Every Bite',
  logoTagline: 'Handmade with Love',
  heroCopy: 'Handcrafted with love. Made to make every bite special.',
  introCopy: 'Discover homemade premium chocolates, handcrafted with love and care.',
  productsCopy:
    'Explore our homemade premium chocolate packs, handcrafted with love and care.',
  closingHeading: 'Make Every Bite Special',
  closingCopy: 'Explore our homemade premium chocolates.',
  logoSrc: '/assets/brand/nb-chocolates-logo.svg',
  iconSrc: '/assets/brand/nb-chocolates-icon.svg',
  contact: {
    phoneDisplay: '8780729989',
    phoneHref: 'tel:8780729989',
    whatsappDisplay: '6355 683 290',
    whatsappNumber: '6355683290',
    whatsappHref: 'https://wa.me/6355683290',
  },
};

export function buildPackWhatsAppUrl({ packTitle, optionLabel, price, currency = '₹' }) {
  const packShort = packTitle.replace(/\s*Pack$/i, '');
  const variantLower = optionLabel.toLowerCase();
  const message = `Hello NB Chocolates, I would like to order the ${packShort} pack ${variantLower} for ${currency}${price}.`;
  return `${BRAND_INFO.contact.whatsappHref}?text=${encodeURIComponent(message)}`;
}

export const PRODUCTS = [
  {
    id: 'pack-9',
    title: '9 Pieces Pack',
    piecesLabel: '9 Pieces',
    withoutDryFruits: 149,
    withDryFruits: 199,
    currency: '₹',
    options: [
      {
        id: 'without-dry-fruits',
        label: 'Without Dry Fruits',
        price: 149,
        orderHref: buildPackWhatsAppUrl({
          packTitle: '9 Pieces Pack',
          optionLabel: 'Without Dry Fruits',
          price: 149,
        }),
      },
      {
        id: 'with-dry-fruits',
        label: 'With Dry Fruits',
        price: 199,
        orderHref: buildPackWhatsAppUrl({
          packTitle: '9 Pieces Pack',
          optionLabel: 'With Dry Fruits',
          price: 199,
        }),
      },
    ],
    orderHref: buildPackWhatsAppUrl({
      packTitle: '9 Pieces Pack',
      optionLabel: 'Without Dry Fruits',
      price: 149,
    }),
  },
  {
    id: 'pack-18',
    title: '18 Pieces Pack',
    piecesLabel: '18 Pieces',
    withoutDryFruits: 299,
    withDryFruits: 399,
    currency: '₹',
    options: [
      {
        id: 'without-dry-fruits',
        label: 'Without Dry Fruits',
        price: 299,
        orderHref: buildPackWhatsAppUrl({
          packTitle: '18 Pieces Pack',
          optionLabel: 'Without Dry Fruits',
          price: 299,
        }),
      },
      {
        id: 'with-dry-fruits',
        label: 'With Dry Fruits',
        price: 399,
        orderHref: buildPackWhatsAppUrl({
          packTitle: '18 Pieces Pack',
          optionLabel: 'With Dry Fruits',
          price: 399,
        }),
      },
    ],
    orderHref: buildPackWhatsAppUrl({
      packTitle: '18 Pieces Pack',
      optionLabel: 'Without Dry Fruits',
      price: 299,
    }),
  },
];
