import "./css/style.css";
import { Inter } from "next/font/google";
import { siteConfig } from "@/config/site";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

function getMetadataBase(): URL {
  try {
    return new URL(siteConfig.url);
  } catch {
    // Tránh crash toàn bộ site khi NEXT_PUBLIC_SITE_URL bị cấu hình sai
    return new URL("https://example.com");
  }
}

export const metadata = {
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  metadataBase: getMetadataBase(),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" className="scroll-smooth">
      <body className={`${inter.variable} bg-page font-inter text-ink antialiased`}>
        <div className="flex min-h-screen flex-col overflow-x-clip">
          {children}
        </div>
      </body>
    </html>
  );
}
