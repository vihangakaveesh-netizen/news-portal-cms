import localFont from "next/font/local";
import "./globals.css";
import { AuthProvider } from "./Providers";
import { Inter } from "next/font/google";
import { SITE_NAME, SITE_DESCRIPTION, getSiteUrl } from "./site-config";

const inter = Inter({ subsets: ["latin"] });

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

const OG_IMAGE = "https://flowbite.com/docs/images/logo.svg";

export const metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: `${SITE_NAME} | News Portal & CMS`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: ["news portal", "CMS", "editorial workflow", "Next.js", "Express", "MongoDB", "Cloudinary"],
  authors: [{ name: "Vihanga Kaveesh" }],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `${SITE_NAME} | News Portal & CMS`,
    description: SITE_DESCRIPTION,
    url: "/",
    locale: "en_US",
    images: [{ url: OG_IMAGE, alt: `${SITE_NAME} logo` }],
  },
  twitter: {
    card: "summary",
    title: `${SITE_NAME} | News Portal & CMS`,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: OG_IMAGE, // URL to the favicon
  },
};



// this wraps the entire application
export default function RootLayout({ children }) {
  return (
   
    <html lang="en"> 
      <body className={inter.className}> 
        
        {/* Wrap the children components inside the AuthProvider component */}
        <AuthProvider>{children}</AuthProvider>

        {/* The AuthProvider component handles authentication context for the app, 
            making authentication available to all child components */}
      </body>
    </html>
  );
}
