import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  title: "Indexingo | URL Intelligence & Technical SEO",
  description: "Check URL health, review crawl signals, and organise technical SEO findings with Indexingo.",
  applicationName: "Indexingo",
  keywords: ["Indexingo", "URL audit", "technical SEO", "crawl readiness", "indexing checks"],
  verification: {
    google: "EmYJSTACL21u_UrovBQhg14B3iTkEvNTrE5_aurLdB8",
    yandex: "894db3d14ab0bbb0",
    other: { "msvalidate.01": "6888DA30575A978CAE3E05EFC8501778" },
  },
  icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }], shortcut: "/icon.svg", apple: "/icon.svg" },
  openGraph: { title: "Indexingo | URL Intelligence", description: "A clear workspace for URL health and technical SEO checks.", type: "website" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}
    <Script id="microsoft-clarity" strategy="afterInteractive">
      {`(function(c,l,a,r,i,t,y){
        c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
        t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
        y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
      })(window, document, "clarity", "script", "zlq8ff1s5a");`}
    </Script>
  </body></html>;
}
