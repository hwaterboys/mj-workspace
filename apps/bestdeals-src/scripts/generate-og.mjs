import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createElement as h } from "react";
import { ImageResponse } from "next/og.js";
import deals from "../data/deals.json" with { type: "json" };

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "public", "og");

const categories = [
  ["cruises", "Cruises", "Ocean and river sailings, balcony upgrades, and last-minute cabins."],
  ["travel", "Travel", "Flights, hotels, and vacation packages for weekend getaways or longer trips."],
  ["tech", "Tech & Electronics", "Laptops, headphones, TVs, and the gadgets people actually use."],
  ["cars", "Cars", "New and used vehicles plus example lease offers."],
  ["amazon", "Amazon", "Example daily finds sourced in an Amazon storefront style."],
  ["walmart", "Walmart", "Example rollbacks and big-box electronics and household deals."],
  ["groceries", "Groceries & Household", "Warehouse clubs, grocery delivery, and stock-up household staples."],
  ["home", "Home & Furniture", "Furniture, tools, and home upgrades from big-box and online stores."],
  ["fashion", "Fashion & Shoes", "Apparel, sneakers, and seasonal outerwear."],
  ["gaming", "Gaming", "PC and console games, accessories, and digital storefront sales."],
  ["restaurants", "Restaurants & Food Delivery", "Delivery credits, prix-fixe menus, and dining promotions."],
  ["subscriptions", "Subscriptions & Streaming", "Streaming bundles, phone plans, and membership trials."],
  ["gift-cards", "Gift Cards & Cashback", "Discounted gift cards and limited-time cashback bonuses."],
  ["freebies", "Freebies & Coupons", "Free samples, welcome coupons, and no-cost offers."],
  ["local", "Local Deals & Events", "Tickets, attractions, and neighborhood promotions."],
];

const stores = {
  amazon: "Amazon",
  walmart: "Walmart",
  costco: "Costco",
  target: "Target",
  bestbuy: "Best Buy",
  expedia: "Expedia",
  "cruise-line": "Harbor Line Cruises",
  marriott: "Marriott",
  carmax: "CarMax",
  dealer: "Northshore Auto",
  wayfair: "Wayfair",
  homedepot: "Home Depot",
  nike: "Nike",
  nordstromrack: "Nordstrom Rack",
  steam: "Steam",
  playstation: "PlayStation Store",
  doordash: "DoorDash",
  opentable: "OpenTable",
  disney: "Disney+",
  mintmobile: "Mint Mobile",
  raise: "Raise",
  rakuten: "Rakuten",
  groupon: "Groupon",
  instacart: "Instacart",
  adobe: "Adobe",
  oldnavy: "Old Navy",
  lowes: "Lowe's",
};

function money(amount) {
  if (amount == null) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

function card({ kicker, title, subtitle, badge = "Sample" }) {
  return new ImageResponse(
    h(
      "div",
      {
        style: {
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#f3eee4",
          color: "#16130e",
          padding: "64px 72px",
          fontFamily: "Georgia, 'Times New Roman', serif",
        },
      },
      h(
        "div",
        { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
        h(
          "div",
          { style: { display: "flex", alignItems: "center", gap: 16, fontSize: 28, fontWeight: 600 } },
          h(
            "div",
            {
              style: {
                width: 48,
                height: 48,
                borderRadius: 10,
                background: "#16130e",
                color: "#e3a31a",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 18,
              },
            },
            "BD",
          ),
          "Best Deals",
        ),
        h(
          "div",
          {
            style: {
              background: "#7a3b00",
              color: "#fffdf8",
              fontSize: 18,
              letterSpacing: 2,
              textTransform: "uppercase",
              padding: "8px 16px",
              borderRadius: 999,
            },
          },
          badge,
        ),
      ),
      h(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 16 } },
        kicker
          ? h(
              "div",
              {
                style: {
                  fontSize: 22,
                  letterSpacing: 6,
                  textTransform: "uppercase",
                  color: "#b5790e",
                  fontFamily: "system-ui, sans-serif",
                },
              },
              kicker,
            )
          : null,
        h(
          "div",
          {
            style: {
              fontSize: title.length > 48 ? 56 : 68,
              lineHeight: 1.05,
              fontWeight: 600,
              maxWidth: 980,
            },
          },
          title,
        ),
        subtitle
          ? h(
              "div",
              {
                style: {
                  fontSize: 26,
                  color: "#524a3e",
                  fontFamily: "system-ui, sans-serif",
                  maxWidth: 900,
                },
              },
              subtitle,
            )
          : null,
      ),
    ),
    { width: 1200, height: 630 },
  );
}

async function writePng(name, element) {
  const response = card(element);
  const buffer = Buffer.from(await response.arrayBuffer());
  await writeFile(path.join(outDir, name), buffer);
}

async function main() {
  await mkdir(outDir, { recursive: true });
  await writePng("home.png", {
    kicker: "Daily desk",
    title: "Today's best finds",
    subtitle:
      "Cruises, travel, tech, cars, and everyday stores — sample deals for demonstration.",
  });
  await writePng("deals.png", {
    kicker: "Browse",
    title: "All of today's sample deals",
    subtitle: "Filter by store, category, or senior, military, and student discounts.",
  });
  for (const [id, name, description] of categories) {
    await writePng(`category-${id}.png`, {
      kicker: "Category",
      title: name,
      subtitle: description,
    });
  }
  for (const [id, name] of Object.entries(stores)) {
    await writePng(`store-${id}.png`, {
      kicker: "Store",
      title: `${name} deals`,
      subtitle: `Sample Best Deals listings associated with ${name}.`,
    });
  }
  for (const deal of deals) {
    const store = stores[deal.storeId] ?? deal.storeId;
    const price =
      deal.priceLabel && deal.dealPrice == null
        ? deal.priceLabel
        : money(deal.dealPrice);
    await writePng(`deal-${deal.slug}.png`, {
      kicker: store,
      title: deal.title,
      subtitle: `${price} · Example price for demonstration`,
    });
  }
  console.log(`Wrote OG images to ${outDir}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
