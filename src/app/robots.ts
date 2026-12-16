import type { MetadataRoute } from "next";
import { CANONICAL_ORIGIN } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/llms.txt"],
        disallow: [
          "/admin",
          "/admin/",
          "/account",
          "/account/",
          "/cart",
          "/api/",
          "/order/",
          "/table/",
          "/reset-password",
          "/forgot-password",
          "/signup",
          // Auth + filter query noise (duplicates in GSC)
          "/login?*",
          "/*?*diet=",
          "/*?*callbackUrl=",
          "/*?*mark=",
        ],
      },
      {
        userAgent: "GPTBot",
        allow: ["/", "/menu", "/about", "/llms.txt", "/sitemap.xml"],
        disallow: ["/admin", "/account", "/cart", "/api/", "/order/", "/table/"],
      },
      {
        userAgent: "Google-Extended",
        allow: ["/", "/menu", "/about", "/llms.txt", "/sitemap.xml"],
        disallow: ["/admin", "/account", "/cart", "/api/", "/order/", "/table/"],
      },
    ],
    sitemap: `${CANONICAL_ORIGIN}/sitemap.xml`,
    host: CANONICAL_ORIGIN.replace(/^https?:\/\//, ""),
  };
}
