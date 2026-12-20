type LogoProps = { className?: string };

/** Logo STYL HAIR en typographie Playfair Display, avec sa mention de ville. */
export default function Logo({ className = '' }: LogoProps) {
  return (
    <span className={`inline-flex flex-col whitespace-nowrap leading-none ${className}`}>
      <span className="font-display text-xl tracking-[0.2em] text-cream md:text-2xl">STYL HAIR</span>
      <span className="mt-1.5 text-[0.5rem] tracking-[0.55em] text-gold">MONTPELLIER</span>
    </span>
  );
}
