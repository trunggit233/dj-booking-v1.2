import Link from "next/link";
import Logo from "@/components/ui/logo";
import { siteConfig } from "@/config/site";
import { mainNav } from "@/config/navigation";

export default function Footer() {
  return (
    <footer className="border-t border-line bg-surface py-12 text-ink">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-4 max-w-sm text-sm text-ink-muted">
              {siteConfig.description}
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-sm">Điều hướng</h4>
            <ul className="mt-4 space-y-2 text-sm text-ink-muted">
              {mainNav.map((item) => {
                if (item.items) {
                  return item.items.map((subItem) => (
                    <li key={subItem.href}>
                      <Link href={subItem.href} className="hover:text-accent">
                        {subItem.title}
                      </Link>
                    </li>
                  ));
                }

                if (!item.href) return null;

                return (
                  <li key={item.href}>
                    <Link href={item.href} className="hover:text-accent">
                      {item.title}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-sm">Liên hệ</h4>
            <ul className="mt-4 space-y-2 text-sm text-ink-muted">
              <li>Hotline: {siteConfig.phone}</li>
              <li>Email: {siteConfig.email}</li>
              <li>Địa chỉ: {siteConfig.address}</li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-line pt-8 text-center text-xs text-ink-faint">
          © {new Date().getFullYear()} {siteConfig.name}. Tất cả các quyền được bảo lưu.
        </div>
      </div>
    </footer>
  );
}
