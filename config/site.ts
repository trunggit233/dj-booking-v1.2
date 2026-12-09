import { SiteConfig } from "@/types";

export const siteConfig: SiteConfig = {
  name: process.env.NEXT_PUBLIC_SITE_NAME || "DJ TUZEN",
  description: "với chất nhạc căng xung tươi và cuốn hút — sẵn sàng khuấy đảo mọi không khí tiệc tùng từ phút đầu tiên, giúp bạn và khách mời cháy hết mình trong một đêm tiệc bùng nổ.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://sample.com",
  phone: process.env.NEXT_PUBLIC_HOTLINE || "0978438191",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "contact.sample@gmail.com",
  address: process.env.NEXT_PUBLIC_ADDRESS || "Hà Nội, Việt Nam",
  facebook: process.env.NEXT_PUBLIC_FACEBOOK || "https://www.facebook.com/DJ.Tuzen",
};
