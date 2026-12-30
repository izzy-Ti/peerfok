import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex w-full flex-1 items-center justify-center bg-[#faf8ff] px-5 py-24">
      <div className="pf-card max-w-md p-10 text-center space-y-4">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6d28d9]">
          404 · Not Found
        </p>
        <h1 className="font-display text-[26px] font-black uppercase tracking-[-0.03em] text-[#09090b]">
          Page missing
        </h1>
        <p className="text-[13.5px] text-[#6b647d]">
          The student profile or link may have been paused or moved.
        </p>
        <div className="flex justify-center gap-2.5 pt-2">
          <Link href="/" className="pf-btn-secondary text-[13px]">
            Go home
          </Link>
          <Link href="/discover" className="pf-btn-primary text-[13px]">
            Open Discovery
          </Link>
        </div>
      </div>
    </div>
  );
}
