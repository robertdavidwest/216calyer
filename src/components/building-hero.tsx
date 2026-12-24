import fs from "node:fs";
import path from "node:path";
import Image from "next/image";

const CANDIDATES = [
  "building.jpg",
  "building.jpeg",
  "building.png",
  "building.webp",
];

function heroSource(): { src: string; isPhoto: boolean } {
  for (const name of CANDIDATES) {
    if (fs.existsSync(path.join(process.cwd(), "public", name))) {
      return { src: `/${name}`, isPhoto: true };
    }
  }
  return { src: "/building-placeholder.svg", isPhoto: false };
}

export function BuildingHero({ welcome }: { welcome?: string | null }) {
  const { src, isPhoto } = heroSource();

  return (
    <section className="border-b border-line bg-gradient-to-b from-sunken/70 to-paper">
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14 lg:py-20">
        <div className="order-2 lg:order-1">
          <p className="eyebrow">Greenpoint, Brooklyn</p>
          <h1 className="display mt-3 text-balance text-4xl font-semibold leading-[1.04] sm:text-5xl lg:text-6xl">
            216 Calyer
            <span className="block text-brick">Street</span>
          </h1>
          <p className="mt-5 max-w-md text-pretty text-base leading-relaxed text-muted sm:text-lg">
            {welcome
              ?? "Everything the building runs on, in one place: how to pay, "
                + "who to call, and what the board decided."}
          </p>
        </div>

        <div className="order-1 lg:order-2">
          <figure className="relative overflow-hidden rounded-2xl border border-line bg-sunken shadow-[0_24px_60px_-28px_rgba(0,0,0,0.45)]">
            <div className="relative aspect-[4/5] sm:aspect-[3/4] lg:aspect-[4/5]">
              <Image
                src={src}
                alt="The facade of 216 Calyer Street"
                fill
                priority
                sizes="(min-width: 1024px) 460px, (min-width: 640px) 70vw, 100vw"
                className="object-cover object-center"
              />
            </div>
          </figure>
          {!isPhoto && (
            <p className="mt-3 text-xs text-faint">
              Placeholder art. Drop a photo at public/building.jpg to replace
              it.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
