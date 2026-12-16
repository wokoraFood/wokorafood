import { BRAND, CATEGORY_META, SITE_URL } from "@/lib/constants";

/** Restaurant + WebSite structured data for Google / AI crawlers. */
export function JsonLd() {
  const restaurant = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    "@id": `${SITE_URL}/#restaurant`,
    name: BRAND.name,
    url: SITE_URL,
    image: `${SITE_URL}/images/brand/icon.webp`,
    description: `${BRAND.subTagline}. ${BRAND.name} cafe in ${BRAND.location} — momos, noodles, burgers, combos, and kitchen specials.`,
    telephone: BRAND.phone,
    email: BRAND.email,
    servesCuisine: ["Indian", "Cafe", "Momos", "Chinese", "Fast Food"],
    priceRange: "₹₹",
    acceptsReservations: "False",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Shop No. 23, LGF, Siddharth Vihar, Opus Plot, Yojna",
      addressLocality: "Ghaziabad",
      addressRegion: "UP",
      postalCode: "201009",
      addressCountry: "IN",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday"],
        opens: "11:00",
        closes: "23:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Friday", "Saturday", "Sunday"],
        opens: "11:00",
        closes: "00:00",
      },
    ],
    sameAs: [BRAND.social.instagram, BRAND.social.facebook, BRAND.social.twitter],
    hasMenu: `${SITE_URL}/menu`,
    menu: CATEGORY_META.map((row) => `${SITE_URL}/menu/${row.slug}`),
  };

  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: BRAND.name,
    description: BRAND.tagline,
    publisher: { "@id": `${SITE_URL}/#restaurant` },
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/menu?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(restaurant) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(website) }}
      />
    </>
  );
}
