export type NavItem = {
  label: string;
  href: string;
};

export const PRIMARY_NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Vendors", href: "/vendors" },
  { label: "Wedding Ideas", href: "/wedding-ideas" },
  { label: "Trips", href: "/trips" },
  { label: "Planning", href: "/planning" },
  { label: "Search", href: "/vendors" },
];

export type VendorCategorySeed = {
  name: string;
  slug: string;
  description: string;
  icon:
    | "building"
    | "camera"
    | "sparkles"
    | "utensils"
    | "flower"
    | "palette"
    | "calendar"
    | "shirt"
    | "gem"
    | "mail"
    | "music"
    | "star"
    | "disc"
    | "flame"
    | "car"
    | "gift";
};

/** 16 vendor categories directly from docs/SPEC.md */
export const VENDOR_CATEGORIES: VendorCategorySeed[] = [
  {
    name: "Wedding Venues",
    slug: "wedding-venues",
    description: "Heritage palaces, banquet halls, garden lawns, and intimate resorts.",
    icon: "building",
  },
  {
    name: "Photographers & Videographers",
    slug: "photographers-videographers",
    description: "Editorial wedding stories, candid films, and timeless portraiture.",
    icon: "camera",
  },
  {
    name: "Makeup Artists",
    slug: "makeup-artists",
    description: "Bridal artistry, hair styling, and radiant celebration looks.",
    icon: "sparkles",
  },
  {
    name: "Caterers",
    slug: "caterers",
    description: "Curated multi-cuisine feasts, regional spreads, and live counters.",
    icon: "utensils",
  },
  {
    name: "Mehendi Designers",
    slug: "mehendi-designers",
    description: "Intricate bridal henna, contemporary motifs, and guest artists.",
    icon: "flower",
  },
  {
    name: "Decorators",
    slug: "decorators",
    description: "Floral mandaps, bespoke stage design, and atmospheric lighting.",
    icon: "palette",
  },
  {
    name: "Wedding Planners",
    slug: "wedding-planners",
    description: "End-to-end curation, vendor coordination, and guest hospitality.",
    icon: "calendar",
  },
  {
    name: "Bridal Designers",
    slug: "bridal-designers",
    description: "Couture lehengas, sarees, sherwanis, and custom trousseau.",
    icon: "shirt",
  },
  {
    name: "Jewellery",
    slug: "jewellery",
    description: "Heirloom bridal sets, polki, temple gold, and fine diamonds.",
    icon: "gem",
  },
  {
    name: "Invitation Designers",
    slug: "invitation-designers",
    description: "Bespoke stationery, monograms, and digital wedding suites.",
    icon: "mail",
  },
  {
    name: "DJ & Anchor",
    slug: "dj-anchor",
    description: "Soundscapes for sangeet nights and polished event hosts.",
    icon: "disc",
  },
  {
    name: "Artists & Entertainment",
    slug: "artists-entertainment",
    description: "Live bands, classical ensembles, and curated performances.",
    icon: "music",
  },
  {
    name: "Choreographers",
    slug: "choreographers",
    description: "Sangeet rehearsals, couple entries, and family performances.",
    icon: "star",
  },
  {
    name: "Marriage Pandits",
    slug: "marriage-pandits",
    description: "Experienced priests and officiants for traditional rituals.",
    icon: "flame",
  },
  {
    name: "Wedding Car Rental",
    slug: "wedding-car-rental",
    description: "Vintage classics, luxury sedans, and decorated Baraat fleets.",
    icon: "car",
  },
  {
    name: "Gifts & Wedding Favours",
    slug: "gifts-wedding-favours",
    description: "Artisanal hampers, keepsakes, and personalised guest gifts.",
    icon: "gift",
  },
];

/** Bangalore starting areas directly from docs/locations.md */
export const BANGALORE_ZONES = [
  { zone: "East Bengaluru", areas: ["Whitefield", "Marathahalli", "KR Puram"] },
  { zone: "West Bengaluru", areas: ["Rajajinagar", "Vijayanagar", "Yeshwanthpur"] },
  { zone: "North Bengaluru", areas: ["Hebbal", "Yelahanka", "Jakkur"] },
  { zone: "South Bengaluru", areas: ["Jayanagar", "JP Nagar", "Banashankari"] },
  { zone: "Central Bengaluru", areas: ["MG Road", "Indiranagar", "Koramangala"] },
] as const;

/** Expansion regions summary from docs/locations.md */
export const EXPANSION_REGIONS = [
  "Mumbai",
  "Delhi NCR",
  "Jaipur",
  "Udaipur",
  "Hyderabad",
  "Chennai",
  "Goa",
  "Kochi",
  "Kolkata",
  "Mysuru",
] as const;

/** 9 Wedding Idea categories directly from docs/SPEC.md */
export const WEDDING_IDEA_CATEGORIES = [
  { label: "Themes", slug: "themes" },
  { label: "Outfits", slug: "outfits" },
  { label: "Haldi", slug: "haldi" },
  { label: "Mehendi", slug: "mehendi" },
  { label: "Mandap", slug: "mandap" },
  { label: "Stage", slug: "stage" },
  { label: "Reception", slug: "reception" },
  { label: "Sangeet", slug: "sangeet" },
  { label: "Invitations", slug: "invitations" },
] as const;

export const PLANNING_PILLARS = [
  {
    number: "01",
    title: "Curated Checklist",
    description:
      "Track every ritual, booking deadline, and vendor milestone in one calm timeline.",
  },
  {
    number: "02",
    title: "Budget & Expenses",
    description:
      "Compare estimates against actual spend across venues, attire, catering, and decor.",
  },
  {
    number: "03",
    title: "Event Schedule",
    description:
      "Coordinate Haldi, Mehendi, Sangeet, ceremony, and reception timings effortlessly.",
  },
  {
    number: "04",
    title: "Saved Ideas & Trips",
    description:
      "Collect inspiration boards, shortlisted vendors, and destination trip enquiries together.",
  },
] as const;

export const TRIP_TYPES = [
  {
    title: "Destination Weddings",
    tag: "Enquiries opening soon",
    description:
      "Heritage palaces, coastal estates, and hill retreats tailored for multi-day celebrations.",
  },
  {
    title: "Honeymoon Escapes",
    tag: "Enquiries opening soon",
    description:
      "Thoughtfully paced itineraries across serene lakes, beaches, and mountain hideaways.",
  },
  {
    title: "Pre-Wedding Getaways",
    tag: "Enquiries opening soon",
    description:
      "Intimate family retreats and celebratory weekends designed around your schedule.",
  },
] as const;
