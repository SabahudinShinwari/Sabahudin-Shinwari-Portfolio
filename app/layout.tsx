import type { Metadata, Viewport } from "next";
import { MODE_KEY } from "@/components/site/mode";
import { getContent, siteUrl } from "@/lib/content";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const { profile, seo } = await getContent();
  const title = seo.title || profile.name;
  const description = seo.description || profile.intro;
  // People often paste the whole tag from Google. Take the code out of it.
  const google = seo.googleVerification.match(/content=["']([^"']+)/)?.[1] ?? seo.googleVerification;
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: title, template: `%s, ${profile.name}` },
    description,
    authors: [{ name: profile.name }],
    openGraph: { type: "website", title, description, siteName: profile.name, url: "/" },
    twitter: { card: "summary_large_image", title, description },
    verification: google ? { google } : undefined,
  };
}

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { look } = await getContent();
  return (
    <html lang="en" data-mode={look.mode} data-palette={look.palette} suppressHydrationWarning>
      <head>
        {/* Applies a visitor's own dark or light choice before the page is drawn. */}
        <script dangerouslySetInnerHTML={{ __html: `try{var m=localStorage.getItem("${MODE_KEY}");if(m==="dark"||m==="light")document.documentElement.dataset.mode=m}catch(e){}` }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
