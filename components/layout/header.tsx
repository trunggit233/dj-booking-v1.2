"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Logo from "@/components/ui/logo";
import { mainNav } from "@/config/navigation";
import { ChevronDown, Menu, X } from "lucide-react";

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [expandedSolution, setExpandedSolution] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 0);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 w-full border-b transition-all duration-300 ${
        isScrolled
          ? "border-line bg-page/80 backdrop-blur-md"
          : "border-transparent bg-transparent"
      }`}
    >
      <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Logo />

        <nav className="hidden items-center gap-6 md:flex">
          {mainNav.map((item) => {
            if (item.items) {
              return (
                <div key={item.title} className="group relative py-2">
                  <button
                    type="button"
                    className="flex cursor-pointer items-center gap-1 text-sm font-medium text-ink-muted transition hover:text-accent focus:outline-none"
                  >
                    <span>{item.title}</span>
                    <ChevronDown className="h-3.5 w-3.5 text-ink-faint transition-transform duration-200 group-hover:rotate-180" />
                  </button>

                  <div className="invisible absolute -left-12 top-full w-[360px] translate-y-2 pt-2 opacity-0 transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                    <div className="rounded-2xl border border-line bg-surface p-3 shadow-xl">
                      <div className="space-y-1">
                        {item.items.map((subItem) => (
                          <Link
                            key={subItem.title}
                            href={subItem.href}
                            className="group/item flex flex-col rounded-xl p-3 transition hover:bg-surface-raised"
                          >
                            <span className="text-sm font-bold text-ink transition-colors group-hover/item:text-accent">
                              {subItem.title}
                            </span>
                            {subItem.description && (
                              <span className="mt-0.5 line-clamp-1 text-xs text-ink-faint">
                                {subItem.description}
                              </span>
                            )}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            }

            if (!item.href) return null;

            return (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-ink-muted transition-colors hover:text-accent"
              >
                {item.title}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          <Link
            href="/#contact"
            className="rounded-sm bg-accent px-4 py-2 text-sm font-medium text-accent-ink transition hover:scale-101 hover:bg-accent-strong"
          >
           Đặt Lịch Ngay
          </Link>
        </div>

        <button
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Đóng menu" : "Mở menu"}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-ink shadow-2xs transition hover:bg-surface-raised md:hidden"
        >
          {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {isOpen && (
        <div
          className="fixed inset-0 top-16 bg-black/50 backdrop-blur-xs md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <div
        className={`absolute inset-x-4 top-[calc(100%+8px)] z-50 rounded-2xl border border-line bg-surface/95 p-5 shadow-2xl backdrop-blur-xl transition-all duration-300 md:hidden ${
          isOpen
            ? "pointer-events-auto visible translate-y-0 opacity-100"
            : "pointer-events-none invisible -translate-y-3 opacity-0"
        }`}
      >
        <div className="flex flex-col space-y-1">
          {mainNav.map((item) => {
            if (item.items) {
              return (
                <div key={item.title} className="py-1">
                  <button
                    onClick={() => setExpandedSolution(!expandedSolution)}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-ink transition hover:bg-surface-raised"
                  >
                    <span>{item.title}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-ink-faint transition-transform duration-200 ${
                        expandedSolution ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <div
                    className={`grid transition-all duration-200 ease-in-out ${
                      expandedSolution
                        ? "mt-1 grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="space-y-1 overflow-hidden pl-3 pr-1">
                      {item.items.map((subItem) => (
                        <Link
                          key={subItem.title}
                          href={subItem.href}
                          onClick={() => setIsOpen(false)}
                          className="block rounded-lg px-3 py-2 text-xs font-medium text-ink-muted transition hover:bg-surface-raised hover:text-accent"
                        >
                          {subItem.title}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              );
            }

            if (!item.href) return null;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-ink transition hover:bg-surface-raised"
              >
                {item.title}
              </Link>
            );
          })}
        </div>

        <div className="mt-4 border-t border-line pt-4">
          <Link
            href="/#contact"
            onClick={() => setIsOpen(false)}
            className="flex w-full items-center justify-center rounded-xl bg-accent py-3 text-sm font-semibold text-accent-ink shadow-xs transition hover:bg-accent-strong active:scale-98"
          >
            Liên hệ ngay
          </Link>
        </div>
      </div>
    </header>
  );
}
