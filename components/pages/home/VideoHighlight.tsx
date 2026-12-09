"use client";

import { useEffect, useState } from "react";
import { Play, X } from "lucide-react";

const videos = [
  { id: "VTTX_L4XALU", title: "Show tại Club" },
  { id: "R9Tp5k53WDU", title: "Tiệc cưới" },
  { id: "ye4ptoAOdI4", title: "Sự kiện VIP" },
  { id: "ye4ptoAOdI4", title: "Liveshow" },
];

export default function VideoHighlight() {
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  const [titles, setTitles] = useState<Record<string, string>>({});

  // Đóng modal khi nhấn phím Escape
  useEffect(() => {
    if (!activeVideoId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveVideoId(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [activeVideoId]);

  // Khoá cuộn trang khi modal đang mở
  useEffect(() => {
    document.body.style.overflow = activeVideoId ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [activeVideoId]);

  // Lấy tiêu đề video từ YouTube (oEmbed) — không cần API key
  useEffect(() => {
    let cancelled = false;
    const uniqueIds = Array.from(new Set(videos.map((v) => v.id)));

    uniqueIds.forEach(async (id) => {
      try {
        const res = await fetch(
          `https://www.youtube.com/oembed?url=${encodeURIComponent(
            `https://www.youtube.com/watch?v=${id}`
          )}&format=json`
        );
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled) {
          setTitles((prev) => ({ ...prev, [id]: data.title }));
        }
      } catch {
        // bỏ qua nếu không lấy được, giữ tiêu đề fallback
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section id="video-highlight" className="py-16 sm:py-20">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            VIDEO HIGHLIGHT
          </h2>
          <p className="mt-3 text-sm text-ink-muted">
            Không khí thực tế tại các đêm diễn của DJ TUZEN.
          </p>
        </div>

        <div className="mt-8 -mx-4 flex snap-x snap-mandatory gap-6 overflow-x-auto px-4 pb-6 no-scrollbar sm:-mx-6 sm:px-6">
          {videos.map((video, index) => (
            <button
              key={`${video.id}-${index}`}
              type="button"
              onClick={() => setActiveVideoId(video.id)}
              className="group w-[80vw] shrink-0 snap-start text-left transition-transform duration-300 hover:-translate-y-1 sm:w-[380px]"
              aria-label={`Phát video: ${titles[video.id] || video.title}`}
            >
              <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-lg">
                <div className="relative aspect-video overflow-hidden">
                  <img
                    src={`https://i.ytimg.com/vi/${video.id}/maxresdefault.jpg`}
                    alt={video.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    onError={(e) => {
                      const el = e.currentTarget;
                      if (el.dataset.fallback !== "true") {
                        el.dataset.fallback = "true";
                        el.src = `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`;
                      }
                    }}
                  />

                  {/* Lớp phủ tối khi hover */}
                  <div className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/30" />

                  {/* Nút Play kính mờ */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/40 bg-white/25 text-white backdrop-blur-md transition-all duration-300 group-hover:scale-110 group-hover:bg-white group-hover:text-black">
                      <Play className="h-6 w-6 fill-current" />
                    </span>
                  </div>
                </div>

                <div className="px-4 py-3">
                  <p className="line-clamp-1 text-sm font-medium text-ink">{titles[video.id] || video.title}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Modal Lightbox */}
      {activeVideoId && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setActiveVideoId(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Phát video"
        >
          <div
            className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-line bg-black shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveVideoId(null)}
              className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white transition hover:bg-black/90"
              aria-label="Đóng video"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="aspect-video">
              <iframe
                className="h-full w-full"
                src={`https://www.youtube-nocookie.com/embed/${activeVideoId}?autoplay=1&rel=0`}
                title="Video YouTube"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

