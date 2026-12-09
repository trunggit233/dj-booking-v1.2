"use client";

import { useState } from "react";
import { Check, ChevronDown, Flame } from "lucide-react";

const services = [
  {
    id: "smoke",
    title: "Súng khói LED",
    price: "Từ 500.000đ",
    unit: "/buổi",
    desc: "Khói dày, đẹp và an toàn — tạo hiệu ứng sân khấu bùng nổ cho mọi sự kiện.",
    image: "/images/phunkhoi.png",
    accentBorder: "hover:border-cyan-500/50",
    glow: "bg-cyan-500/20",
    badge: "bg-cyan-500/15 text-cyan-300",
    check: "text-cyan-400",
    cta: "bg-cyan-500 text-white hover:bg-cyan-400",
    features: [
      "Súng khói",
      "Dây nguồn 5m",
      "Kèm 2 lít dầu khói",
    ],
    policies: [
      "Hướng dẫn sử dụng chi tiết trước sự kiện.",
      "Đặt cọc 30% để giữ lịch, hoàn cọc nếu hủy trước 48 giờ.",
    ],
  },
  {
    id: "dj",
    title: "Bàn DJ XDJ-RX2",
    price: "Từ 800.000đ",
    unit: "/buổi",
    desc: "Bàn DJ Pioneer chính hãng, âm thanh chuẩn club — sẵn sàng cho mọi đêm nhạc.",
    image: "/images/bandj.png",
    accentBorder: "hover:border-pink-500/50",
    glow: "bg-pink-500/20",
    badge: "bg-pink-500/15 text-pink-300",
    check: "text-pink-400",
    cta: "bg-pink-500 text-white hover:bg-pink-400",
    features: [
      "Bàn XDJ RX2",
      "Dây nguồn",
      "Dây âm thanh 10m",
    ],
    policies: [
      "Hướng dẫn sử dụng chi tiết trước sự kiện.",
      "Đặt cọc 30% để giữ lịch, hoàn cọc nếu hủy trước 48 giờ.",
    ],
  },
];

export default function PriceSection() {
  const [openPolicy, setOpenPolicy] = useState<string | null>(null);

  return (
    <section id="price" className="py-16 sm:py-20">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Thuê bàn DJ & súng khói LED
          </h2>
          <p className="mt-3 text-sm text-ink-muted">
            Thiết bị chính hãng, giao tận nơi, hỗ trợ kỹ thuật trọn gói cho sự kiện của bạn.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {services.map((s) => {
            const open = openPolicy === s.id;
            return (
              <article
                key={s.id}
                className={`group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-colors duration-300 ${s.accentBorder}`}
              >
                <div className="relative">
                  <div
                    className={`absolute -inset-3 ${s.glow} opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100`}
                    aria-hidden="true"
                  />
                  <div className="relative overflow-hidden">
                    <img
                      src={s.image}
                      alt={s.title}
                      loading="lazy"
                      className="h-52 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="mt-2 text-xl font-bold text-ink">{s.title}</h3>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-ink">{s.price}</p>
                      <p className="text-xs text-ink-faint">{s.unit}</p>
                    </div>
                  </div>

                  <p className="mt-3 text-sm text-ink-muted">{s.desc}</p>

                  <p className="mt-5 text-sm font-semibold text-ink">Gói thuê bao gồm</p>
                  <ul className="mt-3 space-y-2">
                    {s.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm text-ink-muted">
                        <Check className={`mt-0.5 h-4 w-4 shrink-0 ${s.check}`} />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() => setOpenPolicy(open ? null : s.id)}
                    className="mt-5 flex items-center gap-1.5 self-start text-sm font-medium text-ink-muted transition hover:text-ink"
                  >
                    Chính sách & Hỗ trợ kỹ thuật
                    <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
                  </button>
                  {open && (
                    <ul className="mt-2 space-y-1.5">
                      {s.policies.map((p) => (
                        <li key={p} className="text-xs text-ink-faint">• {p}</li>
                      ))}
                    </ul>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      window.dispatchEvent(
                        new CustomEvent("booking:prefill", { detail: { service: s.id } })
                      )
                    }
                    className={`mt-6 flex w-full items-center justify-center rounded-xl px-6 py-3 text-sm font-semibold transition ${s.cta}`}
                  >
                    Đặt thuê ngay
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}


