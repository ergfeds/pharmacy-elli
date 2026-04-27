export function LillyMark({ className = "h-6 w-auto" }: { className?: string }) {
  // Stylized "Lilly" script mark (decorative — not the real trademark)
  return (
    <svg viewBox="0 0 96 32" className={className} aria-hidden fill="currentColor">
      <path d="M6 22c0-8 3-14 8-14 2 0 3 1 3 3 0 3-2 6-6 8l-3 3zm16-2c0-5 2-10 6-10 2 0 3 1 3 3 0 3-2 5-6 7zm10-3c2-4 4-7 7-7 2 0 3 1 3 3 0 2-1 4-4 6zm14 5c0-8 3-14 8-14 2 0 3 1 3 3 0 3-2 6-6 8l-3 3zm16 0c0-8 3-14 8-14 2 0 3 1 3 3 0 3-2 6-6 8l-3 3z" />
    </svg>
  );
}

export function BrandWordmark({
  name,
  generic,
  accent = "#FCA5A5",
  className = "",
}: {
  name: string;
  generic?: string;
  accent?: string;
  className?: string;
}) {
  return (
    <div className={"flex flex-col leading-none " + className}>
      <span className="font-display font-bold text-white text-[1.05rem] tracking-tight flex items-baseline">
        <span className="text-brand-red/90" style={{ color: accent }}>
          {name.slice(0, Math.ceil(name.length / 2))}
        </span>
        <span className="text-white">{name.slice(Math.ceil(name.length / 2))}</span>
        <span className="text-brand-red ml-0.5" style={{ color: accent }}>»</span>
      </span>
      {generic && (
        <span className="text-[0.65rem] text-white/75 mt-0.5">({generic}) injection</span>
      )}
    </div>
  );
}
