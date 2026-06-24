import { Link } from "@tanstack/react-router";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link to="/" className={`group inline-flex items-center gap-2 ${className}`}>
      <span className="relative grid h-8 w-8 place-items-center rounded-lg bg-[image:var(--gradient-sunset)] shadow-glow transition-transform group-hover:scale-105">
        <span className="font-display text-base font-bold text-primary-foreground">N</span>
      </span>
      <span className="font-display text-xl font-bold tracking-tight">
        Nex<span className="gradient-text">Nish</span>
      </span>
    </Link>
  );
}
