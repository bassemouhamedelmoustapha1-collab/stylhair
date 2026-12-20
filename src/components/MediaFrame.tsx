type MediaFrameProps = {
  /** Chemin de la photo. Sans valeur, un visuel de remplacement élégant est affiché. */
  src?: string;
  alt: string;
  className?: string;
  /** Texte discret affiché sur le visuel de remplacement. */
  label?: string;
  loading?: 'lazy' | 'eager';
};

/**
 * Cadre photo : affiche la photo du salon quand elle existe,
 * sinon un visuel de remplacement sobre et cohérent avec la charte.
 */
export default function MediaFrame({ src, alt, className = '', label, loading = 'lazy' }: MediaFrameProps) {
  if (src) {
    return (
      <img
        src={src}
        alt={alt}
        loading={loading}
        decoding="async"
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className={`relative h-full w-full overflow-hidden bg-ink-soft ${className}`}
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(120% 90% at 75% 5%, rgba(232,180,174,0.30) 0%, rgba(16,16,16,0) 55%), radial-gradient(90% 70% at 0% 100%, rgba(201,112,79,0.22) 0%, rgba(16,16,16,0) 60%), radial-gradient(80% 60% at 100% 100%, rgba(78,36,64,0.45) 0%, rgba(16,16,16,0) 65%), linear-gradient(160deg, #201b19 0%, #101010 75%)',
        }}
      />
      <div className="absolute inset-4 border border-gold/25" />
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="font-display text-[28vw] leading-none text-champagne/10 md:text-[11vw] lg:text-[8rem]">
          SH
        </span>
      </div>
      {label && (
        <span className="absolute bottom-6 left-6 text-[0.6rem] uppercase tracking-[0.35em] text-champagne/70">
          {label}
        </span>
      )}
    </div>
  );
}
