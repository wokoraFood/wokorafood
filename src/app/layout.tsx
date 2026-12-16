import type { Metadata, Viewport } from "next";
import { Bebas_Neue, Inter, Nunito, Poppins } from "next/font/google";
import { AppProviders } from "@/components/providers/AppProviders";
import { Navbar } from "@/components/layout/Navbar";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { StickyCartBar } from "@/components/order/StickyCartBar";
import { Footer } from "@/components/layout/Footer";
import { ToastHost } from "@/components/ui/Toast";
import { JsonLd } from "@/components/seo/JsonLd";
import { BRAND, SITE_URL } from "@/lib/constants";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-poppins",
});
const bebas = Bebas_Neue({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-bebas",
});
const nunito = Nunito({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-nunito",
});

const TITLE = `${BRAND.name} | ${BRAND.tagline}`;
const DESCRIPTION = `${BRAND.subTagline}. Order momos, noodles, burgers, combos, and kitchen specials from ${BRAND.name} in ${BRAND.location}. Dine-in or takeaway online.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    template: `%s | ${BRAND.name}`,
  },
  description: DESCRIPTION,
  applicationName: BRAND.name,
  category: "food",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  keywords: [
    BRAND.name,
    "Wokora Food",
    "Wokora Foods menu",
    "momos Ghaziabad",
    "noodles",
    "burgers",
    "combo meals",
    "kitchen specials",
    "cafe Siddharth Vihar",
    "order food online Ghaziabad",
    "restaurant",
  ],
  authors: [{ name: BRAND.name, url: SITE_URL }],
  creator: BRAND.name,
  publisher: BRAND.name,
  alternates: {
    canonical: "/",
    types: {
      "text/plain": [{ url: "/llms.txt", title: "llms.txt" }],
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/favicon-192.png", type: "image/png", sizes: "192x192" },
    ],
    shortcut: "/favicon.ico",
    apple: "/images/brand/apple-icon.webp",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: BRAND.name,
    title: TITLE,
    description: DESCRIPTION,
    url: SITE_URL,
    images: [
      {
        url: "/images/brand/icon.webp",
        width: 512,
        height: 512,
        alt: `${BRAND.name} logo`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/images/brand/icon.webp"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
  themeColor: "#0B0B0B",
  colorScheme: "dark",
};

// Wokora hamesha dark me chalta hai. Purana saved "light" / "system" ignore hota hai.
const themeBootScript = `
(function () {
  try {
    var root = document.documentElement;
    root.classList.remove("light");
    root.classList.add("dark");
    root.style.colorScheme = "dark";
    root.dataset.theme = "dark";
    if (localStorage.getItem("wokora-festive") === "1") {
      root.classList.add("festive");
    }
  } catch (error) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`dark ${inter.variable} ${poppins.variable} ${bebas.variable} ${nunito.variable}`}
      data-theme="dark"
      style={{ colorScheme: "dark" }}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        <JsonLd />
      </head>
      <body className="min-h-svh overflow-x-clip overflow-y-auto bg-[#0E0E0E] font-body text-brand-cream antialiased">
        <AppProviders>
          <Navbar />
          <main className="min-w-0 overflow-visible pb-[env(safe-area-inset-bottom,0px)]">{children}</main>
          <Footer />
          <StickyCartBar />
          <MobileBottomNav />
          <ToastHost />
        </AppProviders>
      </body>
    </html>
  );
}