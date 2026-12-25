import { Snowflake } from 'lucide-react';

export function LoadingScreen({ label }: { label: string }) {
  return (
    <div className="aurora-fallback flex min-h-[420px] w-full flex-col items-center justify-center rounded-3xl border border-white/10 bg-[#05111c]/80 p-10 text-center backdrop-blur-md">
      <div className="relative flex h-16 w-16 items-center justify-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-amber-300/20" />
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-200 ring-1 ring-amber-300/40">
          <Snowflake className="h-7 w-7 animate-spin" style={{ animationDuration: '5s' }} />
        </span>
      </div>
      <p className="mt-5 font-display text-lg font-medium text-white">{label}</p>
      <p className="mt-1 text-xs uppercase tracking-[0.2em] text-teal-200/75">
        Christmasverse 2026
      </p>
    </div>
  );
}
