import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Play } from "lucide-react";
import { siteConfig } from "@/config/site";

export default function HeroSection() {
  return (
    <section className="relative flex min-h-screen items-center overflow-hidden">
      {/* Video nền */}
      <video
        className="absolute inset-0 h-full w-full object-cover"
        src="/video/bg.mp4"
        poster="/images/club.jpg"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
      />

      {/* Lớp phủ tối giúp chữ nổi rõ trên video */}
      <div className="absolute inset-0 bg-black/10" aria-hidden="true" />
      <div
        className="absolute inset-0 bg-gradient-to-r from-page/80 via-page/30 to-transparent"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-page/80 via-page/10 to-transparent"
        aria-hidden="true"
      />

      {/* Nội dung tiêu đề nằm trên video */}
      <div className="container relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
          

          <h1
            data-aos="fade-up"
            data-aos-delay="100"
            className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl lg:text-5xl"
          >
            {siteConfig.name}
          </h1>

          <p
            data-aos="fade-up"
            data-aos-delay="200"
            className="mt-3 max-w-lg text-base leading-relaxed text-ink-muted sm:text-lg"
          >
            {siteConfig.description}
          </p>

          <div
            data-aos="fade-up"
            data-aos-delay="300"
            className="mt-6 flex flex-wrap items-center gap-3"
          >
            <Link
              href="/#contact"
              className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink shadow-lg shadow-accent/20 transition hover:bg-accent-strong"
            >
              Đặt Lịch Ngay
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/#video-highlight"
              className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface/60 px-5 py-2.5 text-sm font-semibold text-ink backdrop-blur-sm transition hover:bg-surface-raised"
            >
              <Play className="h-4 w-4" />
              Xem Video Highlight
            </Link>
          </div>
          </div>

          {/* Ảnh DJ */}
          <div
            data-aos="fade-up"
            data-aos-delay="200"
            className="relative mx-auto w-full max-w-md lg:max-w-lg"
          >
            <div
              className="absolute -inset-6 rounded-[2.5rem] bg-accent/15 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative overflow-hidden rounded-3xl border border-line shadow-2xl">
              <Image
                src="/images/main-img.jpg"
                alt={siteConfig.name}
                width={1024}
                height={1024}
                priority
                className="h-auto w-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
