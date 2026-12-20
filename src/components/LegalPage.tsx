import { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { LegalPage as LegalPageData } from '../data/legal';
import { HOME_TITLE, goHome } from '../lib/router';

/** Page légale (mentions, CGV, confidentialité). */
export default function LegalPage({ page }: { page: LegalPageData }) {
  useEffect(() => {
    document.title = `${page.title} | STYL HAIR`;
    return () => {
      document.title = HOME_TITLE;
    };
  }, [page]);

  return (
    <section aria-labelledby="legal-title" className="bg-ink px-6 pb-32 pt-32 lg:px-12 lg:pt-40">
      <div className="mx-auto max-w-3xl">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            goHome('accueil');
          }}
          className="inline-flex items-center gap-3 text-[0.65rem] uppercase tracking-[0.25em] text-mist transition-colors hover:text-gold"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour à l'accueil
        </a>
        <h1 id="legal-title" className="mt-12 font-display text-4xl text-cream md:text-5xl">
          {page.title}
        </h1>
        <p className="mt-6 text-base leading-relaxed text-mist">{page.intro}</p>

        <div className="mt-12 space-y-10">
          {page.sections.map((s) => (
            <div key={s.heading}>
              <h2 className="mb-3 text-[0.7rem] uppercase tracking-[0.3em] text-gold">{s.heading}</h2>
              {s.body.map((p) => (
                <p key={p} className="mb-3 text-sm leading-relaxed text-mist">
                  {p}
                </p>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
