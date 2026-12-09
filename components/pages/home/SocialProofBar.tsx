const stats = [
  { value: "11+ Show", label: "Club, Wedding, VIP" },
  { value: "135–145 BPM", label: "Vinahouse & Houselak" },
  { value: "Súng khói LED", label: "Khói dày đẹp" },
];

export default function SocialProofBar() {
  return (
    <section className="border-y border-line bg-surface/40">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-2 gap-y-8 lg:grid-cols-4 lg:gap-y-0 lg:divide-x lg:divide-line">
          {stats.map((item) => (
            <div key={item.value} className="px-2 py-6 sm:px-6 sm:py-8">
              <p className="text-base font-semibold text-ink sm:text-lg">{item.value}</p>
              <p className="mt-1.5 text-xs text-ink-faint sm:text-sm">{item.label}</p>
            </div>
          ))}

          <a
            href="tel:0969113083"
            className="block px-2 py-6 transition hover:bg-surface sm:px-6 sm:py-8"
          >
            <p className="text-base font-semibold text-ink sm:text-lg">0969 113 083</p>
            <p className="mt-1.5 text-xs text-ink-faint sm:text-sm">Giữ lịch 24/7</p>
          </a>
        </div>
      </div>
    </section>
  );
}

