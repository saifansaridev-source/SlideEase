import "./globals.css";
import Script from "next/script";
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';
import BackToTopButton from '@/components/BackToTopButton';
import LiveChatWidget from '@/components/LiveChatWidget';
import CookieConsent from '@/components/CookieConsent';
import PromoPopup from '@/components/PromoPopup';
import SplitScreenIntro from '@/components/SplitScreenIntro';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { CompareProvider } from '@/context/CompareContext';
import CompareBar from '@/components/CompareBar';
import PageTransition from '@/components/PageTransition';

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || '').trim() || 'https://slideease.in';

export const metadata = {
  metadataBase: new URL(siteUrl),
  alternates: {
    canonical: './',
  },
  title: {
    default: 'SlideEase™ | Hands-Free Step-In Footwear',
    template: '%s | SlideEase™'
  },
  description: 'Step into effortless comfort with SlideEase™ hands-free footwear. Discover innovative step-in heel technology, lightweight cushioning, and modern everyday style.',
  keywords: ['slideease', 'hands-free footwear', 'step-in sneakers', 'slip-on shoes', 'rebound heel counter', 'zero-lace sneakers', 'comfort footwear india'],
  authors: [{ name: 'SlideEase™' }],
  creator: 'SlideEase™',
  publisher: 'SlideEase™',
  robots: 'index, follow',
  openGraph: {
    title: 'SlideEase™ | Hands-Free Step-In Footwear',
    description: 'Step In. Walk Out. Zero Hands Required. Engineered with our signature contoured hands-free heel counter for effortless slip-on comfort.',
    images: [{ url: '/og_image.png', width: 1200, height: 630, alt: 'SlideEase™ Hands-Free Footwear' }],
    type: 'website',
    url: siteUrl,
    siteName: 'SlideEase™'
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SlideEase™ | Hands-Free Step-In Footwear',
    description: 'Step into effortless comfort with SlideEase™ hands-free footwear. Innovative step-in heel technology and all-day ergonomic cushioning.',
    images: ['/og_image.png']
  },
  icons: {
    icon: '/og_image.png'
  }
};

export default function RootLayout({ children }) {
  const gtmId = process.env.NEXT_PUBLIC_GTM_ID;

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "SlideEase",
    "url": siteUrl,
    "logo": `${siteUrl}/assets/logo.png`,
    "sameAs": [
      "https://instagram.com/slideease",
      "https://facebook.com/slideease"
    ],
    "contactPoint": {
      "@type": "ContactPoint",
      "telephone": "+91-22-4567-8900",
      "contactType": "customer service",
      "areaServed": "IN",
      "availableLanguage": ["English", "Hindi"]
    },
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Shop No. 1, Ground Floor, ENIDS Apartments, 48 Chapel Road, Opposite Kailash / Lovely Stores, Bandra West",
      "addressLocality": "Mumbai",
      "addressRegion": "Maharashtra",
      "postalCode": "400050",
      "addressCountry": "IN"
    }
  };

  return (
    <html lang="en">
      <head>
        {/* Google Tag Manager Script */}
        {gtmId && (
          <Script
            id="gtm-script"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${gtmId}');`
            }}
          />
        )}
        {/* Organization Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
      </head>
      <body>
        {/* Google Tag Manager (noscript fallback) */}
        {gtmId && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${gtmId}`}
              height="0"
              width="0"
              style={{ display: 'none', visibility: 'hidden' }}
            />
          </noscript>
        )}
        <AuthProvider>
          <CartProvider>
            <CompareProvider>
              <SplitScreenIntro />
              <Header />
              <main><PageTransition>{children}</PageTransition></main>
              <Footer />
              <WhatsAppButton />
              <BackToTopButton />
              <LiveChatWidget />
              <CookieConsent />
              <PromoPopup />
              <CompareBar />
            </CompareProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
