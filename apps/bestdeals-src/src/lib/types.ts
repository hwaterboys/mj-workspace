export type DiscountAudience = "senior" | "military" | "student";

export type CategoryId =
  | "cruises"
  | "travel"
  | "tech"
  | "cars"
  | "amazon"
  | "walmart"
  | "groceries"
  | "home"
  | "fashion"
  | "gaming"
  | "restaurants"
  | "subscriptions"
  | "gift-cards"
  | "freebies"
  | "local";

export type DealStatus = "active" | "expired";

export type Deal = {
  id: string;
  slug: string;
  title: string;
  description: string;
  storeId: string;
  categoryId: CategoryId;
  /** List price, monthly payment, or card face value. Null for freebies with no list price. */
  originalPrice: number | null;
  dealPrice: number | null;
  currency: string;
  /** Optional display override, e.g. "$279/mo lease" or "Free". */
  priceLabel?: string;
  image: string;
  /** Merchant destination. Affiliate IDs are appended at render time. */
  destinationUrl: string;
  expiresAt: string;
  /** For sample deals, window used to roll a new expiry when the last one lapses. */
  expiresInDays?: number;
  createdAt: string;
  featured?: boolean;
  isSample: boolean;
  audiences?: DiscountAudience[];
  tags?: string[];
  status: DealStatus;
  /**
   * Where the deal came from. "manual" today; later "amazon-paapi",
   * "rakuten", "cj", "impact", "rss", etc.
   */
  source: string;
  /** Stable ID from an upstream feed, used when merging synced deals. */
  externalId?: string;
};

export type Store = {
  id: string;
  name: string;
  homepage: string;
  affiliateKey?: string;
};

export type Category = {
  id: CategoryId;
  name: string;
  description: string;
  blurb: string;
};

export type SignupType = "newsletter" | "price-drop";

export type SignupStatus = "pending" | "confirmed";

export type Signup = {
  email: string;
  type: SignupType;
  dealId?: string;
  createdAt: string;
  status: SignupStatus;
  confirmTokenHash?: string;
  confirmExpiresAt?: string;
  confirmedAt?: string;
};

export type AffiliateStoreConfig = {
  enabled: boolean;
  tagParam?: string;
  tag?: string;
  extraParams?: Record<string, string>;
};

export type AffiliateConfig = {
  utm: {
    source: string;
    medium: string;
  };
  stores: Record<string, AffiliateStoreConfig>;
};

export type SortKey = "percent" | "price" | "ending" | "newest";

export type DealFilters = {
  q?: string;
  category?: CategoryId | "";
  store?: string;
  audience?: DiscountAudience | "";
  sort?: SortKey;
};
