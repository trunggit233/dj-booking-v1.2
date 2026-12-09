import { siteConfig } from "@/config/site";

export default function FloatingContact() {
  const phone = siteConfig.phone.replace(/\s+/g, "");

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col gap-3">
      <a
        href={`tel:${phone}`}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg transition hover:scale-110"
        aria-label="Gọi điện thoại"
      >
        <img src="/images/phone.svg" alt="Gọi điện thoại" className="h-6 w-6" />
      </a>

      <a
        href={`https://zalo.me/${phone}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex h-12 w-12 items-center justify-center rounded-full border border-line bg-white shadow-lg transition hover:scale-110"
        aria-label="Nhắn tin Zalo"
      >
        <img src="/images/zalo.png" alt="Zalo" className="h-7 w-7 object-contain" />
      </a>

      <a
        href={siteConfig.facebook}
        target="_blank"
        rel="noopener noreferrer"
        className="flex h-12 w-12 items-center justify-center rounded-full border border-line bg-white shadow-lg transition hover:scale-110"
        aria-label="Theo dõi Facebook"
      >
        <img src="/images/facebook.svg" alt="Facebook" className="h-6 w-6 object-contain" />
      </a>
    </div>
  );
}

