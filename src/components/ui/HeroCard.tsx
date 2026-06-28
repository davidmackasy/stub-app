type HeroCardProps = {
  label: string;
  amount: string;
  subtitle?: string;
  showAccountantLine?: boolean;
};

export function HeroCard({
  label,
  amount,
  subtitle,
  showAccountantLine = true,
}: HeroCardProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-ink p-6 text-paper shadow-ambient">
      <div className="hero-blob pointer-events-none absolute inset-0" aria-hidden />
      <div className="relative">
        <p className="text-sm text-clay">{label}</p>
        <p className="mt-2 font-mono text-4xl tracking-tight text-paper">{amount}</p>
        {subtitle && <p className="mt-2 text-sm text-clay">{subtitle}</p>}
        {showAccountantLine && (
          <p className="mt-4 max-w-md text-sm leading-relaxed text-clay">
            An accountant typically charges $150–300/hr to rebuild this. Yours is ready
            now.
          </p>
        )}
      </div>
    </div>
  );
}
