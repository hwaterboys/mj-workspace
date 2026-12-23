import type { Category, CategoryId, DiscountAudience, Store } from "./types";

export const categories: Category[] = [
  {
    id: "cruises",
    name: "Cruises",
    description: "Ocean and river sailings, balcony upgrades, and last-minute cabins.",
    blurb: "Ships & sailings",
  },
  {
    id: "travel",
    name: "Travel",
    description: "Flights, hotels, and vacation packages for weekend getaways or longer trips.",
    blurb: "Flights, hotels & packages",
  },
  {
    id: "tech",
    name: "Tech & Electronics",
    description: "Laptops, headphones, TVs, and the gadgets people actually use.",
    blurb: "Laptops, audio & more",
  },
  {
    id: "cars",
    name: "Cars",
    description: "New and used vehicles plus example lease offers.",
    blurb: "New, used & leases",
  },
  {
    id: "amazon",
    name: "Amazon",
    description: "Example daily finds sourced in an Amazon storefront style.",
    blurb: "Marketplace picks",
  },
  {
    id: "walmart",
    name: "Walmart",
    description: "Example rollbacks and big-box electronics and household deals.",
    blurb: "Everyday rollbacks",
  },
  {
    id: "groceries",
    name: "Groceries & Household",
    description: "Warehouse clubs, grocery delivery, and stock-up household staples.",
    blurb: "Stock-up staples",
  },
  {
    id: "home",
    name: "Home & Furniture",
    description: "Furniture, tools, and home upgrades from big-box and online stores.",
    blurb: "Furniture & DIY",
  },
  {
    id: "fashion",
    name: "Fashion & Shoes",
    description: "Apparel, sneakers, and seasonal outerwear.",
    blurb: "Apparel & sneakers",
  },
  {
    id: "gaming",
    name: "Gaming",
    description: "PC and console games, accessories, and digital storefront sales.",
    blurb: "Games & gear",
  },
  {
    id: "restaurants",
    name: "Restaurants & Food Delivery",
    description: "Delivery credits, prix-fixe menus, and dining promotions.",
    blurb: "Dining & delivery",
  },
  {
    id: "subscriptions",
    name: "Subscriptions & Streaming",
    description: "Streaming bundles, phone plans, and membership trials.",
    blurb: "Streaming & plans",
  },
  {
    id: "gift-cards",
    name: "Gift Cards & Cashback",
    description: "Discounted gift cards and limited-time cashback bonuses.",
    blurb: "Cards & cashback",
  },
  {
    id: "freebies",
    name: "Freebies & Coupons",
    description: "Free samples, welcome coupons, and no-cost offers.",
    blurb: "Samples & coupons",
  },
  {
    id: "local",
    name: "Local Deals & Events",
    description: "Tickets, attractions, and neighborhood promotions.",
    blurb: "Tickets & nearby",
  },
];

export const categoryMap = Object.fromEntries(
  categories.map((c) => [c.id, c]),
) as Record<CategoryId, Category>;

export const stores: Store[] = [
  { id: "amazon", name: "Amazon", homepage: "https://www.amazon.com/", affiliateKey: "amazon" },
  { id: "walmart", name: "Walmart", homepage: "https://www.walmart.com/", affiliateKey: "walmart" },
  { id: "costco", name: "Costco", homepage: "https://www.costco.com/", affiliateKey: "costco" },
  { id: "target", name: "Target", homepage: "https://www.target.com/", affiliateKey: "target" },
  { id: "bestbuy", name: "Best Buy", homepage: "https://www.bestbuy.com/", affiliateKey: "bestbuy" },
  { id: "expedia", name: "Expedia", homepage: "https://www.expedia.com/", affiliateKey: "expedia" },
  { id: "cruise-line", name: "Harbor Line Cruises", homepage: "https://www.expedia.com/Cruises", affiliateKey: "expedia" },
  { id: "marriott", name: "Marriott", homepage: "https://www.marriott.com/", affiliateKey: "marriott" },
  { id: "carmax", name: "CarMax", homepage: "https://www.carmax.com/", affiliateKey: "carmax" },
  { id: "dealer", name: "Northshore Auto", homepage: "https://www.cars.com/", affiliateKey: "cars" },
  { id: "wayfair", name: "Wayfair", homepage: "https://www.wayfair.com/", affiliateKey: "wayfair" },
  { id: "homedepot", name: "Home Depot", homepage: "https://www.homedepot.com/", affiliateKey: "homedepot" },
  { id: "nike", name: "Nike", homepage: "https://www.nike.com/", affiliateKey: "nike" },
  { id: "nordstromrack", name: "Nordstrom Rack", homepage: "https://www.nordstromrack.com/", affiliateKey: "nordstromrack" },
  { id: "steam", name: "Steam", homepage: "https://store.steampowered.com/", affiliateKey: "steam" },
  { id: "playstation", name: "PlayStation Store", homepage: "https://store.playstation.com/", affiliateKey: "playstation" },
  { id: "doordash", name: "DoorDash", homepage: "https://www.doordash.com/", affiliateKey: "doordash" },
  { id: "opentable", name: "OpenTable", homepage: "https://www.opentable.com/", affiliateKey: "opentable" },
  { id: "disney", name: "Disney+", homepage: "https://www.disneyplus.com/", affiliateKey: "disney" },
  { id: "mintmobile", name: "Mint Mobile", homepage: "https://www.mintmobile.com/", affiliateKey: "mintmobile" },
  { id: "raise", name: "Raise", homepage: "https://www.raise.com/", affiliateKey: "raise" },
  { id: "rakuten", name: "Rakuten", homepage: "https://www.rakuten.com/", affiliateKey: "rakuten" },
  { id: "groupon", name: "Groupon", homepage: "https://www.groupon.com/", affiliateKey: "groupon" },
  { id: "instacart", name: "Instacart", homepage: "https://www.instacart.com/", affiliateKey: "instacart" },
  { id: "adobe", name: "Adobe", homepage: "https://www.adobe.com/", affiliateKey: "adobe" },
  { id: "oldnavy", name: "Old Navy", homepage: "https://oldnavy.gap.com/", affiliateKey: "oldnavy" },
  { id: "lowes", name: "Lowe's", homepage: "https://www.lowes.com/", affiliateKey: "lowes" },
];

export const storeMap = Object.fromEntries(stores.map((s) => [s.id, s])) as Record<
  string,
  Store
>;

export const audienceLabels: Record<DiscountAudience, string> = {
  senior: "Senior",
  military: "Military",
  student: "Student",
};

export function percentOff(original: number | null, deal: number | null): number | null {
  if (original == null || deal == null || original <= 0) {
    if (deal === 0) return 100;
    return null;
  }
  return Math.round(((original - deal) / original) * 100);
}

export function formatMoney(amount: number | null, currency = "USD"): string {
  if (amount == null) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}
