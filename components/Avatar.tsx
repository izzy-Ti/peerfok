const PALETTES = [
  "bg-[#f5f3ff] text-[#6d28d9] border-[#ddd6fe]",
  "bg-[#09090b] text-white border-[#09090b]",
  "bg-[#ede9fe] text-[#4c1d95] border-[#c4b5fd]",
  "bg-[#faf8ff] text-[#5b21b6] border-[#ddd6fe]",
  "bg-[#2e1065] text-[#ede9fe] border-[#4c1d95]",
  "bg-[#f4f4f5] text-[#18181b] border-[#d4d4d8]",
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ST";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getPalette(seed: string): string {
  let sum = 0;
  for (let i = 0; i < seed.length; i++) {
    sum += seed.charCodeAt(i);
  }
  return PALETTES[sum % PALETTES.length];
}

export function Avatar({
  name,
  photoUrl,
  size = "md",
}: {
  name: string;
  photoUrl?: string | null;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
}) {
  const sizes: Record<string, string> = {
    xs: "h-7 w-7 text-[11px]",
    sm: "h-9 w-9 text-xs",
    md: "h-12 w-12 text-sm",
    lg: "h-16 w-16 text-lg",
    xl: "h-20 w-20 text-xl",
  };

  if (photoUrl) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={photoUrl}
        alt={`${name}'s avatar`}
        referrerPolicy="no-referrer"
        className={`${sizes[size]} shrink-0 rounded-full border border-[#e6e1f2] object-cover bg-[#f5f3ff]`}
      />
    );
  }

  return (
    <div
      aria-label={`${name} avatar`}
      className={`${sizes[size]} ${getPalette(name)} shrink-0 inline-flex items-center justify-center rounded-full border font-bold tracking-tight select-none`}
    >
      {getInitials(name)}
    </div>
  );
}
