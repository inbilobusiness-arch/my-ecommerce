import type { Metadata } from "next";
import Script from "next/script";
import { PrismaClient } from "@prisma/client";
import "./globals.css";
import { CartProvider } from "../components/CartProvider";
import Navbar from "../components/Navbar";
import SiteFooter from "../components/SiteFooter";
import FloatingWhatsApp from "../components/FloatingWhatsApp";

export const dynamic = "force-dynamic";

const prisma = new PrismaClient();

export const metadata: Metadata = {
  title: "Inbilo.com - অনলাইন শপিং স্টোর",
  description:
    "সেরা মানের ফ্যাশন, গ্যাজেট ও লাইফস্টাইল পণ্য — ভোলাহাট, চাঁপাইনবাবগঞ্জ। যোগাযোগ: 01797634076",
};

async function getSiteSettings() {
  try {
    const rows = await prisma.siteSetting.findMany();
    const map: Record<string, string> = {};
    for (const row of rows) {
      map[row.key] = row.value;
    }
    return {
      shopName: map.shopName || "Inbilo.com",
      shopPhone: map.shopPhone || "01797634076",
      announcementText:
        map.announcementText || "Inbilo.com — বিশ্বস্ত অনলাইন শপ",
      fbPixelId: map.fbPixelId || "",
      gtmId: map.gtmId || "",
    };
  } catch {
    return {
      shopName: "Inbilo.com",
      shopPhone: "01797634076",
      announcementText: "Inbilo.com — বিশ্বস্ত অনলাইন শপ",
      fbPixelId: "",
      gtmId: "",
    };
  }
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSiteSettings();

  return (
    <html lang="bn">
      <head>
        {/* Facebook Pixel */}
        {settings.fbPixelId && (
          <Script id="fb-pixel" strategy="afterInteractive">
            {`
              !function(f,b,e,v,n,t,s)
              {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)}(window, document,'script',
              'https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '${settings.fbPixelId}');
              fbq('track', 'PageView');
            `}
          </Script>
        )}

        {/* Google Tag Manager */}
        {settings.gtmId && (
          <Script id="gtm-script" strategy="afterInteractive">
            {`
              (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
              new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
              j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
              'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
              })(window,document,'script','dataLayer','${settings.gtmId}');
            `}
          </Script>
        )}
      </head>
      <body className="bg-gray-50 text-gray-800 min-h-screen flex flex-col">
        <CartProvider>
          <div className="bg-blue-700 text-white text-xs sm:text-sm py-2 px-4">
            <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold">
                {settings.announcementText}
              </span>
              <div className="flex items-center gap-4">
                <a
                  href={`tel:${settings.shopPhone}`}
                  className="hover:underline"
                >
                  📞 {settings.shopPhone}
                </a>
                <a
                  href="https://www.facebook.com/ShopInbilo"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  Facebook পেজ
                </a>
              </div>
            </div>
          </div>
          <Navbar />
          <div className="flex-1">{children}</div>
          <SiteFooter />
          <FloatingWhatsApp />
        </CartProvider>
      </body>
    </html>
  );
}
