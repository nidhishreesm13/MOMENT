/**
 * Centralized manifest for MOMENT's editorial photography.
 * All images are generated/licensed editorial assets stored locally under /public/images/editorial/.
 * Replace paths here when real brand photography is ready — no component changes required.
 */
export const EDITORIAL_MEDIA = {
  heroCourtyard: {
    src: "/images/editorial/hero-courtyard.jpg",
    alt: "Sunlit courtyard of a heritage wedding venue dressed in warm ivory linens and champagne gold accents",
    credit: "MOMENT generated editorial concept imagery — replaceable placeholder",
  },
  venueMandap: {
    src: "/images/editorial/venue-mandap.png",
    alt: "Airy sunlit floral mandap pavilion draped in ivory organza overlooking a garden lawn",
    credit: "Editorial concept imagery — replaceable placeholder",
  },
  ideasDecor: {
    src: "/images/editorial/ideas-decor.jpg",
    alt: "Luxury ivory wedding stationery, gold wax seal, and floral table styling",
    credit: "MOMENT generated editorial concept imagery — replaceable placeholder",
  },
  tripsLakefront: {
    src: "",
    alt: "Serene heritage lakefront terrace at golden hour representing destination weddings and honeymoons",
    credit: "Replaceable editorial photography slot — add file under /public/images/editorial/",
  },
} as const;
